import type { GameState, ItemFamily, MarketEventKind, Rarity, Reward, Offer, UpgradeEffect, Variant, PullView, DayLog, MissionDef } from './types';
import { tickOffers, tickHeat } from './deals';
import { STORES, STORE_BY_ID } from './data/stores';
import { SHELF_MILESTONES } from './data/milestones';
export { SHELF_MILESTONES };
import { UPGRADE_BY_ID } from './data/upgrades';
import { EVENTS, EVENT_WEIGHTS } from './data/events';
import { ITEMS, ALL_ITEMS, ITEM_BY_ID, RARITY_ORDER, RARITY_SHELF_BONUS, itemsForStore, VARIANTS, VARIANT_WEIGHTS, VARIANT_BONUS_MULT, VARIANT_VALUE_MULT, SET_BONUS, FAMILY_SET_BONUS, shelfKey, parseShelfKey } from './data/items';
import { ACHIEVEMENTS } from './data/achievements';
import { MISSION_POOL } from './data/missions';
import { PASS_TIERS, passTiersFor, currentPassSeason } from './data/pass';
import { VIP } from './data/shop';
import { AD_RULES } from '../monetization/provider';
import { CITY_BY_ID, CITIES } from './data/cities';
import { RANKED_RIVALS } from './data/rivals';
import { TUTORIAL } from './data/tutorial';
import { milestoneMult, todayKey, weightedPick, clamp, formatCash } from './math';
import { tickSeason, bumpSeasonMissions, earnTokens, rollSeasonItem, seasonSets } from './season';
import { rollTrades } from './trades';
import { SEASON_PULL_CHANCE, SEASON_TOKENS } from './data/seasons';

// ---------------------------------------------------------------------------
// Modifiers: everything that multiplies income is computed once per tick so
// the UI and the sim never disagree about "income per second".
// ---------------------------------------------------------------------------

export interface Modifiers {
  storeProfit: Record<string, number>;
  storeSpeed: Record<string, number>;
  familyProfit: Record<ItemFamily, number>;
  globalProfit: number;
  globalSpeed: number;
  tapPower: number;
  offlineCapHours: number;
  offlineRate: number;
  pullLuck: number;
  hypeRecovery: number;
  credMult: number;
  shelfMult: number;
  eventProfit: Record<ItemFamily, number>;
  eventSpeed: Record<ItemFamily, number>;
  boostMult: number;
  vip: boolean;
  offerRate: number;
  offerValue: number;
  scamRadar: boolean;
  scamShield: boolean;
  fakeShield: boolean;
  heatDecay: number;
  linePosition: number;
  carry: number;
}

export const BASE_OFFLINE_CAP_HOURS = 2;
export const BASE_OFFLINE_RATE = 0.5;
export const CRED_PER_POINT = 0.02;

/**
 * Remote config: live-ops dials fetched from the backend on boot. Defaults
 * are neutral so the game is identical with no backend. Bounds match the
 * server's whitelist.
 */
export interface RemoteConfig {
  profitMult: number;
  speedMult: number;
  offerRateMult: number;
  eventEveryMinutesMult: number;
  adsEnabled: boolean;
  interstitialsEnabled: boolean;
  message: string;
}
export const DEFAULT_REMOTE: RemoteConfig = { profitMult: 1, speedMult: 1, offerRateMult: 1, eventEveryMinutesMult: 1, adsEnabled: true, interstitialsEnabled: true, message: '' };
let remote: RemoteConfig = { ...DEFAULT_REMOTE };
export function setRemoteConfig(partial: Partial<RemoteConfig> | null): RemoteConfig {
  const clampN = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(4, Math.max(0.25, v)) : d);
  const p = partial ?? {};
  remote = {
    profitMult: clampN(p.profitMult, 1), speedMult: clampN(p.speedMult, 1), offerRateMult: clampN(p.offerRateMult, 1), eventEveryMinutesMult: clampN(p.eventEveryMinutesMult, 1),
    adsEnabled: typeof p.adsEnabled === 'boolean' ? p.adsEnabled : true,
    interstitialsEnabled: typeof p.interstitialsEnabled === 'boolean' ? p.interstitialsEnabled : true,
    message: typeof p.message === 'string' ? p.message.slice(0, 200) : '',
  };
  return remote;
}
export const remoteConfig = (): RemoteConfig => remote;
/** Minimum gap between remote config fetches when the app comes back to the foreground. */
export const REMOTE_REFRESH_MS = 10 * 60_000;
/** True when the config is stale enough to refetch (never fetched, or older than REMOTE_REFRESH_MS). */
export function remoteRefreshDue(lastFetchedAt: number, now: number): boolean {
  return lastFetchedAt <= 0 || now - lastFetchedAt >= REMOTE_REFRESH_MS;
}
/** The live-ops message to show in the header, or '' when there is none or the player dismissed this exact text. */
export function remoteMessageToShow(s: GameState): string {
  const msg = remote.message.trim();
  return msg && msg !== s.remoteMessageSeen ? msg : '';
}

export function isVip(s: GameState, now: number): boolean {
  return s.iap.vipUntil > now;
}

/** True when no ads should be shown: Remove Ads, VIP, or a starter-pack window. */
/**
 * Whether a forced ad may run right now: never for Remove Ads / VIP / starter
 * pack ad-free windows, never within the minimum gap of the last one, and the
 * post-restock placement waits until the player has a few restocks behind them.
 */
export function interstitialDue(s: GameState, now: number, placement: 'prestige' | 'restock'): boolean {
  if (!remote.adsEnabled || !remote.interstitialsEnabled) return false;
  if (isAdFree(s, now)) return false;
  if (now - s.interstitialSeenAt < AD_RULES.interstitialMinGap * 1000) return false;
  if (placement === 'restock' && s.stats.restocks < AD_RULES.interstitialAfterRestocks) return false;
  return true;
}

export function isAdFree(s: GameState, now: number): boolean {
  return s.iap.noAds || s.iap.vipUntil > now || s.iap.adFreeUntil > now;
}

export function computeModifiers(s: GameState, now: number): Modifiers {
  const m: Modifiers = {
    storeProfit: {},
    storeSpeed: {},
    familyProfit: { squish: 1, doh: 1 },
    globalProfit: 1,
    globalSpeed: 1,
    tapPower: 1,
    offlineCapHours: BASE_OFFLINE_CAP_HOURS,
    offlineRate: BASE_OFFLINE_RATE,
    pullLuck: 0,
    hypeRecovery: 1,
    credMult: 1 + s.cred * CRED_PER_POINT,
    shelfMult: 1,
    eventProfit: { squish: 1, doh: 1 },
    eventSpeed: { squish: 1, doh: 1 },
    boostMult: 1,
    vip: isVip(s, now),
    offerRate: 1,
    offerValue: 1,
    scamRadar: false,
    scamShield: false,
    fakeShield: false,
    heatDecay: 1,
    linePosition: 0,
    carry: 0,
  };
  for (const st of STORES) {
    m.storeProfit[st.id] = 1;
    m.storeSpeed[st.id] = 1;
  }
  const effects = s.upgrades.map((id) => UPGRADE_BY_ID[id]?.effect).filter(Boolean) as UpgradeEffect[];
  const city = CITY_BY_ID[s.city];
  if (city) effects.push(city.effect);
  for (const e of effects) {
    switch (e.kind) {
      case 'storeProfit': m.storeProfit[e.storeId] *= e.mult; break;
      case 'storeSpeed': m.storeSpeed[e.storeId] *= e.mult; break;
      case 'globalProfit': m.globalProfit *= e.mult; break;
      case 'globalSpeed': m.globalSpeed *= e.mult; break;
      case 'tapPower': m.tapPower *= e.mult; break;
      case 'offlineCapHours': m.offlineCapHours += e.add; break;
      case 'offlineRate': m.offlineRate += e.add; break;
      case 'pullLuck': m.pullLuck += e.add; break;
      case 'hypeDecay': m.hypeRecovery *= e.mult; break;
      case 'familyProfit': m.familyProfit[e.family] *= e.mult; break;
      case 'offerRate': m.offerRate *= e.mult; break;
      case 'offerValue': m.offerValue *= e.mult; break;
      case 'scamRadar': m.scamRadar = true; break;
      case 'scamShield': m.scamShield = true; break;
      case 'fakeShield': m.fakeShield = true; break;
      case 'heatDecay': m.heatDecay *= e.mult; break;
      case 'linePosition': m.linePosition += e.add; break;
      case 'carry': m.carry += e.add; break;
    }
  }
  // Shelf (collection) bonus: each unique slot (item x variant) adds a small % to profit,
  // plus set bonuses for complete store pages and families.
  let shelfBonus = 0;
  for (const it of ALL_ITEMS) for (const v of VARIANTS) if ((s.shelf[shelfKey(it.id, v)] ?? 0) > 0) shelfBonus += RARITY_SHELF_BONUS[it.rarity] * VARIANT_BONUS_MULT[v];
  for (const set of completedSets(s)) shelfBonus += set.bonus;
  m.shelfMult = 1 + shelfBonus;
  // Event
  if (s.event && s.event.endsAt > now) {
    const ev = EVENTS[s.event.kind];
    const fams: ItemFamily[] = ev.family === 'both' ? ['squish', 'doh'] : [ev.family];
    for (const f of fams) {
      m.eventProfit[f] *= ev.profitMult;
      m.eventSpeed[f] *= ev.speedMult;
    }
  }  if (luckyHour(now).active) m.pullLuck += LUCKY_HOUR_LUCK;

  // Timed boosts (rewarded ads, IAP, pass rewards) stack multiplicatively.
  for (const b of s.boosts) if (b.endsAt > now) m.boostMult *= b.mult;
  // Live-ops dials.
  m.globalProfit *= remote.profitMult;
  m.globalSpeed *= remote.speedMult;
  m.offerRate *= remote.offerRateMult;
  if (m.vip) {
    m.globalProfit *= VIP.profitMult;
    m.offlineCapHours += VIP.offlineCapHours;
  }
  return m;
}

function storeFamilyMult(storeId: string, table: Record<ItemFamily, number>): number {
  const fam = STORE_BY_ID[storeId].family;
  if (fam === 'mixed') return (table.squish + table.doh) / 2;
  return table[fam];
}

/** Profit for one full cycle of a store with all modifiers. */
export function storeCycleProfit(s: GameState, storeId: string, m: Modifiers): number {
  const st = STORE_BY_ID[storeId];
  const ss = s.stores[storeId];
  if (!ss || ss.units <= 0) return 0;
  const hype = storeFamilyMult(storeId, s.hype);
  return (
    st.baseProfit *
    ss.units *
    milestoneMult(ss.units) *
    m.storeProfit[storeId] *
    storeFamilyMult(storeId, m.familyProfit) *
    storeFamilyMult(storeId, m.eventProfit) *
    m.globalProfit *
    m.credMult *
    m.shelfMult *
    m.boostMult *
    hype
  );
}

export function storeCycleSeconds(_s: GameState, storeId: string, m: Modifiers): number {
  const st = STORE_BY_ID[storeId];
  return st.cycleSeconds / (m.storeSpeed[storeId] * m.globalSpeed * storeFamilyMult(storeId, m.eventSpeed));
}

/** Income per second counting only automated (managed) stores. */
export function incomePerSecond(s: GameState, m: Modifiers, includeUnmanaged = false): number {
  let total = 0;
  for (const st of STORES) {
    const ss = s.stores[st.id];
    if (!ss || ss.units <= 0) continue;
    if (!ss.manager && !includeUnmanaged) continue;
    total += storeCycleProfit(s, st.id, m) / storeCycleSeconds(s, st.id, m);
  }
  return total;
}

export function tapValue(s: GameState, m: Modifiers): number {
  const ips = incomePerSecond(s, m, true);
  return (1 + ips * 0.01) * m.tapPower * m.credMult;
}

// ---------------------------------------------------------------------------
// Earning helpers
// ---------------------------------------------------------------------------

export function earn(s: GameState, amount: number): void {
  if (amount <= 0) return;
  s.cash += amount;
  s.stats.totalCashEarned += amount;
  s.stats.lifetimeCashEarned += amount;
  if (s.cash > s.stats.bestCash) s.stats.bestCash = s.cash;
  // Piggy bank: 2% of all earnings is set aside, breakable with Clout.
  s.piggy += amount * 0.02;
  bumpMission(s, 'cashEarned', amount);
}

export function bumpMission(s: GameState, counter: string, amount: number): void {
  bumpSeasonMissions(s, counter, amount);
  for (const ms of s.missions) {
    const def = MISSION_POOL.find((d) => d.id === ms.id);
    if (def && def.counter === counter && !ms.claimed) ms.progress = Math.min(def.target, ms.progress + amount);
  }
}

// ---------------------------------------------------------------------------
// Tick
// ---------------------------------------------------------------------------

export interface TickResult {
  completedCycles: number;
  eventStarted: MarketEventKind | null;
  achievementsUnlocked: string[];
  offerArrived: Offer | null;
  calledOut: boolean;
  tutorialDone: string[];
  overtook: string[];
  seasonStarted: string | null;
  seasonEnded: { id: string; clout: number } | null;
  /** A new Hustle Pass season began this tick (its number). */
  passSeasonStarted: number | null;
}

export function tick(s: GameState, dt: number, now: number, rand: () => number = Math.random): TickResult {
  const res: TickResult = { completedCycles: 0, eventStarted: null, achievementsUnlocked: [], offerArrived: null, calledOut: false, tutorialDone: [], overtook: [], seasonStarted: null, seasonEnded: null, passSeasonStarted: null };
  if (dt <= 0) return res;
  const m = computeModifiers(s, now);
  s.stats.playSeconds += dt;
  logTick(s, now);

  for (const st of STORES) {
    const ss = s.stores[st.id];
    if (!ss || ss.units <= 0) continue;
    if (!ss.manager && ss.progress <= 0) continue; // waiting for a manual start
    if ((s.bannedUntil[st.id] ?? 0) > now) continue; // banned: escorted out, no cycles
    const cycle = storeCycleSeconds(s, st.id, m);
    const profit = storeCycleProfit(s, st.id, m);
    ss.progress += dt / cycle;
    if (ss.progress >= 1) {
      const cycles = ss.manager ? Math.floor(ss.progress) : 1;
      earn(s, profit * cycles);
      s.stats.sales += cycles;
      bumpMission(s, 'sales', cycles);
      res.completedCycles += cycles;
      ss.progress = ss.manager ? ss.progress - cycles : 0;
    }
  }

  // Hype drifts back to 1 after events push it around (1.2 with a Fake Haul Video).
  const floor = s.upgrades.includes('k_fakehaul') ? 1.2 : 1;
  for (const f of ['squish', 'doh'] as ItemFamily[]) {
    const h = s.hype[f];
    const rate = 0.02 * m.hypeRecovery * dt;
    s.hype[f] = h > floor ? Math.max(floor, h - rate) : Math.min(floor, h + rate);
  }

  // Deals feed and community heat.
  const newOffer = tickOffers(s, m, now, rand);
  if (newOffer) res.offerArrived = newOffer;
  if (s.pricing === 'insane') s.heat = Math.min(100, s.heat + 0.03 * dt);
  if (tickHeat(s, m, dt, now)) res.calledOut = true;

  // Events
  if (s.event && s.event.endsAt <= now) {
    const ended = EVENTS[s.event.kind];
    s.event = null;
    // After-effect: a restock leaves hype low, a drop leaves it high.
    const fams: ItemFamily[] = ended.family === 'both' ? ['squish', 'doh'] : [ended.family];
    for (const f of fams) s.hype[f] = clamp(s.hype[f] * (ended.profitMult >= 1 ? 1.25 : 0.7), 0.5, 2);
  }
  if (!s.event && now >= s.nextEventAt) {
    const kind = weightedPick(EVENT_WEIGHTS, rand);
    s.event = { kind, endsAt: now + EVENTS[kind].durationSeconds * 1000 };
    s.nextEventAt = now + (6 + rand() * 6) * 60_000 * remote.eventEveryMinutesMult;
    res.eventStarted = kind;
  }

  // Expire boosts
  s.boosts = s.boosts.filter((b) => b.endsAt > now);

  // Seasonal live event by the calendar.
  const season = tickSeason(s, now, rand);
  if (season.started) res.seasonStarted = season.started.id;
  if (season.ended) res.seasonEnded = { id: season.ended.season.id, clout: season.ended.clout };
  // Seasonal sets completed (for achievements): count of done sets across seasons.
  const setsDone = seasonSets(s).filter((r) => r.done).length;
  if (setsDone > s.stats.seasonSetsDone) s.stats.seasonSetsDone = setsDone;
  // Trade board rolls once a day from whatever dupes are on the shelf.
  rollTrades(s, now, rand);
  // Hustle Pass seasons rotate on the calendar; premium carries only for seasons actually bought.
  if (tickPassSeason(s, now)) res.passSeasonStarted = s.pass.season;

  // Tutorial steps complete themselves from state.
  for (const t of TUTORIAL) {
    if (s.tutorialDone.includes(t.id)) continue;
    if (t.check(s)) {
      s.tutorialDone.push(t.id);
      if (!s.tutorialPaid.includes(t.id)) { s.tutorialPaid.push(t.id); s.clout += t.clout; }
      res.tutorialDone.push(t.id);
    }
  }
  // Local rankings: overtaking a rival pays Clout.
  for (const r of RANKED_RIVALS) {
    if (s.rankRewarded.includes(r.id)) continue;
    if (s.stats.lifetimeCashEarned >= r.netWorth) { s.rankRewarded.push(r.id); s.clout += r.clout; res.overtook.push(r.id); }
  }

  // Achievements
  for (const a of ACHIEVEMENTS) {
    if (s.achievements.includes(a.id)) continue;
    if (a.check(s)) {
      s.achievements.push(a.id);
      s.clout += a.clout;
      res.achievementsUnlocked.push(a.id);
    }
  }
  s.lastSeen = now;
  return res;
}

// ---------------------------------------------------------------------------
// Offline earnings
// ---------------------------------------------------------------------------

export function computeOffline(s: GameState, now: number): { cash: number; seconds: number; cappedSeconds: number } {
  const m = computeModifiers(s, now);
  const seconds = Math.max(0, (now - s.lastSeen) / 1000);
  const cappedSeconds = Math.min(seconds, m.offlineCapHours * 3600);
  const ips = incomePerSecond(s, m, false);
  return { cash: ips * cappedSeconds * m.offlineRate, seconds, cappedSeconds };
}

/** Called on load: credits offline earnings into a pending bucket the UI
 *  presents with an optional "watch ad to double" offer. */
/** Away this long and the welcome-back crate is waiting on the next launch. */
export const COMEBACK_AFTER_DAYS = 2;

export function applyOfflineOnLoad(s: GameState, now: number): void {
  const off = computeOffline(s, now);
  const awayDays = Math.floor((now - s.lastSeen) / 86_400_000);
  if (awayDays >= COMEBACK_AFTER_DAYS && s.stats.playSeconds >= 120 && !s.pendingComeback) {
    // Scales with how far the player got: an hour of income per relocation on top of the base hour, capped at four.
    s.pendingComeback = { days: awayDays, pulls: Math.min(5, 1 + Math.floor(awayDays / 2) + Math.min(2, s.stats.prestiges)), incomeMinutes: Math.min(240, 60 + 60 * s.stats.prestiges) };
  }
  if (off.seconds >= 60 && off.cash > 0) {
    s.pendingOffline = { cash: off.cash, seconds: off.cappedSeconds };
  }
  // Managed stores keep their progress; unmanaged progress is discarded (it
  // would be exploitable to leave at 99% and come back).
  for (const st of STORES) {
    const ss = s.stores[st.id];
    if (ss && !ss.manager) ss.progress = 0;
  }
  s.offers = [];
  s.nextOfferAt = now + 15_000;
  s.lastSeen = now;
}

/** Grant the welcome-back crate: an hour of income plus a few pulls. Returns what was pulled. */
export function claimComeback(s: GameState, now: number, rand: () => number = Math.random): PullView[] {
  const c = s.pendingComeback;
  if (!c) return [];
  s.pendingComeback = null;
  grantReward(s, { kind: 'cash', minutesOfIncome: c.incomeMinutes }, now, rand);
  return grantReward(s, { kind: 'pulls', amount: c.pulls }, now, rand);
}

export function claimOffline(s: GameState, mult = 1): number {
  if (!s.pendingOffline) return 0;
  const amount = s.pendingOffline.cash * mult;
  earn(s, amount);
  s.pendingOffline = null;
  return amount;
}

// ---------------------------------------------------------------------------
// Buying
// ---------------------------------------------------------------------------

export function storeUnlocked(s: GameState, storeId: string): boolean {
  const st = STORE_BY_ID[storeId];
  const total = Object.values(s.stores).reduce((a, b) => a + b.units, 0);
  return total >= st.unlockAtTotalUnits;
}

export function startCycle(s: GameState, storeId: string): boolean {
  const ss = s.stores[storeId];
  if (!ss || ss.units <= 0 || ss.progress > 0) return false;
  ss.progress = 1e-6;
  return true;
}

// ---------------------------------------------------------------------------
// Pulls (gacha) and shelf
// ---------------------------------------------------------------------------

export function highestUnlockedStore(s: GameState): string {
  let best = STORES[0].id;
  for (const st of STORES) if ((s.stores[st.id]?.units ?? 0) > 0) best = st.id;
  return best;
}

export interface SetProgress {
  id: string;
  label: string;
  variant: Variant | 'family' | 'season';
  have: number;
  total: number;
  bonus: number;
  done: boolean;
}

/** Progress on every set: each store page in each variant, plus the two family pages. */
export function setProgress(s: GameState): SetProgress[] {
  const out: SetProgress[] = [];
  for (const st of STORES) {
    const items = itemsForStore(st.id);
    if (items.length === 0) continue;
    for (const v of VARIANTS) {
      const have = items.filter((i) => (s.shelf[shelfKey(i.id, v)] ?? 0) > 0).length;
      out.push({ id: `${st.id}:${v}`, label: `${st.name} · ${v}`, variant: v, have, total: items.length, bonus: SET_BONUS[v], done: have === items.length });
    }
  }
  for (const fam of ['squish', 'doh'] as ItemFamily[]) {
    const items = ITEMS.filter((i) => i.family === fam);
    const have = items.filter((i) => (s.shelf[i.id] ?? 0) > 0).length;
    out.push({ id: `family:${fam}`, label: fam === 'squish' ? 'Every Squishy' : 'Every Glob', variant: 'family', have, total: items.length, bonus: FAMILY_SET_BONUS, done: have === items.length });
  }
  for (const r of seasonSets(s)) out.push({ id: `season:${r.season.id}`, label: `${r.season.icon} ${r.season.name} set`, variant: 'season', have: r.have, total: r.total, bonus: r.season.setBonus, done: r.done });
  return out;
}

/** Up to `n` unfinished sets with at least one piece, fewest missing first, then the bigger bonus. Powers the Shelf's "Almost there" card. */
export function nearestSets(s: GameState, n = 2): SetProgress[] {
  return setProgress(s)
    .filter((x) => !x.done && x.have > 0)
    .sort((a, b) => (a.total - a.have) - (b.total - b.have) || b.bonus - a.bonus || a.id.localeCompare(b.id))
    .slice(0, n);
}

export interface ShelfCompletion { owned: number; total: number; pct: number; next: { pct: number; clout: number; label: string; slotsToGo: number } | null }

/** Owned slots over all slots, plus the next milestone and how many more slots it needs. Season items are not counted (they rotate). */
export function shelfCompletion(s: GameState): ShelfCompletion {
  const total = ITEMS.length * VARIANTS.length;
  let owned = 0;
  for (const it of ITEMS) for (const v of VARIANTS) if ((s.shelf[shelfKey(it.id, v)] ?? 0) > 0) owned++;
  const pct = total === 0 ? 0 : (owned / total) * 100;
  const nm = SHELF_MILESTONES.find((m) => pct < m.pct) ?? null;
  const next = nm ? { ...nm, slotsToGo: Math.max(1, Math.ceil((nm.pct / 100) * total) - owned) } : null;
  return { owned, total, pct, next };
}

export function completedSets(s: GameState): SetProgress[] {
  return setProgress(s).filter((x) => x.done);
}

/** Sets that are complete now and were not in `beforeIds` (the ids from the last check). Powers the set-complete celebration. */
export function newlyCompletedSets(s: GameState, beforeIds: readonly string[]): SetProgress[] {
  const before = new Set(beforeIds);
  return completedSets(s).filter((x) => !before.has(x.id));
}

/** One line per toast for freshly completed sets: three or more collapse into one summary so the stack is not flooded. */
export function setCompletionLines(fresh: readonly SetProgress[]): string[] {
  if (fresh.length <= 2) return fresh.map((x) => `Set complete: ${x.label}! +${Math.round(x.bonus * 100)}% profit on every flip.`);
  const bonus = fresh.reduce((a, x) => a + x.bonus, 0);
  const names = fresh.slice(0, 3).map((x) => x.label).join(', ') + (fresh.length > 3 ? ` +${fresh.length - 3} more` : '');
  return [`${fresh.length} sets complete: ${names}. +${Math.round(bonus * 100)}% profit on every flip.`];
}

export function rollVariant(luck: number, rand: () => number): Variant {
  const w: Partial<Record<Variant, number>> = {};
  VARIANTS.forEach((v, i) => { w[v] = VARIANT_WEIGHTS[v] * (1 + luck * i * 0.5); });
  return weightedPick(w, rand);
}

/** Lucky Hour: one local hour a day, the same for everyone on that calendar day, with a flat luck bonus on pulls. */
export const LUCKY_HOUR_LUCK = 0.5;
/** Local hours a Lucky Hour may start in (inclusive): never before mid-morning, never late at night. */
export const LUCKY_HOUR_WINDOW: [number, number] = [10, 21];

export function luckyHourFor(dayKey: string): number {
  let h = 2166136261;
  for (const c of dayKey) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return LUCKY_HOUR_WINDOW[0] + (h % (LUCKY_HOUR_WINDOW[1] - LUCKY_HOUR_WINDOW[0] + 1));
}

export interface LuckyHour { active: boolean; hour: number; startsAt: number; endsAt: number }

/** Today's Lucky Hour, or tomorrow's once today's has passed. */
export function luckyHour(now: number): LuckyHour {
  const at = (dayStart: Date) => { const h = luckyHourFor(todayKey(dayStart.getTime())); const d = new Date(dayStart); d.setHours(h, 0, 0, 0); return { hour: h, startsAt: d.getTime(), endsAt: d.getTime() + 3600_000 }; };
  const today = at(new Date(now));
  if (now < today.endsAt) return { active: now >= today.startsAt, ...today };
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(12, 0, 0, 0);
  return { active: false, ...at(tomorrow) };
}

/** Pity timer: this many pulls without a rare or better makes the next one a guaranteed rare+. */
export const PITY_PULLS = 15;
const PITY_FLOOR = RARITY_ORDER.indexOf('rare');

export function rollRarity(storeId: string, luck: number, rand: () => number, minTier = 0): Rarity {
  const base = STORE_BY_ID[storeId].pullWeights;
  const weights: Partial<Record<Rarity, number>> = {};
  // Luck shifts weight from common toward higher tiers.
  RARITY_ORDER.forEach((r, i) => {
    const w = base[r] ?? 0;
    if (w > 0 && i >= minTier) weights[r] = w * (1 + luck * i);
  });
  // A page with nothing at or above the floor (early stores) still honors the guarantee with a rare.
  if (Object.keys(weights).length === 0) return RARITY_ORDER[Math.min(minTier, PITY_FLOOR)];
  return weightedPick(weights, rand);
}

/** True when the next pull is the guaranteed rare+. */
export function pityReady(s: GameState): boolean {
  return (s.stats.pullsSinceRare ?? 0) >= PITY_PULLS;
}

/** Pulls left before the guarantee kicks in (0 = next pull). */
export function pityLeft(s: GameState): number {
  return Math.max(0, PITY_PULLS - (s.stats.pullsSinceRare ?? 0));
}

export function pullItem(s: GameState, storeId: string, luck: number, rand: () => number, now: number = Date.now()): PullView {
  const forced = pityReady(s);
  const rarity = rollRarity(storeId, luck, rand, forced ? PITY_FLOOR : 0);
  s.stats.pullsSinceRare = RARITY_ORDER.indexOf(rarity) >= PITY_FLOOR ? 0 : (s.stats.pullsSinceRare ?? 0) + 1;
  let pool = itemsForStore(storeId).filter((i) => i.rarity === rarity);
  if (pool.length === 0) pool = ITEMS.filter((i) => i.rarity === rarity);
  if (pool.length === 0) pool = itemsForStore(storeId);
  let item = pool[Math.floor(rand() * pool.length)];
  // While a season is on, a slice of every pull comes from the seasonal set.
  if (s.season.id && rand() < SEASON_PULL_CHANCE) item = rollSeasonItem(s.season.id, rand);
  const variant = rollVariant(luck, rand);
  const key = shelfKey(item.id, variant);
  s.shelf[key] = (s.shelf[key] ?? 0) + 1;
  s.stats.pulls += 1;
  bumpMission(s, 'pulls', 1);
  if (luckyHour(now).active) { bumpMission(s, 'luckyPulls', 1); const d = dayLog(s, now); d.luckyPulls = (d.luckyPulls ?? 0) + 1; }
  earnTokens(s, SEASON_TOKENS.pull);
  return forced ? { item, variant, pity: true } : { item, variant };
}

/** Remove the most recent pull (used when a pull turns out to be counterfeit). */
export function unpull(s: GameState, p: PullView): void {
  const key = shelfKey(p.item.id, p.variant);
  s.shelf[key] = Math.max(0, (s.shelf[key] ?? 0) - 1);
  s.stats.pulls -= 1;
}

/** Seconds of income a duplicate sells for, by rarity. */
export const DUPE_VALUE_SECONDS: Record<Rarity, number> = {
  common: 15,
  uncommon: 45,
  rare: 180,
  ultra: 900,
  select: 3600,
  grail: 4 * 3600,
  chase: 24 * 3600,
};

/** `key` is a shelf key (item id, or id:variant). */
export function dupeSaleValue(s: GameState, key: string, now: number): number {
  const { itemId, variant } = parseShelfKey(key);
  const it = ITEM_BY_ID[itemId];
  const m = computeModifiers(s, now);
  const ips = Math.max(1, incomePerSecond(s, m, true));
  const hype = s.hype[it.family];
  return Math.max(it.retail * it.resaleMult, ips * DUPE_VALUE_SECONDS[it.rarity] * hype) * VARIANT_VALUE_MULT[variant];
}

export function sellDuplicate(s: GameState, key: string, now: number): number {
  const owned = s.shelf[key] ?? 0;
  if (owned <= 1) return 0;
  const val = dupeSaleValue(s, key, now);
  s.shelf[key] = owned - 1;
  earn(s, val);
  logFlip(s, now, val);
  bumpMission(s, 'dupes', 1);
  return val;
}

// ---------------------------------------------------------------------------
// Prestige ("Relocate")
// ---------------------------------------------------------------------------

/** Real-time weekend event: Saturday and Sunday in the player's local time. */
/** The next leaderboard row above you this Con Weekend and the units gap, from a board snapshot. */
export function conWeekendGoal(s: GameState, board: { top: { name: string; score: number; you: boolean }[] } | null, now: number): { name: string; gap: number; rank: number } | null {
  if (!board || !isConWeekend(now)) return null;
  const mine = s.conWeek.week === weekKey(now) ? s.conWeek.units : 0;
  const above = board.top.filter((r) => !r.you && r.score > mine).sort((a, b) => a.score - b.score)[0];
  if (!above) return null;
  return { name: above.name, gap: above.score - mine, rank: board.top.indexOf(above) + 1 };
}

export function isConWeekend(now: number): boolean {
  const d = new Date(now).getDay();
  return d === 0 || d === 6;
}

/** ISO-ish week key matching the server's. */
export function weekKey(ms: number): string {
  const d = new Date(ms);
  const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.floor(((d.getTime() - start.getTime()) / 86400000 + start.getUTCDay() + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export const PRESTIGE_MIN_EARNED = 100_000_000;

export function credForRun(totalCashEarnedThisRun: number): number {
  if (totalCashEarnedThisRun < PRESTIGE_MIN_EARNED) return 0;
  return Math.floor(Math.pow(totalCashEarnedThisRun / 1e6, 0.45));
}

/** Two random cities (never the current one) offered for the next Relocate. */
export function rollCityOffer(s: GameState, rand: () => number = Math.random): [string, string] {
  const pool = CITIES.filter((c) => c.id !== s.city && c.id !== 'dayton');
  const a = pool.splice(Math.floor(rand() * pool.length), 1)[0];
  const b = pool.splice(Math.floor(rand() * pool.length), 1)[0];
  const offer: [string, string] = [a.id, b.id];
  s.cityOffer = offer;
  return offer;
}

export function prestige(s: GameState, now: number, cityId?: string): number {
  const gained = credForRun(s.stats.totalCashEarned);
  if (gained <= 0) return 0;
  if (cityId && CITY_BY_ID[cityId]) s.city = cityId;
  s.cityOffer = null;
  const keepCash = s.upgrades.includes('c_start') ? 10_000 : 10;
  s.cred += gained;
  s.cash = keepCash;
  for (const st of STORES) s.stores[st.id] = { units: 0, progress: 0, manager: false };
  s.upgrades = s.upgrades.filter((id) => UPGRADE_BY_ID[id]?.currency !== 'cash');
  s.event = null;
  s.nextEventAt = now + 3 * 60_000;
  s.hype = { squish: 1, doh: 1 };
  s.stats.totalCashEarned = 0;
  s.stats.prestiges += 1;
  s.heat = 0;
  s.offers = [];
  s.fakes = [];
  s.boosts = s.boosts.filter((b) => b.id !== 'called_out');
  s.pendingOffline = null;
  s.lastSeen = now;
  return gained;
}

// ---------------------------------------------------------------------------
// Daily missions / login
// ---------------------------------------------------------------------------

export interface MissionContext { adsAvailable?: boolean; /** Wall clock for time-of-day missions (Lucky Hour must still be ahead or on today). */ now?: number }

/** Missions the player can actually move today. A fresh player has no trades, no dupes and no near-complete set, so those
 *  counters are skipped; ad missions are skipped when the platform reports no ads. Falls back to the whole pool when too few qualify. */
export function eligibleMissions(s: GameState, ctx: MissionContext = {}): MissionDef[] {
  const openTrades = s.trades.offers.filter((o) => !s.trades.done.includes(o.id)).length > 0;
  const hasDupes = Object.values(s.shelf).some((n) => n > 1);
  const near = nearestSets(s, 1)[0];
  const setClose = Boolean(near && near.total - near.have <= 3);
  const ok = MISSION_POOL.filter((m) => {
    if (m.counter === 'trades') return openTrades;
    if (m.counter === 'dupes') return hasDupes;
    if (m.counter === 'sets') return setClose;
    if (m.counter === 'adsWatched') return ctx.adsAvailable !== false;
    if (m.counter === 'luckyPulls') { if (ctx.now === undefined) return true; const lh = luckyHour(ctx.now); return lh.active || new Date(lh.startsAt).getDate() === new Date(ctx.now).getDate(); }
    return true;
  });
  return ok.length >= 3 ? ok : [...MISSION_POOL];
}

export function rollMissions(s: GameState, now: number, rand: () => number = Math.random, ctx: MissionContext = {}): void {
  const key = todayKey(now);
  if (s.missionsDate === key && s.missions.length) return;
  const pool = eligibleMissions(s, ctx);
  const chosen = [];
  while (chosen.length < 3 && pool.length) {
    const idx = Math.floor(rand() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]);
  }
  s.missions = chosen.map((d) => ({ id: d.id, progress: 0, claimed: false }));
  s.missionsDate = key;
}

export function claimMission(s: GameState, missionId: string): boolean {
  const ms = s.missions.find((x) => x.id === missionId);
  const def = MISSION_POOL.find((d) => d.id === missionId);
  if (!ms || !def || ms.claimed || ms.progress < def.target) return false;
  ms.claimed = true;
  s.clout += def.rewardClout;
  s.pass.xp += def.rewardPassXp;
  return true;
}

export const DAILY_REWARDS: Reward[] = [
  { kind: 'cash', minutesOfIncome: 10 },
  { kind: 'clout', amount: 5 },
  { kind: 'pulls', amount: 1 },
  { kind: 'boost', mult: 2, minutes: 15 },
  { kind: 'clout', amount: 10 },
  { kind: 'pulls', amount: 2 },
  { kind: 'clout', amount: 25 },
];

export interface CalendarDay { day: number; reward: Reward; state: 'claimed' | 'today' | 'upcoming' }
/** The 7-day login cycle as the Hunt tab shows it: days already claimed in this cycle, the day waiting (or just
 *  claimed) today, and the rest. A broken streak restarts the cycle, so the calendar restarts with it. */
export function dailyCalendar(s: GameState, now: number): CalendarDay[] {
  const claimedToday = !dailyAvailable(s, now);
  // Day the next claim lands on: streak continues when yesterday (or a shielded gap) was claimed, else restarts at 1.
  const continues = s.lastDailyClaim === yesterdayKey(now) || (s.lastDailyClaim === todayKey(now - 2 * 86_400_000) && streakShieldReady(s, now));
  const todayDay = claimedToday ? ((s.dailyStreak - 1) % DAILY_REWARDS.length) + 1 : continues ? (s.dailyStreak % DAILY_REWARDS.length) + 1 : 1;
  return DAILY_REWARDS.map((reward, i) => {
    const day = i + 1;
    return { day, reward, state: day < todayDay ? 'claimed' : day === todayDay ? 'today' : 'upcoming' };
  });
}
/** The reward the next claim pays: tomorrow's when today is claimed, today's when it is still waiting. */
export function nextDailyReward(s: GameState, now: number): { reward: Reward; tomorrow: boolean } {
  const cal = dailyCalendar(s, now);
  const today = cal.find((d) => d.state === 'today')!;
  if (dailyAvailable(s, now)) return { reward: today.reward, tomorrow: false };
  return { reward: DAILY_REWARDS[today.day % DAILY_REWARDS.length], tomorrow: true };
}
/** Evening nudge under the login calendar while a 2+ day streak is unclaimed, with what a miss would cost. */
export function streakRiskLine(s: GameState, now: number): string | null {
  if (!streakAtRisk(s, now)) return null;
  const shield = streakShieldReady(s, now) ? 'Shield ready: one missed day is forgiven.' : 'Shield recharging: a miss restarts the cycle at day 1.';
  return `Claim before midnight to keep your ${s.dailyStreak}-day streak. 🛡️ ${shield}`;
}
/** Whether the evening streak line should offer the one-tap reminder: reminders off, line showing, not snoozed today. */
export function reminderNudgeVisible(s: GameState, now: number): boolean {
  return !s.settings.reminders && streakRiskLine(s, now) !== null && s.reminderNudgeSnoozedOn !== todayKey(now);
}
export function rewardIcon(r: Reward): string {
  switch (r.kind) {
    case 'cash': return '💵';
    case 'clout': return '💠';
    case 'boost': return '⚡';
    case 'pulls': return '🎁';
    case 'item': return '⭐';
  }
}

/** One-line weekly digest for the iOS notification: what is waiting on the shelf. */
export function collectorDigest(s: GameState, now: number, seasonDaysLeft: number | null): string {
  const parts: string[] = [];
  const trades = s.trades.offers.filter((o) => !s.trades.done.includes(o.id)).length;
  if (trades) parts.push(`${trades} trade offer${trades > 1 ? 's' : ''} waiting`);
  if (s.trades.wanted) parts.push('your wanted post is still up');
  if (seasonDaysLeft !== null) parts.push(`${seasonDaysLeft} day${seasonDaysLeft === 1 ? '' : 's'} left in the season`);
  parts.push(streakShieldReady(s, now) ? 'streak shield ready' : 'streak shield recharging');
  const dupes = Object.values(s.shelf).filter((n) => n > 1).length;
  if (dupes) parts.push(`${dupes} dupe${dupes > 1 ? 's' : ''} to flip`);
  return parts.join(' · ') + '.';
}

export function dailyAvailable(s: GameState, now: number): boolean {
  return s.lastDailyClaim !== todayKey(now);
}

function yesterdayKey(now: number): string {
  return todayKey(now - 24 * 3600 * 1000);
}

/** One missed day per week does not break the streak. */
export const STREAK_SHIELD_DAYS = 7;
export function streakShieldReady(s: GameState, now: number): boolean {
  if (!s.streakShieldUsedOn) return true;
  return now - Date.parse(`${s.streakShieldUsedOn}T00:00:00Z`) >= STREAK_SHIELD_DAYS * 86_400_000;
}

// ---------------------------------------------------------------------------
// Day log and the weekly Scalper's Report
// ---------------------------------------------------------------------------

export const LOG_KEEP_DAYS = 15; // two weeks, so the report can compare with the week before
/** Today's log entry, created on first use; entries older than LOG_KEEP_DAYS are dropped. */
export function dayLog(s: GameState, now: number): DayLog {
  const key = todayKey(now);
  if (!s.log[key]) {
    s.log[key] = { restocks: 0, grabbed: 0, bestHaul: 0, haulCash: 0, flips: 0, flipCash: 0, pulls: 0, clout: 0, luckyPulls: 0 };
    const keys = Object.keys(s.log).sort();
    while (keys.length > LOG_KEEP_DAYS) delete s.log[keys.shift()!];
  }
  return s.log[key];
}
export function logFlip(s: GameState, now: number, amount: number): void {
  const d = dayLog(s, now);
  d.flips += 1;
  d.flipCash += amount;
}
export function logHaul(s: GameState, now: number, grabbed: number, cash: number): void {
  const d = dayLog(s, now);
  d.restocks += 1;
  d.grabbed += grabbed;
  d.haulCash += cash;
  if (cash > d.bestHaul) d.bestHaul = cash;
}
/** Credits pulls made and Clout gained since the last tick to today's log. Spending Clout never subtracts. */
export function logTick(s: GameState, now: number): void {
  const dp = s.stats.pulls - s.logMark.pulls;
  const dc = s.clout - s.logMark.clout;
  if (dp > 0 || dc > 0) {
    const d = dayLog(s, now);
    if (dp > 0) d.pulls += dp;
    if (dc > 0) d.clout += dc;
  }
  s.logMark = { pulls: s.stats.pulls, clout: s.clout };
}
export interface WeeklyReport { restocks: number; grabbed: number; bestHaul: number; flips: number; flipCash: number; pulls: number; /** Of those pulls, how many landed in Lucky Hour. */ luckyPulls: number; clout: number; activeDays: number; /** Oldest to today: which of the 7 days had activity. */ activeDots: boolean[]; /** Weekday letters matching activeDots. */ dayLetters: string[]; verdict: string; /** "Personal best" line when a tile beats last week by 50% or more, else ''. */ best: string; /** The week before (days 7 to 13 back), or null when nothing was logged then. */ prev: { restocks: number; grabbed: number; bestHaul: number; flips: number; pulls: number; luckyPulls: number; clout: number } | null }
/** Totals for today and the six days before it, plus a one-line verdict. */
export function weeklyReport(s: GameState, now: number): WeeklyReport {
  const r: WeeklyReport = { restocks: 0, grabbed: 0, bestHaul: 0, flips: 0, flipCash: 0, pulls: 0, luckyPulls: 0, clout: 0, activeDays: 0, activeDots: [], dayLetters: [], verdict: '', best: '', prev: null };
  const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  for (let i = 6; i >= 0; i--) {
    const at = now - i * 86_400_000;
    r.dayLetters.push(letters[new Date(at).getDay()]);
    const d = s.log[todayKey(at)];
    const active = Boolean(d && d.restocks + d.flips + d.pulls > 0);
    r.activeDots.push(active);
    if (!d) continue;
    if (active) r.activeDays += 1;
    r.restocks += d.restocks; r.grabbed += d.grabbed; r.flips += d.flips; r.flipCash += d.flipCash; r.pulls += d.pulls; r.luckyPulls += d.luckyPulls ?? 0; r.clout += d.clout;
    if (d.bestHaul > r.bestHaul) r.bestHaul = d.bestHaul;
  }
  for (let i = 7; i < 14; i++) {
    const d = s.log[todayKey(now - i * 86_400_000)];
    if (!d) continue;
    const p = r.prev ?? (r.prev = { restocks: 0, grabbed: 0, bestHaul: 0, flips: 0, pulls: 0, luckyPulls: 0, clout: 0 });
    p.restocks += d.restocks; p.grabbed += d.grabbed; p.flips += d.flips; p.pulls += d.pulls; p.luckyPulls += d.luckyPulls ?? 0; p.clout += d.clout;
    if (d.bestHaul > p.bestHaul) p.bestHaul = d.bestHaul;
  }
  r.best = personalBest(r);
  if (r.restocks + r.flips === 0) r.verdict = 'Quiet week. The line misses you.';
  else if (r.restocks >= 10 && r.flips >= 10) r.verdict = 'Full-time scalper. Your mom is worried.';
  else if (r.restocks >= 10) r.verdict = 'Professional camper. Own a chair, own the lot.';
  else if (r.flips >= 15) r.verdict = 'Marketplace shark. The buyers talk about you.';
  else if (r.activeDays >= 5) r.verdict = 'Steady hustle. Showed up most days.';
  else r.verdict = 'Weekend warrior. The restocks are still there on Tuesday.';
  return r;
}
export const PERSONAL_BEST_RATIO = 1.5;
/** The tile that beat last week by the biggest margin (at least PERSONAL_BEST_RATIO), as a sentence, or ''. */
export function personalBest(r: WeeklyReport): string {
  if (!r.prev) return '';
  const labels: Record<keyof NonNullable<WeeklyReport['prev']>, (n: number) => string> = {
    restocks: (n) => `${n} restock${n === 1 ? '' : 's'}`, grabbed: (n) => `${n} units`, flips: (n) => `${n} flip${n === 1 ? '' : 's'}`,
    bestHaul: (n) => `a ${formatCash(n)} haul`, pulls: (n) => `${n} pull${n === 1 ? '' : 's'}`, luckyPulls: (n) => `${n} Lucky Hour pull${n === 1 ? '' : 's'}`, clout: (n) => `${n} Clout`,
  };
  let bestKey: keyof NonNullable<WeeklyReport['prev']> | null = null, bestRatio = PERSONAL_BEST_RATIO;
  for (const k of Object.keys(labels) as (keyof NonNullable<WeeklyReport['prev']>)[]) {
    const was = r.prev[k], cur = r[k];
    if (was <= 0 || cur < was * bestRatio) continue;
    bestRatio = cur / was; bestKey = k;
  }
  if (!bestKey) return '';
  return `Personal best: ${labels[bestKey](r[bestKey])}, up ${Math.round((bestRatio - 1) * 100)}% on last week.`;
}

/** Local hour from which the header warns about an unclaimed daily. */
export const STREAK_RISK_HOUR = 18;
/** True in the evening when a streak of 2+ days has not been claimed today, so the header can nudge before midnight. */
export function streakAtRisk(s: GameState, now: number): boolean {
  if (s.dailyStreak < 2) return false;
  if (s.lastDailyClaim === todayKey(now)) return false;
  return new Date(now).getHours() >= STREAK_RISK_HOUR;
}

/** Local hour of the streak reminder notification. */
export const STREAK_REMINDER_HOUR = 20;
/** Epoch ms for tonight's streak reminder (STREAK_REMINDER_HOUR local) when a 2+ day streak is unclaimed and that time is still ahead; else null. */
export function streakReminderAt(s: GameState, now: number): number | null {
  if (s.dailyStreak < 2) return null;
  if (s.lastDailyClaim === todayKey(now)) return null;
  const at = new Date(now); at.setHours(STREAK_REMINDER_HOUR, 0, 0, 0);
  return at.getTime() > now ? at.getTime() : null;
}

/** Minimum play before the Monday report overlay starts appearing. */
export const REPORT_MIN_PLAY_SECONDS = 600;
/** True on the first open of a Monday (local time) when the player has not seen this week's report and played enough. */
export function weeklyReportDue(s: GameState, now: number): boolean {
  if (new Date(now).getDay() !== 1) return false;
  if (s.stats.playSeconds < REPORT_MIN_PLAY_SECONDS) return false;
  return s.reportShownWeek !== weekKey(now);
}
export function markReportShown(s: GameState, now: number): void {
  s.reportShownWeek = weekKey(now);
}

/** Clout for the first personal-best line of a week. */
export const PERSONAL_BEST_CLOUT = 5;
/** Awards PERSONAL_BEST_CLOUT once per week when the report carries a personal-best line. Returns the Clout granted (0 when none). */
export function claimPersonalBest(s: GameState, now: number, r: WeeklyReport): number {
  if (!r.best) return 0;
  const wk = weekKey(now);
  if (s.bestAwardWeek === wk) return 0;
  s.bestAwardWeek = wk;
  s.clout += PERSONAL_BEST_CLOUT;
  return PERSONAL_BEST_CLOUT;
}

/** Share text for the report (Web Share or clipboard). */
export function weeklyReportText(r: WeeklyReport): string {
  return `My week in Camp the Line: ${r.restocks} restock${r.restocks === 1 ? '' : 's'}, ${r.grabbed} units, ${r.flips} flip${r.flips === 1 ? '' : 's'}, ${r.pulls} pull${r.pulls === 1 ? '' : 's'}, best haul ${formatCash(r.bestHaul)}. Verdict: ${r.verdict}${r.best ? ` ${r.best}` : ''}`;
}

/** Short human label for a reward (daily card, milestone toast). */
export function rewardLabel(r: Reward): string {
  switch (r.kind) {
    case 'cash': return `${r.minutesOfIncome}m of income`;
    case 'clout': return `${r.amount} Clout`;
    case 'boost': return `x${r.mult} for ${r.minutes}m`;
    case 'pulls': return `${r.amount} free pull${r.amount > 1 ? 's' : ''}`;
    case 'item': return 'Exclusive item';
  }
}

/** Extra rewards on top of the daily login at streak milestones. After the last one, it repeats every `STREAK_REPEAT_EVERY` days. */
export const STREAK_MILESTONES: { streak: number; label: string; reward: Reward }[] = [
  { streak: 7, label: 'One week straight', reward: { kind: 'pulls', amount: 3 } },
  { streak: 14, label: 'Two weeks straight', reward: { kind: 'clout', amount: 60 } },
  { streak: 30, label: 'Thirty days straight', reward: { kind: 'pulls', amount: 5 } },
];
export const STREAK_REPEAT_EVERY = 30;
export function streakMilestone(streak: number): { streak: number; label: string; reward: Reward } | null {
  const hit = STREAK_MILESTONES.find((m) => m.streak === streak);
  if (hit) return hit;
  const last = STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  if (streak > last.streak && (streak - last.streak) % STREAK_REPEAT_EVERY === 0) return { streak, label: `${streak} days straight`, reward: last.reward };
  return null;
}
/** The next milestone above the current streak (for the "N days to go" hint). */
export function nextStreakMilestone(streak: number): { streak: number; label: string; reward: Reward } {
  const up = STREAK_MILESTONES.find((m) => m.streak > streak);
  if (up) return up;
  const last = STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  const next = last.streak + STREAK_REPEAT_EVERY * (Math.floor((streak - last.streak) / STREAK_REPEAT_EVERY) + 1);
  return { streak: next, label: `${next} days straight`, reward: last.reward };
}

/** Claims today's login reward; returns the reward or null. `shielded` means a missed day was forgiven. */
export function claimDaily(s: GameState, now: number, rand: () => number = Math.random): { reward: Reward; day: number; shielded: boolean; pulled: PullView[]; milestone: { label: string; reward: Reward; pulled: PullView[] } | null } | null {
  if (!dailyAvailable(s, now)) return null;
  let shielded = false;
  if (s.lastDailyClaim === yesterdayKey(now)) s.dailyStreak += 1;
  else if (s.dailyStreak > 0 && s.lastDailyClaim === todayKey(now - 2 * 86_400_000) && streakShieldReady(s, now)) {
    s.dailyStreak += 1;
    s.streakShieldUsedOn = todayKey(now);
    shielded = true;
    s.stats.shieldSaves += 1;
  } else s.dailyStreak = 1;
  s.lastDailyClaim = todayKey(now);
  const day = ((s.dailyStreak - 1) % DAILY_REWARDS.length) + 1;
  const reward = DAILY_REWARDS[day - 1];
  const pulled = grantReward(s, reward, now, rand);
  earnTokens(s, SEASON_TOKENS.daily);
  const ms = streakMilestone(s.dailyStreak);
  const milestone = ms ? { label: ms.label, reward: ms.reward, pulled: grantReward(s, ms.reward, now, rand) } : null;
  if (milestone) s.stats.streakMilestones += 1;
  // Every pull from today's claim (daily reward and milestone bonus) is revealed together.
  return { reward, day, shielded, pulled: [...pulled, ...(milestone?.pulled ?? [])], milestone };
}

export function grantReward(s: GameState, r: Reward, now: number, rand: () => number = Math.random): PullView[] {
  const pulled: PullView[] = [];
  switch (r.kind) {
    case 'cash': {
      const m = computeModifiers(s, now);
      const ips = Math.max(1, incomePerSecond(s, m, true));
      earn(s, ips * r.minutesOfIncome * 60);
      break;
    }
    case 'clout':
      s.clout += r.amount;
      break;
    case 'boost':
      addBoost(s, `reward_${now}`, `x${r.mult} Reward Boost`, r.mult, r.minutes * 60, now);
      break;
    case 'item':
      s.shelf[r.itemId] = (s.shelf[r.itemId] ?? 0) + 1;
      pulled.push({ item: ITEM_BY_ID[r.itemId], variant: 'standard' });
      break;
    case 'pulls': {
      const m = computeModifiers(s, now);
      for (let i = 0; i < r.amount; i++) pulled.push(pullItem(s, highestUnlockedStore(s), m.pullLuck, rand));
      break;
    }
  }
  return pulled;
}

export function addBoost(s: GameState, id: string, label: string, mult: number, seconds: number, now: number): void {
  const existing = s.boosts.find((b) => b.id === id);
  if (existing) existing.endsAt = Math.max(existing.endsAt, now) + seconds * 1000;
  else s.boosts.push({ id, label, mult, endsAt: now + seconds * 1000 });
}

// ---------------------------------------------------------------------------
// Season pass
// ---------------------------------------------------------------------------

/** Move the pass to the calendar's season if it changed. Returns true on a rotation. */
export function tickPassSeason(s: GameState, now: number): boolean {
  const cur = currentPassSeason(now);
  if (s.pass.season === cur.season) return false;
  // Only recap a season the player actually touched.
  if (s.pass.xp > 0 || s.pass.claimedFree.length || s.pass.premium) {
    s.pendingPassRecap = { season: s.pass.season, tier: passTierReached(s), claimedFree: s.pass.claimedFree.length, claimedPremium: s.pass.claimedPremium.length, premium: s.pass.premium, newSeason: cur.season };
  }
  s.pass = { season: cur.season, xp: 0, premium: s.pass.premiumSeasons.includes(cur.season), claimedFree: [], claimedPremium: [], premiumSeasons: s.pass.premiumSeasons };
  return true;
}

export function passTierReached(s: GameState): number {
  let t = 0;
  for (const tier of PASS_TIERS) if (s.pass.xp >= tier.xp) t = tier.tier;
  return t;
}

export function claimPassTier(s: GameState, tier: number, premium: boolean, now: number): PullView[] | null {
  const def = passTiersFor(currentPassSeason(now).finalItem).find((t) => t.tier === tier);
  if (!def || passTierReached(s) < tier) return null;
  if (premium && !s.pass.premium) return null;
  const list = premium ? s.pass.claimedPremium : s.pass.claimedFree;
  if (list.includes(tier)) return null;
  const reward = premium ? def.premium : def.free;
  if (!reward) return null;
  list.push(tier);
  return grantReward(s, reward, now);
}

/** Time skip: grants `hours` of managed income instantly. */
export function timeSkip(s: GameState, hours: number, now: number): number {
  const m = computeModifiers(s, now);
  const amount = incomePerSecond(s, m, false) * hours * 3600;
  earn(s, amount);
  return amount;
}
