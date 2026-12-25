// Camp the Line backend: a single-file Node 22 server with the
// built-in sqlite module and no dependencies. Provides anonymous accounts,
// cloud saves with a conflict rule, analytics ingest, a weekly leaderboard,
// RevenueCat webhook ingestion and a grant-claim flow so purchases are
// granted once per transaction even across devices.
//
//   SS_PORT=8787 SS_SECRET=... SS_RC_WEBHOOK_SECRET=... SS_DB=./data.db node server/index.mjs
import { createServer } from 'node:http';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export function createApp(opts = {}) {
  const secret = opts.secret ?? process.env.SS_SECRET ?? 'dev-secret-change-me';
  const rcSecret = opts.rcWebhookSecret ?? process.env.SS_RC_WEBHOOK_SECRET ?? '';
  const stripeSecret = opts.stripeWebhookSecret ?? process.env.SS_STRIPE_WEBHOOK_SECRET ?? '';
  const adminToken = opts.adminToken ?? process.env.SS_ADMIN_TOKEN ?? '';
  const db = new DatabaseSync(opts.dbPath ?? process.env.SS_DB ?? ':memory:');
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, device_id TEXT UNIQUE, created_at INTEGER, last_seen INTEGER, name TEXT);
    CREATE TABLE IF NOT EXISTS saves (user_id TEXT PRIMARY KEY, json TEXT, play_seconds REAL, lifetime REAL, updated_at INTEGER);
    CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, platform TEXT, event TEXT, props TEXT, at INTEGER);
    CREATE TABLE IF NOT EXISTS scores (week TEXT, user_id TEXT, name TEXT, score REAL, updated_at INTEGER, PRIMARY KEY (week, user_id));
    CREATE TABLE IF NOT EXISTS grants (id TEXT PRIMARY KEY, user_id TEXT, product_id TEXT, kind TEXT, expires_at INTEGER, created_at INTEGER, claimed_at INTEGER);
    CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, json TEXT, updated_at INTEGER);
    CREATE INDEX IF NOT EXISTS grants_user ON grants(user_id, claimed_at);
    CREATE TABLE IF NOT EXISTS web_customers (customer TEXT PRIMARY KEY, user_id TEXT, product_id TEXT, created_at INTEGER);
    CREATE INDEX IF NOT EXISTS events_at ON events(at);
  `);
  // Additive migrations for databases created before these columns existed.
  const grantCols = new Set(db.prepare('PRAGMA table_info(grants)').all().map((c) => c.name));
  if (!grantCols.has('ref')) db.exec('ALTER TABLE grants ADD COLUMN ref TEXT'); // processor reference (payment intent or subscription) for refunds
  if (!grantCols.has('revoked_at')) db.exec('ALTER TABLE grants ADD COLUMN revoked_at INTEGER');
  const q = {
    userByDevice: db.prepare('SELECT * FROM users WHERE device_id = ?'),
    userExists: db.prepare('SELECT 1 FROM users WHERE id = ?'),
    insertUser: db.prepare('INSERT INTO users (id, device_id, created_at, last_seen, name) VALUES (?, ?, ?, ?, ?)'),
    touchUser: db.prepare('UPDATE users SET last_seen = ? WHERE id = ?'),
    getSave: db.prepare('SELECT * FROM saves WHERE user_id = ?'),
    putSave: db.prepare('INSERT INTO saves (user_id, json, play_seconds, lifetime, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, play_seconds = excluded.play_seconds, lifetime = excluded.lifetime, updated_at = excluded.updated_at'),
    insertEvent: db.prepare('INSERT INTO events (user_id, platform, event, props, at) VALUES (?, ?, ?, ?, ?)'),
    putScore: db.prepare('INSERT INTO scores (week, user_id, name, score, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(week, user_id) DO UPDATE SET score = MAX(scores.score, excluded.score), name = excluded.name, updated_at = excluded.updated_at'),
    topScores: db.prepare('SELECT user_id, name, score FROM scores WHERE week = ? ORDER BY score DESC LIMIT 50'),
    myRank: db.prepare('SELECT COUNT(*) + 1 AS rank FROM scores WHERE week = ? AND score > (SELECT COALESCE(MAX(score), -1) FROM scores WHERE week = ? AND user_id = ?)'),
    insertGrant: db.prepare('INSERT OR IGNORE INTO grants (id, user_id, product_id, kind, expires_at, created_at, claimed_at, ref) VALUES (?, ?, ?, ?, ?, ?, NULL, ?)'),
    revokeByRef: db.prepare('UPDATE grants SET revoked_at = ? WHERE ref = ? AND revoked_at IS NULL'),
    revokeById: db.prepare('UPDATE grants SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL'),
    revokeActiveByRef: db.prepare('UPDATE grants SET revoked_at = ? WHERE ref = ? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?)'),
    revoked: db.prepare('SELECT id, product_id, kind FROM grants WHERE user_id = ? AND revoked_at IS NOT NULL AND claimed_at IS NOT NULL'),
    upsertCustomer: db.prepare('INSERT OR REPLACE INTO web_customers (customer, user_id, product_id, created_at) VALUES (?, ?, ?, ?)'),
    customerById: db.prepare('SELECT user_id, product_id FROM web_customers WHERE customer = ?'),
    unclaimed: db.prepare('SELECT id, product_id, kind, expires_at FROM grants WHERE user_id = ? AND claimed_at IS NULL AND revoked_at IS NULL'),
    claim: db.prepare('UPDATE grants SET claimed_at = ? WHERE id = ? AND user_id = ? AND claimed_at IS NULL'),
    entitlements: db.prepare('SELECT product_id, kind, MAX(expires_at) AS expires_at FROM grants WHERE user_id = ? AND kind != \'consumable\' AND revoked_at IS NULL GROUP BY product_id, kind'),
  };

  // --- auth: token = userId.hmac(userId) ---
  const sign = (id) => createHmac('sha256', secret).update(id).digest('base64url');
  const tokenFor = (id) => `${id}.${sign(id)}`;
  const verify = (token) => {
    if (!token) return null;
    const [id, sig] = token.split('.');
    if (!id || !sig) return null;
    const expected = sign(id);
    if (expected.length !== sig.length) return null;
    return timingSafeEqual(Buffer.from(expected), Buffer.from(sig)) ? id : null;
  };

  const weekKey = (ms = Date.now()) => {
    const d = new Date(ms);
    const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const week = Math.floor(((d - start) / 86400000 + start.getUTCDay() + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
  };

  // --- rate limiting: 120 requests/min per ip ---
  const buckets = new Map();
  const limited = (ip) => {
    const now = Date.now();
    const b = buckets.get(ip) ?? { n: 0, reset: now + 60_000 };
    if (now > b.reset) { b.n = 0; b.reset = now + 60_000; }
    b.n += 1;
    buckets.set(ip, b);
    return b.n > 120;
  };

  const json = (res, status, body) => {
    res.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PUT, OPTIONS' });
    res.end(JSON.stringify(body));
  };
  const readRaw = (req, limit = 2_000_000) => new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
  const readBody = (req, limit = 2_000_000) => readRaw(req, limit).then((raw) => { try { return raw ? JSON.parse(raw) : {}; } catch { throw new Error('bad json'); } });

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const ip = req.headers['x-forwarded-for']?.split(',')[0] ?? req.socket.remoteAddress ?? '?';
    if (req.method === 'OPTIONS') return json(res, 204, {});
    if (limited(ip)) return json(res, 429, { error: 'rate_limited' });
    const auth = req.headers.authorization?.replace(/^Bearer /, '');
    const userId = verify(auth);
    const path = url.pathname;
    try {
      if (path === '/v1/health') return json(res, 200, { ok: true, week: weekKey() });

      // Remote config: public read, admin write. Whitelisted keys only so a typo cannot break clients.
      if (path === '/v1/config' && req.method === 'GET') {
        const row = db.prepare("SELECT json, updated_at FROM kv WHERE key = 'config'").get();
        return json(res, 200, { config: row ? JSON.parse(row.json) : {}, updatedAt: row?.updated_at ?? 0 });
      }
      if (path === '/v1/admin/config' && req.method === 'PUT') {
        if (!adminToken || auth !== adminToken) return json(res, 404, { error: 'not_found' });
        const body = await readBody(req, 20_000);
        const cfg = sanitizeConfig(body);
        db.prepare("INSERT INTO kv (key, json, updated_at) VALUES ('config', ?, ?) ON CONFLICT(key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at").run(JSON.stringify(cfg), Date.now());
        return json(res, 200, { config: cfg });
      }

      // Soft-launch dashboard numbers. Only exists when SS_ADMIN_TOKEN is set.
      if (path === '/v1/admin/stats' && req.method === 'GET') {
        if (!adminToken || auth !== adminToken) return json(res, 404, { error: 'not_found' });
        const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days') ?? 14)));
        return json(res, 200, computeStats(db, days, Date.now()));
      }

      if (path === '/v1/auth/anon' && req.method === 'POST') {
        const { deviceId } = await readBody(req, 10_000);
        if (typeof deviceId !== 'string' || deviceId.length < 8 || deviceId.length > 128) return json(res, 400, { error: 'bad_device' });
        let u = q.userByDevice.get(deviceId);
        if (!u) { const id = randomUUID(); q.insertUser.run(id, deviceId, Date.now(), Date.now(), null); u = { id }; }
        else q.touchUser.run(Date.now(), u.id);
        return json(res, 200, { userId: u.id, token: tokenFor(u.id) });
      }

      // RevenueCat webhook: shared-secret Authorization header, one grant per event id.
      if (path === '/v1/webhooks/revenuecat' && req.method === 'POST') {
        if (!rcSecret || req.headers.authorization !== `Bearer ${rcSecret}`) return json(res, 401, { error: 'unauthorized' });
        const { event } = await readBody(req, 200_000);
        if (!event || typeof event.app_user_id !== 'string') return json(res, 400, { error: 'bad_event' });
        const u = q.userByDevice.get(event.app_user_id);
        if (!u) return json(res, 202, { ignored: 'unknown_user' });
        const rcRef = typeof event.original_transaction_id === 'string' ? event.original_transaction_id : typeof event.transaction_id === 'string' ? event.transaction_id : null;
        // Refunds (CANCELLATION by customer support) take every grant of that transaction back. EXPIRATION ends a
        // subscription early only when its grant still had time left (billing error, revoked access); a plain
        // unsubscribe keeps access to the paid-through date and is ignored here.
        if (event.type === 'CANCELLATION' || event.type === 'EXPIRATION') {
          if (event.type === 'CANCELLATION' && event.cancel_reason !== 'CUSTOMER_SUPPORT') return json(res, 202, { ignored: 'cancel_keeps_access' });
          const changes = rcRef ? q.revokeActiveByRef.run(Date.now(), rcRef, Date.now()).changes : 0;
          return json(res, changes ? 200 : 202, changes ? { ok: true, revoked: changes } : { ignored: 'no_grant' });
        }
        if (!['NON_RENEWING_PURCHASE', 'INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION'].includes(event.type)) return json(res, 202, { ignored: event.type });
        // Subscriptions carry an expiry; Clout packs and bundles are consumable; the rest are lifetime.
        const kind = event.expiration_at_ms ? 'subscription' : isConsumable(event.product_id) ? 'consumable' : 'nonconsumable';
        q.insertGrant.run(event.id ?? randomUUID(), u.id, String(event.product_id), kind, event.expiration_at_ms ?? null, Date.now(), rcRef);
        return json(res, 200, { ok: true });
      }

      // Stripe webhook (web checkout). Signed with the endpoint secret; the raw body is what is signed.
      // A paid Checkout Session becomes a grant for the user whose device id was passed as client_reference_id.
      // Subscriptions are granted per invoice (the session carries the first invoice id, renewals come as
      // invoice.paid), so the first payment is never granted twice and renewals extend the entitlement.
      if (path === '/v1/webhooks/stripe' && req.method === 'POST') {
        if (!stripeSecret) return json(res, 404, { error: 'not_configured' });
        const raw = await readRaw(req, 500_000);
        if (!verifyStripeSignature(req.headers['stripe-signature'], raw, stripeSecret, Date.now())) return json(res, 400, { error: 'bad_signature' });
        let ev; try { ev = JSON.parse(raw); } catch { return json(res, 400, { error: 'bad_json' }); }
        const obj = ev?.data?.object ?? {};
        const now = Date.now();
        if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
          if (obj.payment_status && obj.payment_status !== 'paid' && obj.payment_status !== 'no_payment_required') return json(res, 202, { ignored: 'unpaid' });
          const productId = obj.metadata?.product_id;
          if (typeof productId !== 'string' || !/^ss_[a-z0-9_]+$/.test(productId)) return json(res, 202, { ignored: 'no_product' });
          const u = typeof obj.client_reference_id === 'string' ? q.userByDevice.get(obj.client_reference_id) : null;
          if (!u) return json(res, 202, { ignored: 'unknown_user' });
          if (obj.mode === 'subscription') {
            if (typeof obj.customer === 'string') q.upsertCustomer.run(obj.customer, u.id, productId, now);
            const id = typeof obj.invoice === 'string' ? `inv:${obj.invoice}` : String(ev.id ?? randomUUID());
            q.insertGrant.run(id, u.id, productId, 'subscription', now + (SUB_PERIOD_DAYS[productId] ?? 7) * 86400_000 + SUB_GRACE_MS, now, typeof obj.subscription === 'string' ? obj.subscription : null);
          } else {
            q.insertGrant.run(String(ev.id ?? randomUUID()), u.id, productId, isConsumable(productId) ? 'consumable' : 'nonconsumable', null, now, typeof obj.payment_intent === 'string' ? obj.payment_intent : null);
          }
          return json(res, 200, { ok: true });
        }
        if (ev.type === 'invoice.paid') {
          const c = typeof obj.customer === 'string' ? q.customerById.get(obj.customer) : null;
          if (!c) return json(res, 202, { ignored: 'unknown_customer' });
          const end = obj.lines?.data?.[0]?.period?.end;
          const expires = (typeof end === 'number' ? end * 1000 : now + (SUB_PERIOD_DAYS[c.product_id] ?? 7) * 86400_000) + SUB_GRACE_MS;
          q.insertGrant.run(`inv:${obj.id ?? ev.id ?? randomUUID()}`, c.user_id, c.product_id, 'subscription', expires, now, typeof obj.subscription === 'string' ? obj.subscription : null);
          return json(res, 200, { ok: true });
        }
        // Refunds and cancellations take the grant back. A full refund of a one-off payment revokes by payment intent;
        // a refunded invoice revokes that invoice's grant; a deleted subscription revokes every grant it produced.
        if (ev.type === 'charge.refunded') {
          if (obj.refunded !== true && !(typeof obj.amount_refunded === 'number' && obj.amount_refunded >= obj.amount)) return json(res, 202, { ignored: 'partial_refund' });
          let changes = 0;
          if (typeof obj.payment_intent === 'string') changes += q.revokeByRef.run(now, obj.payment_intent).changes;
          if (typeof obj.invoice === 'string') changes += q.revokeById.run(now, `inv:${obj.invoice}`).changes;
          return json(res, changes ? 200 : 202, changes ? { ok: true, revoked: changes } : { ignored: 'no_grant' });
        }
        if (ev.type === 'customer.subscription.deleted') {
          const changes = typeof obj.id === 'string' ? q.revokeByRef.run(now, obj.id).changes : 0;
          return json(res, changes ? 200 : 202, changes ? { ok: true, revoked: changes } : { ignored: 'no_grant' });
        }
        return json(res, 202, { ignored: ev.type });
      }

      if (!userId || !q.userExists.get(userId)) return json(res, 401, { error: 'unauthorized' });

      if (path === '/v1/save' && req.method === 'GET') {
        const row = q.getSave.get(userId);
        return json(res, 200, row ? { json: row.json, playSeconds: row.play_seconds, lifetime: row.lifetime, updatedAt: row.updated_at } : { json: null });
      }
      if (path === '/v1/save' && req.method === 'PUT') {
        const { json: body, playSeconds, lifetime } = await readBody(req);
        if (typeof body !== 'string' || body.length > 1_500_000) return json(res, 400, { error: 'bad_save' });
        const cur = q.getSave.get(userId);
        // Conflict rule: the save with more play time wins; ties go to the newer upload.
        if (cur && cur.play_seconds > Number(playSeconds ?? 0) + 1) return json(res, 409, { error: 'server_newer', json: cur.json, playSeconds: cur.play_seconds, lifetime: cur.lifetime, updatedAt: cur.updated_at });
        q.putSave.run(userId, body, Number(playSeconds ?? 0), Number(lifetime ?? 0), Date.now());
        return json(res, 200, { ok: true });
      }

      if (path === '/v1/events' && req.method === 'POST') {
        const { platform, events } = await readBody(req, 500_000);
        if (!Array.isArray(events)) return json(res, 400, { error: 'bad_events' });
        const ins = db.prepare('INSERT INTO events (user_id, platform, event, props, at) VALUES (?, ?, ?, ?, ?)');
        for (const e of events.slice(0, 200)) if (typeof e?.event === 'string') ins.run(userId, String(platform ?? 'web').slice(0, 16), e.event.slice(0, 64), JSON.stringify(e.props ?? {}).slice(0, 2000), Number(e.at) || Date.now());
        return json(res, 200, { ok: true, accepted: Math.min(events.length, 200) });
      }

      if (path === '/v1/leaderboard' && req.method === 'GET') {
        const week = url.searchParams.get('week') ?? weekKey();
        const top = q.topScores.all(week).map((r, i) => ({ rank: i + 1, name: r.name ?? 'Anonymous Scalper', score: r.score, you: r.user_id === userId }));
        const me = q.myRank.get(week, week, userId);
        return json(res, 200, { week, top, yourRank: me?.rank ?? null });
      }
      if (path === '/v1/leaderboard' && req.method === 'POST') {
        const { score, name } = await readBody(req, 10_000);
        if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 1e6) return json(res, 400, { error: 'bad_score' });
        q.putScore.run(weekKey(), userId, String(name ?? 'Anonymous Scalper').slice(0, 24), score, Date.now());
        return json(res, 200, { ok: true, week: weekKey() });
      }

      if (path === '/v1/grants' && req.method === 'GET') {
        return json(res, 200, { grants: q.unclaimed.all(userId), entitlements: q.entitlements.all(userId), revoked: q.revoked.all(userId) });
      }
      if (path === '/v1/grants/claim' && req.method === 'POST') {
        const { id } = await readBody(req, 10_000);
        const r = q.claim.run(Date.now(), String(id), userId);
        return json(res, r.changes ? 200 : 409, { ok: r.changes > 0 });
      }

      // Right to erasure: wipes everything we hold for this user. The device
      // signs in again as a brand-new anonymous user afterwards.
      if (path === '/v1/me' && req.method === 'DELETE') {
        for (const table of ['saves', 'events', 'scores', 'grants']) db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
        db.prepare('DELETE FROM users WHERE id = ?').run(userId);
        return json(res, 200, { ok: true });
      }

      return json(res, 404, { error: 'not_found' });
    } catch (e) {
      return json(res, 400, { error: String(e.message ?? e) });
    }
  }

  const server = createServer((req, res) => { void handle(req, res); });
  return { server, db, tokenFor, weekKey };
}

/**
 * Soft-launch numbers over the last `days` days: installs, D1/D7 retention,
 * DAU, rewarded ad views per DAU, starter pack conversion, grants by product.
 * Pure read; used by GET /v1/admin/stats and the server tests.
 */
export function computeStats(db, days, now = Date.now()) {
  const DAY = 86_400_000;
  const since = now - days * DAY;
  const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
  const installs = db.prepare('SELECT id, created_at FROM users WHERE created_at >= ? AND created_at <= ?').all(since, now);
  const active = db.prepare("SELECT DISTINCT user_id, date(at / 1000, 'unixepoch') AS d FROM events WHERE at >= ? AND at <= ?").all(since, now + DAY);
  const activeSet = new Set(active.map((r) => `${r.user_id}|${r.d}`));
  const retention = (offset) => {
    const eligible = installs.filter((u) => u.created_at + (offset + 1) * DAY <= now);
    const retained = eligible.filter((u) => activeSet.has(`${u.id}|${dayOf(u.created_at + offset * DAY)}`));
    return { eligible: eligible.length, retained: retained.length, rate: eligible.length ? retained.length / eligible.length : null };
  };
  const daily = db.prepare(`
    SELECT date(at / 1000, 'unixepoch') AS day, COUNT(DISTINCT user_id) AS dau,
           SUM(event = 'ad_rewarded') AS rewarded, SUM(event = 'ad_shown') AS adsShown,
           SUM(event = 'restock_done') AS restocks, SUM(event = 'iap_purchase') AS purchases
    FROM events WHERE at >= ? AND at <= ? GROUP BY day ORDER BY day`).all(since, now).map((r) => ({ ...r, rewardedPerDau: r.dau ? r.rewarded / r.dau : 0 }));
  const installsByDay = {};
  for (const u of installs) installsByDay[dayOf(u.created_at)] = (installsByDay[dayOf(u.created_at)] ?? 0) + 1;
  for (const d of daily) d.installs = installsByDay[d.day] ?? 0;
  const starterEligible = installs.filter((u) => u.created_at + 3 * DAY <= now);
  const starterBuyers = new Set(db.prepare("SELECT user_id FROM grants WHERE product_id = 'ss_starter'").all().map((r) => r.user_id));
  for (const r of db.prepare("SELECT DISTINCT user_id FROM events WHERE event = 'iap_purchase' AND props LIKE '%ss_starter%'").all()) starterBuyers.add(r.user_id);
  const starterConverted = starterEligible.filter((u) => starterBuyers.has(u.id)).length;
  // Client crashes reported by the app (client_error events): count, affected users, top messages
  const errRows = db.prepare("SELECT props, user_id FROM events WHERE event = 'client_error' AND at >= ? AND at <= ?").all(since, now + DAY);
  const errByMsg = {};
  for (const r of errRows) { let m = ''; try { const p = JSON.parse(r.props); m = `${p.name ?? ''}: ${p.message ?? ''}`.slice(0, 120); } catch { m = 'unparseable'; } errByMsg[m] = (errByMsg[m] ?? 0) + 1; }
  const clientErrors = { total: errRows.length, users: new Set(errRows.map((r) => r.user_id)).size, top: Object.entries(errByMsg).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([message, n]) => ({ message, n })) };
  const grantsByProduct = {};
  for (const r of db.prepare('SELECT product_id, COUNT(*) AS n FROM grants WHERE created_at >= ? GROUP BY product_id').all(since)) grantsByProduct[r.product_id] = r.n;
  const platforms = {};
  for (const r of db.prepare('SELECT platform, COUNT(DISTINCT user_id) AS n FROM events WHERE at >= ? GROUP BY platform').all(since)) platforms[r.platform] = r.n;
  const totalUsers = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  return {
    generatedAt: now, days, totalUsers, installs: installs.length,
    d1: retention(1), d7: retention(7),
    starter: { eligible: starterEligible.length, converted: starterConverted, rate: starterEligible.length ? starterConverted / starterEligible.length : null },
    daily, grantsByProduct, platforms, clientErrors,
  };
}

/** Remote config keys the client honors, with bounds. Anything else is dropped. */
export const CONFIG_KEYS = {
  profitMult: { min: 0.25, max: 4 },
  speedMult: { min: 0.25, max: 4 },
  offerRateMult: { min: 0.25, max: 4 },
  eventEveryMinutesMult: { min: 0.25, max: 4 },
  adsEnabled: { bool: true },
  interstitialsEnabled: { bool: true },
  message: { string: 200 },
};
export function sanitizeConfig(body) {
  const out = {};
  if (!body || typeof body !== 'object') return out;
  for (const [k, rule] of Object.entries(CONFIG_KEYS)) {
    const v = body[k];
    if (v === undefined || v === null) continue;
    if (rule.bool) { if (typeof v === 'boolean') out[k] = v; continue; }
    if (rule.string) { if (typeof v === 'string') out[k] = v.slice(0, rule.string); continue; }
    const n = Number(v);
    if (Number.isFinite(n)) out[k] = Math.min(rule.max, Math.max(rule.min, n));
  }
  return out;
}

/** Consumable product ids (Clout packs, bundles) vs lifetime/subscription. */
/** Weekly VIP is the only web subscription; a day of grace covers webhook delays around renewal. */
const SUB_PERIOD_DAYS = { ss_vip: 7 };
const SUB_GRACE_MS = 86400_000;

/** Stripe-Signature: `t=<unix>,v1=<hex hmac of "<t>.<raw>">` (several v1 while rotating). Five-minute replay window. */
export function verifyStripeSignature(header, raw, secret, nowMs, toleranceSec = 300) {
  if (typeof header !== 'string' || !secret) return false;
  const parts = Object.create(null);
  for (const kv of header.split(',')) {
    const i = kv.indexOf('=');
    if (i < 1) continue;
    const k = kv.slice(0, i).trim(); const v = kv.slice(i + 1).trim();
    (parts[k] ??= []).push(v);
  }
  const t = Number(parts.t?.[0]);
  if (!Number.isFinite(t) || Math.abs(nowMs / 1000 - t) > toleranceSec) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${raw}`).digest();
  return (parts.v1 ?? []).some((hex) => {
    const got = Buffer.from(hex, 'hex');
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

export function isConsumable(productId) {
  return /^ss_clout_|^ss_bundle_|^ss_pass_s\d+$/.test(productId);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.SS_PORT ?? 8787);
  const { server } = createApp();
  server.listen(port, () => console.log(`camp-the-line api on :${port}`));
}
