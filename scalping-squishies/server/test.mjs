import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createApp, computeStats, sanitizeConfig, verifyStripeSignature } from './index.mjs';

async function boot() {
  const app = createApp({ secret: 's', rcWebhookSecret: 'rc', adminToken: 'adm', stripeWebhookSecret: 'whsec' });
  await new Promise((r) => app.server.listen(0, r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  const call = (path, init = {}, token) => fetch(base + path, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) } }).then(async (r) => ({ status: r.status, body: await r.json() }));
  return { app, base, call, close: () => new Promise((r) => app.server.close(r)) };
}

test('anonymous auth is stable per device and tokens are verified', async () => {
  const t = await boot();
  const a = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-aaaa-1111' }) });
  const b = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-aaaa-1111' }) });
  assert.equal(a.status, 200);
  assert.equal(a.body.userId, b.body.userId);
  assert.equal((await t.call('/v1/save')).status, 401);
  assert.equal((await t.call('/v1/save', {}, a.body.token + 'x')).status, 401);
  assert.equal((await t.call('/v1/save', {}, a.body.token)).status, 200);
  await t.close();
});

test('cloud save round-trips and the conflict rule prefers more play time', async () => {
  const t = await boot();
  const { body: { token } } = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-bbbb-2222' }) });
  assert.deepEqual((await t.call('/v1/save', {}, token)).body, { json: null });
  assert.equal((await t.call('/v1/save', { method: 'PUT', body: JSON.stringify({ json: '{"cash":1}', playSeconds: 100, lifetime: 5 }) }, token)).status, 200);
  const got = await t.call('/v1/save', {}, token);
  assert.equal(got.body.json, '{"cash":1}');
  const stale = await t.call('/v1/save', { method: 'PUT', body: JSON.stringify({ json: '{"cash":0}', playSeconds: 10, lifetime: 1 }) }, token);
  assert.equal(stale.status, 409);
  assert.equal(stale.body.json, '{"cash":1}');
  assert.equal((await t.call('/v1/save', { method: 'PUT', body: JSON.stringify({ json: '{"cash":2}', playSeconds: 200, lifetime: 9 }) }, token)).status, 200);
  await t.close();
});

test('events are accepted and the weekly leaderboard keeps the best score', async () => {
  const t = await boot();
  const { body: { token } } = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-cccc-3333' }) });
  const ev = await t.call('/v1/events', { method: 'POST', body: JSON.stringify({ platform: 'web', events: [{ event: 'session_start', at: 1 }, { event: 'bad' }, { nope: 1 }] }) }, token);
  assert.equal(ev.body.accepted, 3);
  assert.equal(t.app.db.prepare('SELECT COUNT(*) c FROM events').get().c, 2);
  await t.call('/v1/leaderboard', { method: 'POST', body: JSON.stringify({ score: 12, name: 'Dalton' }) }, token);
  await t.call('/v1/leaderboard', { method: 'POST', body: JSON.stringify({ score: 7, name: 'Dalton' }) }, token);
  const lb = await t.call('/v1/leaderboard', {}, token);
  assert.equal(lb.body.top[0].score, 12);
  assert.equal(lb.body.top[0].you, true);
  assert.equal(lb.body.yourRank, 1);
  assert.equal((await t.call('/v1/leaderboard', { method: 'POST', body: JSON.stringify({ score: -1 }) }, token)).status, 400);
  await t.close();
});

test('RevenueCat webhook needs the secret and grants are claimable exactly once', async () => {
  const t = await boot();
  const { body: { token } } = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-dddd-4444' }) });
  const hook = (event, auth = 'Bearer rc') => t.call('/v1/webhooks/revenuecat', { method: 'POST', body: JSON.stringify({ event }), headers: { authorization: auth } });
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'NON_RENEWING_PURCHASE', product_id: 'ss_clout_m', id: 'evt1', transaction_id: 'tx_clout' }, 'Bearer wrong')).status, 401);
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'NON_RENEWING_PURCHASE', product_id: 'ss_clout_m', id: 'evt1', transaction_id: 'tx_clout' })).status, 200);
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'NON_RENEWING_PURCHASE', product_id: 'ss_clout_m', id: 'evt1', transaction_id: 'tx_clout' })).status, 200); // duplicate delivery
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'INITIAL_PURCHASE', product_id: 'ss_vip', id: 'evt2', expiration_at_ms: Date.now() + 86400000, transaction_id: 'tx_vip1', original_transaction_id: 'tx_vip0' })).status, 200);
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'INITIAL_PURCHASE', product_id: 'ss_noads', id: 'evt3', transaction_id: 'tx_noads' })).status, 200);
  assert.equal((await hook({ app_user_id: 'nobody', type: 'INITIAL_PURCHASE', product_id: 'ss_noads', id: 'evt4' })).status, 202);
  const g = await t.call('/v1/grants', {}, token);
  assert.equal(g.body.grants.length, 3);
  const consumable = g.body.grants.find((x) => x.product_id === 'ss_clout_m');
  assert.equal(consumable.kind, 'consumable');
  assert.equal((await t.call('/v1/grants/claim', { method: 'POST', body: JSON.stringify({ id: consumable.id }) }, token)).body.ok, true);
  assert.equal((await t.call('/v1/grants/claim', { method: 'POST', body: JSON.stringify({ id: consumable.id }) }, token)).status, 409);
  const g2 = await t.call('/v1/grants', {}, token);
  assert.equal(g2.body.grants.length, 2);
  assert.ok(g2.body.entitlements.some((e) => e.product_id === 'ss_vip' && e.kind === 'subscription'));
  // Refunds through RevenueCat: a support refund of the Clout pack revokes it (already claimed, so the client is told);
  // a plain unsubscribe keeps VIP until the paid-through date; an early EXPIRATION (billing error) ends it now.
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'CANCELLATION', product_id: 'ss_clout_m', id: 'evt5', transaction_id: 'tx_clout', cancel_reason: 'CUSTOMER_SUPPORT' })).status, 200);
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'CANCELLATION', product_id: 'ss_vip', id: 'evt6', transaction_id: 'tx_vip1', original_transaction_id: 'tx_vip0', cancel_reason: 'UNSUBSCRIBE' })).status, 202);
  let g3 = await t.call('/v1/grants', {}, token);
  assert.deepEqual(g3.body.revoked.map((r) => r.product_id), ['ss_clout_m']);
  assert.ok(g3.body.entitlements.some((e) => e.product_id === 'ss_vip'));
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'EXPIRATION', product_id: 'ss_vip', id: 'evt7', transaction_id: 'tx_vip1', original_transaction_id: 'tx_vip0', expiration_reason: 'BILLING_ERROR' })).status, 200);
  assert.equal((await hook({ app_user_id: 'device-dddd-4444', type: 'EXPIRATION', product_id: 'ss_vip', id: 'evt8', original_transaction_id: 'tx_vip0' })).status, 202); // nothing left to revoke
  g3 = await t.call('/v1/grants', {}, token);
  assert.equal(g3.body.entitlements.some((e) => e.product_id === 'ss_vip'), false);
  assert.equal(g3.body.grants.some((x) => x.product_id === 'ss_vip'), false);
  await t.close();
});

test('delete my data wipes every table for that user and invalidates the token', async () => {
  const t = await boot();
  const { body: { token, userId } } = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-dddd-4444' }) });
  await t.call('/v1/save', { method: 'PUT', body: JSON.stringify({ json: '{"cash":1}', playSeconds: 100, lifetime: 5 }) }, token);
  await t.call('/v1/events', { method: 'POST', body: JSON.stringify({ platform: 'web', events: [{ event: 'session_start', at: Date.now() }] }) }, token);
  await t.call('/v1/leaderboard', { method: 'POST', body: JSON.stringify({ score: 5, name: 'Me' }) }, token);
  assert.equal((await t.call('/v1/me', { method: 'DELETE' }, token)).status, 200);
  for (const table of ['users', 'saves', 'events', 'scores', 'grants']) {
    const col = table === 'users' ? 'id' : 'user_id';
    assert.equal(t.app.db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${col} = ?`).get(userId).n, 0, table);
  }
  assert.equal((await t.call('/v1/save', {}, token)).status, 401);
  // the same device signs in again as a fresh user
  const again = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-dddd-4444' }) });
  assert.equal(again.status, 200);
  assert.notEqual(again.body.userId, userId);
  await t.close();
});

test('admin stats: gated by SS_ADMIN_TOKEN, computes retention and conversion', async () => {
  const t = await boot();
  const DAY = 86_400_000;
  const now = Date.now();
  const users = [];
  for (const d of ['device-eeee-0001', 'device-eeee-0002', 'device-eeee-0003']) users.push((await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: d }) })).body);
  // user 0 comes back on day 1 and day 7 and watches two rewarded ads; user 1 only installs; user 2 comes back day 1 only
  const post = (u, events) => t.call('/v1/events', { method: 'POST', body: JSON.stringify({ platform: 'ios', events }) }, u.token);
  await post(users[0], [{ event: 'session_start', at: now }, { event: 'session_start', at: now + DAY }, { event: 'ad_rewarded', at: now + DAY }, { event: 'ad_rewarded', at: now + DAY + 1 }, { event: 'session_start', at: now + 7 * DAY }]);
  await post(users[1], [{ event: 'session_start', at: now }]);
  await post(users[2], [{ event: 'session_start', at: now }, { event: 'iap_purchase', props: { productId: 'ss_starter' }, at: now + DAY }]);
  assert.equal((await t.call('/v1/admin/stats')).status, 404);
  assert.equal((await t.call('/v1/admin/stats', {}, 'wrong')).status, 404);
  const live = await t.call('/v1/admin/stats?days=7', {}, 'adm');
  assert.equal(live.status, 200);
  assert.equal(live.body.installs, 3);
  assert.equal(live.body.d1.eligible, 0); // nobody is two days old yet
  const s = computeStats(t.app.db, 14, now + 9 * DAY);
  assert.equal(s.installs, 3);
  assert.deepEqual([s.d1.eligible, s.d1.retained], [3, 2]);
  assert.deepEqual([s.d7.eligible, s.d7.retained], [3, 1]);
  assert.deepEqual(s.clientErrors, { total: 0, users: 0, top: [] });
  assert.deepEqual([s.starter.eligible, s.starter.converted], [3, 1]);
  const day1 = s.daily.find((d) => d.day === new Date(now + DAY).toISOString().slice(0, 10));
  assert.equal(day1.dau, 2);
  assert.equal(day1.rewarded, 2);
  assert.equal(day1.rewardedPerDau, 1);
  assert.equal(s.platforms.ios, 3);
  await t.close();
});

test('remote config: public read, admin write, whitelisted and bounded', async () => {
  const t = await boot();
  assert.deepEqual((await t.call('/v1/config')).body.config, {});
  assert.equal((await t.call('/v1/admin/config', { method: 'PUT', body: JSON.stringify({ profitMult: 2 }) })).status, 404);
  const put = await t.call('/v1/admin/config', { method: 'PUT', body: JSON.stringify({ profitMult: 9, adsEnabled: false, message: 'Dohlidays bonus on', bogus: 1, speedMult: 'abc' }) }, 'adm');
  assert.equal(put.status, 200);
  assert.deepEqual(put.body.config, { profitMult: 4, adsEnabled: false, message: 'Dohlidays bonus on' });
  const got = await t.call('/v1/config');
  assert.deepEqual(got.body.config, { profitMult: 4, adsEnabled: false, message: 'Dohlidays bonus on' });
  assert.ok(got.body.updatedAt > 0);
  assert.deepEqual(sanitizeConfig({ interstitialsEnabled: 'yes', offerRateMult: 0.01 }), { offerRateMult: 0.25 });
  await t.close();
});

test('Stripe webhook verifies the signature, grants once per session or invoice, and renewals extend VIP', async () => {
  const sign = (payload, secret = 'whsec', ts = Math.floor(Date.now() / 1000)) => `t=${ts},v1=${createHmac('sha256', secret).update(`${ts}.${payload}`).digest('hex')}`;
  assert.equal(verifyStripeSignature(sign('{}'), '{}', 'whsec', Date.now()), true);
  assert.equal(verifyStripeSignature(sign('{}'), '{} ', 'whsec', Date.now()), false);
  assert.equal(verifyStripeSignature(sign('{}', 'other'), '{}', 'whsec', Date.now()), false);
  assert.equal(verifyStripeSignature(sign('{}', 'whsec', 1000), '{}', 'whsec', Date.now()), false); // stale
  assert.equal(verifyStripeSignature(`t=${Math.floor(Date.now() / 1000)},v1=zz`, '{}', 'whsec', Date.now()), false);
  const t = await boot();
  const { body: { token } } = await t.call('/v1/auth/anon', { method: 'POST', body: JSON.stringify({ deviceId: 'device-eeee-5555' }) });
  const hook = (event, sig) => { const payload = JSON.stringify(event); return t.call('/v1/webhooks/stripe', { method: 'POST', body: payload, headers: { 'stripe-signature': sig ?? sign(payload) } }); };
  const session = (id, over = {}) => ({ id, type: 'checkout.session.completed', data: { object: { mode: 'payment', payment_status: 'paid', client_reference_id: 'device-eeee-5555', metadata: { product_id: 'ss_noads' }, ...over } } });
  assert.equal((await hook(session('evt_a'), 't=1,v1=deadbeef')).status, 400);
  assert.equal((await hook(session('evt_a'))).status, 200);
  assert.equal((await hook(session('evt_a'))).status, 200); // redelivery: same grant id, no second grant
  assert.equal((await hook(session('evt_b', { client_reference_id: 'nobody' }))).status, 202);
  assert.equal((await hook(session('evt_c', { metadata: { product_id: 'drop table' } }))).status, 202);
  assert.equal((await hook(session('evt_c2', { payment_status: 'unpaid' }))).status, 202);
  assert.equal((await hook({ id: 'evt_x', type: 'charge.refunded', data: { object: {} } })).status, 202);
  // Subscription: the session names the first invoice, and invoice.paid for that invoice is the same grant.
  assert.equal((await hook(session('evt_d', { mode: 'subscription', customer: 'cus_1', invoice: 'in_1', metadata: { product_id: 'ss_vip' } }))).status, 200);
  assert.equal((await hook({ id: 'evt_e', type: 'invoice.paid', data: { object: { id: 'in_1', customer: 'cus_1', lines: { data: [{ period: { end: Math.floor(Date.now() / 1000) + 7 * 86400 } }] } } } })).status, 200);
  const renewEnd = Math.floor(Date.now() / 1000) + 14 * 86400;
  assert.equal((await hook({ id: 'evt_f', type: 'invoice.paid', data: { object: { id: 'in_2', customer: 'cus_1', lines: { data: [{ period: { end: renewEnd } }] } } } })).status, 200);
  assert.equal((await hook({ id: 'evt_g', type: 'invoice.paid', data: { object: { id: 'in_3', customer: 'cus_unknown' } } })).status, 202);
  const g = await t.call('/v1/grants', {}, token);
  assert.deepEqual(g.body.grants.map((x) => x.product_id).sort(), ['ss_noads', 'ss_vip', 'ss_vip']);
  const vip = g.body.entitlements.find((e) => e.product_id === 'ss_vip');
  assert.ok(vip.expires_at >= renewEnd * 1000);
  // Refunds: a full refund of the one-off takes ss_noads back, a partial one does not, and deleting the
  // subscription ends VIP. Revoked grants stop counting as entitlements and are reported to the client once claimed.
  for (const g0 of g.body.grants) await t.call('/v1/grants/claim', { method: 'POST', body: JSON.stringify({ id: g0.id }) }, token);
  assert.equal((await hook(session('evt_pi', { metadata: { product_id: 'ss_clout_s' }, payment_intent: 'pi_1' }))).status, 200);
  assert.equal((await hook({ id: 'evt_r0', type: 'charge.refunded', data: { object: { payment_intent: 'pi_1', refunded: false, amount: 199, amount_refunded: 50 } } })).status, 202);
  assert.equal((await hook({ id: 'evt_r1', type: 'charge.refunded', data: { object: { payment_intent: 'pi_1', refunded: true, amount: 199, amount_refunded: 199 } } })).status, 200);
  assert.equal((await hook({ id: 'evt_r2', type: 'charge.refunded', data: { object: { payment_intent: 'pi_none', refunded: true } } })).status, 202);
  let after = await t.call('/v1/grants', {}, token);
  assert.equal(after.body.grants.length, 0); // the refunded Clout pack was never claimable
  assert.equal(after.body.revoked.length, 0); // ...so there is nothing to take back from the client
  assert.equal((await hook(session('evt_pi2', { payment_intent: 'pi_2' }))).status, 200); // another ss_noads, claimed, then refunded
  const pi2 = (await t.call('/v1/grants', {}, token)).body.grants[0];
  assert.equal((await t.call('/v1/grants/claim', { method: 'POST', body: JSON.stringify({ id: pi2.id }) }, token)).status, 200);
  assert.equal((await hook({ id: 'evt_r3', type: 'charge.refunded', data: { object: { payment_intent: 'pi_2', refunded: true } } })).status, 200);
  after = await t.call('/v1/grants', {}, token);
  assert.deepEqual(after.body.revoked.map((r) => r.product_id), ['ss_noads']);
  assert.ok(after.body.entitlements.find((e) => e.product_id === 'ss_noads')); // evt_a's grant still stands
  assert.equal((await hook(session('evt_sub', { mode: 'subscription', customer: 'cus_1', invoice: 'in_9', subscription: 'sub_1', metadata: { product_id: 'ss_vip' } }))).status, 200);
  assert.equal((await hook({ id: 'evt_del', type: 'customer.subscription.deleted', data: { object: { id: 'sub_1', customer: 'cus_1' } } })).status, 200);
  assert.equal((await hook({ id: 'evt_del2', type: 'customer.subscription.deleted', data: { object: { id: 'sub_1' } } })).status, 202); // already revoked
  after = await t.call('/v1/grants', {}, token);
  assert.equal(after.body.grants.find((x) => x.id === 'inv:in_9'), undefined);
  assert.ok(after.body.entitlements.find((e) => e.product_id === 'ss_vip')); // the earlier invoices without a ref are untouched
  const noSecret = createApp({ secret: 's' });
  await new Promise((r) => noSecret.server.listen(0, r));
  const r = await fetch(`http://127.0.0.1:${noSecret.server.address().port}/v1/webhooks/stripe`, { method: 'POST', body: '{}' });
  assert.equal(r.status, 404);
  await new Promise((r2) => noSecret.server.close(r2));
  await t.close();
});

test('grants table from an older deploy gains the ref and revoked_at columns', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { mkdtempSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const file = join(mkdtempSync(join(tmpdir(), 'ctl-')), 'old.db');
  const old = new DatabaseSync(file);
  old.exec('CREATE TABLE grants (id TEXT PRIMARY KEY, user_id TEXT, product_id TEXT, kind TEXT, expires_at INTEGER, created_at INTEGER, claimed_at INTEGER)');
  old.exec("INSERT INTO grants VALUES ('g1', 'u1', 'ss_noads', 'nonconsumable', NULL, 1, NULL)");
  old.close();
  const app = createApp({ secret: 's', dbPath: file });
  const cols = app.db.prepare('PRAGMA table_info(grants)').all().map((c) => c.name);
  assert.ok(cols.includes('ref') && cols.includes('revoked_at'));
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM grants').get().n, 1);
  await new Promise((r) => app.server.close(r));
});
