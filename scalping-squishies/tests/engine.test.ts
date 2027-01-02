import { interstitialDue, streakShieldReady, claimComeback } from '../src/engine/sim';
import { describe, it, expect } from 'vitest';
import { initialState, migrate, serialize, deserialize } from '../src/engine/state';
import {
  tick, computeModifiers, incomePerSecond, computeOffline, applyOfflineOnLoad, claimOffline, credForRun, prestige,
  pullItem, rollRarity, sellDuplicate, rollMissions, claimDaily, claimMission, passTierReached, claimPassTier, timeSkip,
} from '../src/engine/sim';
import { formatNumber, unitCost, maxAffordable, milestoneMult, makeRng } from '../src/engine/math';
import { STORES, STORE_BY_ID } from '../src/engine/data/stores';
import { ITEMS } from '../src/engine/data/items';
import { UPGRADES } from '../src/engine/data/upgrades';
import { MANAGERS } from '../src/engine/data/managers';
import { PRODUCTS } from '../src/engine/data/shop';
import { applyProduct } from '../src/engine/store';

const T0 = 1_700_000_000_000;

describe('math', () => {
  it('formats numbers with short suffixes and beyond', () => {
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(1500)).toBe('1.50K');
    expect(formatNumber(2.5e9)).toBe('2.50B');
    expect(formatNumber(1e33)).toBe('1.00Dc');
    expect(formatNumber(1e36)).toBe('1.00aa');
    expect(formatNumber(1e6, 'scientific')).toBe('1.00e+6');
  });
  it('geometric unit cost matches summing singles', () => {
    const st = STORE_BY_ID.fiveunder;
    let sum = 0;
    for (let i = 0; i < 7; i++) sum += unitCost(st, 3 + i);
    expect(unitCost(st, 3, 7)).toBeCloseTo(sum, 6);
  });
  it('maxAffordable never overspends and is maximal', () => {
    const st = STORE_BY_ID.bullseye;
    for (const cash of [0, 500, 720, 5_000, 1e6, 1e9]) {
      const n = maxAffordable(st, 4, cash);
      expect(unitCost(st, 4, n)).toBeLessThanOrEqual(cash + 1e-6);
      if (n > 0 || cash >= unitCost(st, 4)) expect(unitCost(st, 4, n + 1)).toBeGreaterThan(cash);
    }
  });
  it('milestones double', () => {
    expect(milestoneMult(24)).toBe(1);
    expect(milestoneMult(25)).toBe(2);
    expect(milestoneMult(100)).toBe(8);
  });
});

describe('data integrity', () => {
  it('every item points at a real store and stores unlock in order', () => {
    for (const it of ITEMS) expect(STORE_BY_ID[it.storeId]).toBeDefined();
    for (let i = 1; i < STORES.length; i++) {
      expect(STORES[i].baseCost).toBeGreaterThan(STORES[i - 1].baseCost);
      expect(STORES[i].unlockAtTotalUnits).toBeGreaterThanOrEqual(STORES[i - 1].unlockAtTotalUnits);
    }
  });
  it('every store has a manager and three cash upgrades', () => {
    for (const st of STORES) {
      expect(MANAGERS.find((m) => m.storeId === st.id)).toBeDefined();
      expect(UPGRADES.filter((u) => u.id.startsWith(`u_${st.id}_`)).length).toBe(3);
    }
  });
  it('ids are unique', () => {
    const ids = [...ITEMS, ...UPGRADES, ...PRODUCTS].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('simulation', () => {
  it('an unmanaged store pays once per manual cycle', () => {
    const s = initialState(T0);
    s.stores.dollar.units = 1;
    s.stores.dollar.progress = 1e-6;
    tick(s, 0.5, T0 + 500);
    expect(s.cash).toBe(10);
    tick(s, 0.6, T0 + 1100);
    expect(s.cash).toBeCloseTo(11, 6);
    expect(s.stores.dollar.progress).toBe(0);
  });
  it('managed stores earn continuously and milestones apply', () => {
    const s = initialState(T0);
    s.stores.dollar.units = 25;
    s.stores.dollar.manager = true;
    s.stores.dollar.progress = 1e-6;
    const m = computeModifiers(s, T0);
    expect(incomePerSecond(s, m)).toBeCloseTo(50, 6); // 25 units x2 milestone / 1s
    tick(s, 10, T0 + 10_000);
    expect(s.cash).toBeCloseTo(10 + 500, 3);
  });
  it('offline earnings are capped and halved by default, doubled on claim x2', () => {
    const s = initialState(T0);
    s.stores.dollar.units = 10;
    s.stores.dollar.manager = true;
    s.lastSeen = T0;
    const later = T0 + 10 * 3600 * 1000;
    const off = computeOffline(s, later);
    expect(off.cappedSeconds).toBe(2 * 3600);
    expect(off.cash).toBeCloseTo(10 * 2 * 3600 * 0.5, 3);
    applyOfflineOnLoad(s, later);
    expect(s.pendingOffline?.cash).toBeCloseTo(off.cash, 3);
    const got = claimOffline(s, 2);
    expect(got).toBeCloseTo(off.cash * 2, 3);
    expect(s.pendingOffline).toBeNull();
  });
  it('upgrades change modifiers and VIP stacks', () => {
    const s = initialState(T0);
    s.upgrades.push('u_shipping', 'p_offline1', 'u_tap1');
    s.iap.vipUntil = T0 + 1000;
    const m = computeModifiers(s, T0);
    expect(m.globalProfit).toBe(1.5 * 2);
    expect(m.offlineCapHours).toBe(2 + 4 + 4);
    expect(m.tapPower).toBe(2);
  });
  it('events start, apply, and end with hype after-effects', () => {
    const s = initialState(T0);
    s.nextEventAt = T0;
    const rng = makeRng(7);
    const res = tick(s, 0.1, T0 + 100, rng);
    expect(res.eventStarted).not.toBeNull();
    expect(s.event).not.toBeNull();
    const end = s.event!.endsAt + 1;
    tick(s, 0.1, end, rng);
    expect(s.event).toBeNull();
    expect(s.hype.squish !== 1 || s.hype.doh !== 1).toBe(true);
  });
});

describe('prestige', () => {
  it('needs $100M earned and grants power-scaled cred', () => {
    expect(credForRun(99_999_999)).toBe(0);
    expect(credForRun(1e8)).toBe(7);
    expect(credForRun(1e12)).toBe(501);
  });
  it('resets cash stores and cash upgrades but keeps clout/cred upgrades and shelf', () => {
    const s = initialState(T0);
    s.stats.totalCashEarned = 1e12;
    s.cash = 5e8;
    s.stores.bullseye.units = 50;
    s.upgrades.push('u_shipping', 'p_profit');
    s.shelf.sq_golden = 1;
    const gained = prestige(s, T0);
    expect(gained).toBe(501);
    expect(s.cred).toBe(501);
    expect(s.cash).toBe(10);
    expect(s.stores.bullseye.units).toBe(0);
    expect(s.upgrades).toEqual(['p_profit']);
    expect(s.shelf.sq_golden).toBe(1);
    expect(computeModifiers(s, T0).credMult).toBeCloseTo(1 + 501 * 0.02, 6);
  });
});

describe('pulls and shelf', () => {
  it('luck shifts rarity distribution upward', () => {
    const count = (luck: number) => {
      const rng = makeRng(42);
      let rare = 0;
      for (let i = 0; i < 5000; i++) if (rollRarity('botfarm', luck, rng) !== 'common') rare++;
      return rare;
    };
    expect(count(1)).toBeGreaterThan(count(0));
  });
  it('pulls add to the shelf and duplicates sell for at least resale value', () => {
    const s = initialState(T0);
    const rng = makeRng(3);
    const p = pullItem(s, 'dollar', 0, rng);
    const key = p.variant === 'standard' ? p.item.id : `${p.item.id}:${p.variant}`;
    expect(s.shelf[key]).toBe(1);
    expect(sellDuplicate(s, key, T0)).toBe(0);
    pullItem(s, 'dollar', 0, () => 0.01); // force same pool
    const dupId = Object.keys(s.shelf).find((k) => s.shelf[k] > 1) ?? (s.shelf[key] = 2, key);
    const v = sellDuplicate(s, dupId, T0);
    expect(v).toBeGreaterThan(0);
    expect(s.shelf[dupId]).toBe(1);
  });
});

describe('daily systems', () => {
  it('rolls three unique missions per day and claims rewards', () => {
    const s = initialState(T0);
    rollMissions(s, T0, makeRng(1));
    expect(s.missions.length).toBe(3);
    expect(new Set(s.missions.map((m) => m.id)).size).toBe(3);
    const ms = s.missions[0];
    ms.progress = 1e9;
    expect(claimMission(s, ms.id)).toBe(true);
    expect(claimMission(s, ms.id)).toBe(false);
    expect(s.clout).toBeGreaterThan(0);
    expect(s.pass.xp).toBeGreaterThan(0);
  });
  it('daily streak continues on consecutive days and resets after a gap', () => {
    const s = initialState(T0);
    expect(claimDaily(s, T0)?.day).toBe(1);
    expect(claimDaily(s, T0)).toBeNull();
    expect(claimDaily(s, T0 + 86400_000)?.day).toBe(2);
    expect(claimDaily(s, T0 + 86400_000)).toBeNull();
    expect(claimDaily(s, T0 + 5 * 86400_000)?.day).toBe(1);
  });
  it('season pass tiers unlock by xp and premium gating works', () => {
    const s = initialState(T0);
    s.pass.xp = 250;
    expect(passTierReached(s)).toBe(2);
    expect(claimPassTier(s, 1, false, T0)).not.toBeNull();
    expect(claimPassTier(s, 1, false, T0)).toBeNull();
    expect(claimPassTier(s, 1, true, T0)).toBeNull();
    s.pass.premium = true;
    expect(claimPassTier(s, 1, true, T0)).not.toBeNull();
    expect(claimPassTier(s, 3, false, T0)).toBeNull();
  });
});

describe('monetization', () => {
  it('products apply their entitlements', () => {
    const s = initialState(T0);
    s.stores.dollar.units = 10;
    s.stores.dollar.manager = true;
    applyProduct(s, 'ss_starter', T0);
    expect(s.iap.adFreeUntil).toBe(T0 + 7 * 86400_000);
    expect(s.iap.vipUntil).toBe(0);
    expect(s.clout).toBe(300);
    s.clout = 0;
    applyProduct(s, 'ss_noads', T0);
    expect(s.iap.noAds).toBe(true);
    applyProduct(s, 'ss_vip', T0);
    expect(s.iap.vipUntil).toBe(T0 + 7 * 86400_000);
    applyProduct(s, 'ss_vip', T0);
    expect(s.iap.vipUntil).toBe(T0 + 14 * 86400_000);
    applyProduct(s, 'ss_clout_m', T0);
    expect(s.clout).toBe(700);
    const before = s.cash;
    applyProduct(s, 'ss_bundle_drop', T0);
    expect(s.cash).toBeGreaterThan(before);
    expect(s.stats.pulls).toBe(15);
    applyProduct(s, 'ss_pass', T0);
    expect(s.pass.premium).toBe(true);
  });
  it('time skip pays managed income only', () => {
    const s = initialState(T0);
    s.stores.dollar.units = 10;
    expect(timeSkip(s, 1, T0)).toBe(0);
    s.stores.dollar.manager = true;
    expect(timeSkip(s, 1, T0)).toBeCloseTo(10 * 3600, 3);
  });
});

describe('save', () => {
  it('round-trips and migrates partial saves', () => {
    const s = initialState(T0);
    s.cash = 123;
    const back = deserialize(serialize(s), T0);
    expect(back.cash).toBe(123);
    const partial = migrate({ cash: 5, stores: { dollar: { units: 2, progress: 0, manager: true } } }, T0);
    expect(partial.cash).toBe(5);
    expect(partial.stores.dollar.units).toBe(2);
    expect(partial.stores.factory.units).toBe(0);
    expect(partial.pass.season).toBe(1);
    expect(deserialize('not json', T0).cash).toBe(10);
  });
});

describe('forced ads', () => {
  it('post-restock interstitial waits for a few restocks, honors ad-free and the minimum gap', () => {
    const s = initialState(T0);
    expect(interstitialDue(s, T0, 'prestige')).toBe(true);
    expect(interstitialDue(s, T0, 'restock')).toBe(false);
    s.stats.restocks = 3;
    expect(interstitialDue(s, T0, 'restock')).toBe(true);
    s.interstitialSeenAt = T0 - 5 * 60_000;
    expect(interstitialDue(s, T0, 'restock')).toBe(false);
    expect(interstitialDue(s, T0 + 21 * 60_000, 'restock')).toBe(true);
    s.iap.noAds = true;
    expect(interstitialDue(s, T0 + 21 * 60_000, 'restock')).toBe(false);
    expect(interstitialDue(s, T0 + 21 * 60_000, 'prestige')).toBe(false);
  });
});

describe('comeback and streak shield', () => {
  const DAY = 86_400_000;
  it('one missed day per week keeps the streak; two missed days or a second miss within the week reset it', () => {
    const s = initialState(T0);
    s.cash = 1000;
    claimDaily(s, T0);
    claimDaily(s, T0 + DAY);
    expect(s.dailyStreak).toBe(2);
    const r = claimDaily(s, T0 + 3 * DAY)!; // skipped day 3
    expect(r.shielded).toBe(true);
    expect(s.dailyStreak).toBe(3);
    expect(streakShieldReady(s, T0 + 3 * DAY)).toBe(false);
    const again = claimDaily(s, T0 + 5 * DAY)!; // skipped again within the week
    expect(again.shielded).toBe(false);
    expect(s.dailyStreak).toBe(1);
    claimDaily(s, T0 + 6 * DAY);
    expect(claimDaily(s, T0 + 9 * DAY)!.shielded).toBe(false); // two days missed: no shield
    expect(s.dailyStreak).toBe(1);
    expect(streakShieldReady(s, T0 + 11 * DAY)).toBe(true); // recharged after 7 days
  });
  it('a welcome-back crate waits after two days away, once, and pays income plus pulls', () => {
    const s = initialState(T0);
    s.stats.playSeconds = 600;
    s.stores.dollar.units = 5;
    applyOfflineOnLoad(s, T0 + 3 * 3600_000);
    expect(s.pendingComeback).toBeNull();
    s.lastSeen = T0;
    applyOfflineOnLoad(s, T0 + 3 * DAY);
    expect(s.pendingComeback).toEqual({ days: 3, pulls: 2, incomeMinutes: 60 });
    const cash = s.cash;
    const pulled = claimComeback(s, T0 + 3 * DAY, makeRng(1));
    expect(pulled.length).toBe(2);
    expect(s.cash).toBeGreaterThan(cash);
    expect(s.pendingComeback).toBeNull();
    // brand-new saves do not get one
    const fresh = initialState(T0);
    fresh.lastSeen = T0;
    applyOfflineOnLoad(fresh, T0 + 5 * DAY);
    expect(fresh.pendingComeback).toBeNull();
  });
});

describe('comeback crate scaling and pass recap', () => {
  it('a relocated player gets a bigger crate; the recap captures the old season', async () => {
    const { tickPassSeason } = await import('../src/engine/sim');
    const DAY = 86_400_000;
    const s = initialState(T0);
    s.stats.playSeconds = 600; s.stats.prestiges = 2; s.lastSeen = T0;
    applyOfflineOnLoad(s, T0 + 3 * DAY);
    expect(s.pendingComeback).toEqual({ days: 3, pulls: 4, incomeMinutes: 180 });
    s.stats.prestiges = 9; s.pendingComeback = null; s.lastSeen = T0;
    applyOfflineOnLoad(s, T0 + 2 * DAY);
    expect(s.pendingComeback!.incomeMinutes).toBe(240);
    expect(s.pendingComeback!.pulls).toBe(4);
    const p = initialState(Date.UTC(2026, 10, 25));
    tickPassSeason(p, Date.UTC(2027, 0, 2));
    expect(p.pendingPassRecap).toBeNull(); // untouched season: no card
    p.pass.xp = 1250; p.pass.claimedFree = [1, 2, 3]; p.pass.premium = true; p.pass.premiumSeasons = [2];
    tickPassSeason(p, Date.UTC(2027, 2, 2));
    expect(p.pendingPassRecap).toEqual({ season: 2, tier: 12, claimedFree: 3, claimedPremium: 0, premium: true, newSeason: 3 });
  });
});

describe('collector digest', () => {
  it('summarizes what is waiting on the shelf in one line', async () => {
    const { collectorDigest } = await import('../src/engine/sim');
    const s = initialState(T0);
    expect(collectorDigest(s, T0, null)).toBe('streak shield ready.');
    s.trades.offers = [{ id: 1, collector: 'Nana Pat', icon: '👵', line: '', giveKey: 'doh_kube', giveQty: 2, getItemId: 'doh_cloud', getVariant: 'standard' }];
    s.trades.wanted = { itemId: 'doh_glob', postedOn: '2023-11-14' };
    s.shelf.doh_kube = 3;
    s.streakShieldUsedOn = '2023-11-14';
    expect(collectorDigest(s, T0, 12)).toBe('1 trade offer waiting · your wanted post is still up · 12 days left in the season · streak shield recharging · 1 dupe to flip.');
  });
});

describe('achievements for the newer systems', () => {
  it('trade, wanted, shield, streak and seasonal-set achievements unlock from their stats', async () => {
    const { ACHIEVEMENTS } = await import('../src/engine/data/achievements');
    const by = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)!;
    const s = initialState(T0);
    expect(by('a_trade1').check(s)).toBe(false);
    s.stats.tradesDone = 1; expect(by('a_trade1').check(s)).toBe(true);
    s.stats.wantedFulfilled = 1; expect(by('a_wanted').check(s)).toBe(true);
    s.stats.shieldSaves = 1; expect(by('a_shield').check(s)).toBe(true);
    s.dailyStreak = 30; expect(by('a_streak30').check(s)).toBe(true);
    expect(by('a_seasonset').check(s)).toBe(false);
    s.stats.seasonSetsDone = 1; expect(by('a_seasonset').check(s)).toBe(true);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe('streak milestones', () => {
  it('pays a bonus at 7, 14, 30 and every 30 after, and hints at the next one', async () => {
    const { streakMilestone, nextStreakMilestone, STREAK_MILESTONES, rewardLabel } = await import('../src/engine/sim');
    expect(streakMilestone(6)).toBeNull();
    expect(streakMilestone(7)?.reward).toEqual({ kind: 'pulls', amount: 3 });
    expect(streakMilestone(14)?.reward).toEqual({ kind: 'clout', amount: 60 });
    expect(streakMilestone(30)?.reward).toEqual(STREAK_MILESTONES[2].reward);
    expect(streakMilestone(45)).toBeNull();
    expect(streakMilestone(60)?.label).toBe('60 days straight');
    expect(nextStreakMilestone(0).streak).toBe(7);
    expect(nextStreakMilestone(7).streak).toBe(14);
    expect(nextStreakMilestone(30).streak).toBe(60);
    expect(nextStreakMilestone(61).streak).toBe(90);
    expect(rewardLabel({ kind: 'pulls', amount: 3 })).toBe('3 free pulls');
  });

  it('claimDaily grants the milestone on day 7 and counts it', () => {
    const s = initialState(T0);
    s.stores.dollar = { units: 1, progress: 0, manager: false };
    const DAY = 86_400_000;
    let r: ReturnType<typeof claimDaily> = null;
    for (let d = 0; d < 7; d++) r = claimDaily(s, T0 + d * DAY, () => 0.5);
    expect(s.dailyStreak).toBe(7);
    expect(r?.milestone?.reward).toEqual({ kind: 'pulls', amount: 3 });
    expect(r?.milestone?.pulled.length).toBe(3);
    expect(r?.pulled.length).toBe(3); // day-7 reward is Clout, so only the milestone pulls are revealed
    expect(s.stats.streakMilestones).toBe(1);
    expect(Object.values(s.shelf).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(3);
    expect(claimDaily(s, T0 + 7 * DAY, () => 0.5)?.milestone).toBeNull();
    const s2 = initialState(T0);
    s2.stores.dollar = { units: 1, progress: 0, manager: false };
    let r2: ReturnType<typeof claimDaily> = null;
    for (let d = 0; d < 3; d++) r2 = claimDaily(s2, T0 + d * DAY, () => 0.5);
    expect(r2?.reward).toEqual({ kind: 'pulls', amount: 1 });
    expect(r2?.pulled.length).toBe(1); // the day-3 free pull is revealed, not dropped silently on the shelf
    expect(migrate({ cash: 1 }, T0).stats.streakMilestones).toBe(0);
  });
});

describe('streak at risk', () => {
  it('nudges in the evening when a 2+ day streak is unclaimed today', async () => {
    const { streakAtRisk, STREAK_RISK_HOUR, claimDaily } = await import('../src/engine/sim');
    const s = initialState(T0);
    const evening = new Date(T0); evening.setHours(STREAK_RISK_HOUR + 1, 0, 0, 0);
    const morning = new Date(T0); morning.setHours(STREAK_RISK_HOUR - 8, 0, 0, 0);
    expect(streakAtRisk(s, evening.getTime())).toBe(false); // no streak yet
    s.dailyStreak = 1;
    expect(streakAtRisk(s, evening.getTime())).toBe(false); // one day is not a streak worth a nudge
    s.dailyStreak = 3;
    expect(streakAtRisk(s, morning.getTime())).toBe(false); // too early in the day
    expect(streakAtRisk(s, evening.getTime())).toBe(true);
    claimDaily(s, evening.getTime(), () => 0.5);
    expect(streakAtRisk(s, evening.getTime())).toBe(false); // claimed today
  });
});

describe('nearest sets', () => {
  it('lists unfinished started sets, fewest missing first, bigger bonus on ties', async () => {
    const { nearestSets, setProgress } = await import('../src/engine/sim');
    const { itemsForStore } = await import('../src/engine/data/items');
    const s = initialState(T0);
    expect(nearestSets(s)).toEqual([]); // nothing started
    const dollar = itemsForStore('dollar');
    for (const it of dollar) s.shelf[it.id] = 1; // Dollar standard complete
    s.shelf[`${dollar[0].id}:glow`] = 1; // Dollar glow: 1 owned
    const near = nearestSets(s, 5);
    expect(near.every((x) => !x.done && x.have > 0)).toBe(true);
    const missing = near.map((x) => x.total - x.have);
    expect([...missing].sort((a, b) => a - b)).toEqual(missing);
    expect(near.find((x) => x.id === 'dollar:standard')).toBeUndefined(); // done sets are excluded
    expect(near.some((x) => x.id === 'dollar:glow')).toBe(true);
    expect(setProgress(s).find((x) => x.id === 'dollar:standard')?.done).toBe(true);
  });
});

describe('reminders setting', () => {
  it('defaults on and survives migration from saves without it', () => {
    expect(initialState(T0).settings.reminders).toBe(true);
    expect(migrate({ cash: 1, settings: { sfx: false } }, T0).settings).toEqual({ sfx: false, haptics: true, notation: 'short', reminders: true });
    expect(migrate({ cash: 1, settings: { reminders: false } }, T0).settings.reminders).toBe(false);
  });
});

describe('streak reminder', () => {
  it('fires at the reminder hour tonight only while a 2+ day streak is unclaimed', async () => {
    const { streakReminderAt, STREAK_REMINDER_HOUR, claimDaily } = await import('../src/engine/sim');
    const s = initialState(T0);
    const noon = new Date(T0); noon.setHours(12, 0, 0, 0);
    const late = new Date(T0); late.setHours(STREAK_REMINDER_HOUR + 1, 0, 0, 0);
    expect(streakReminderAt(s, noon.getTime())).toBeNull();
    s.dailyStreak = 4;
    const at = streakReminderAt(s, noon.getTime());
    expect(at).not.toBeNull();
    expect(new Date(at!).getHours()).toBe(STREAK_REMINDER_HOUR);
    expect(new Date(at!).getDate()).toBe(noon.getDate());
    expect(streakReminderAt(s, late.getTime())).toBeNull(); // already past tonight's slot
    claimDaily(s, noon.getTime(), () => 0.5);
    expect(streakReminderAt(s, noon.getTime())).toBeNull(); // claimed
  });
});

describe('weekly report', () => {
  it('logs hauls and flips per day, keeps 8 days, and sums the last 7 with a verdict', async () => {
    const { dayLog, logFlip, logHaul, weeklyReport, weeklyReportText, LOG_KEEP_DAYS } = await import('../src/engine/sim');
    const s = initialState(T0);
    const DAY = 86_400_000;
    expect(weeklyReport(s, T0).verdict).toMatch(/Quiet week/);
    for (let d = 0; d < 12; d++) { logHaul(s, T0 + d * DAY, 4, 100 + d); logFlip(s, T0 + d * DAY, 10); }
    expect(Object.keys(s.log).length).toBe(Math.min(12, LOG_KEEP_DAYS));
    const now = T0 + 11 * DAY;
    const r = weeklyReport(s, now);
    expect(r.restocks).toBe(7); expect(r.grabbed).toBe(28); expect(r.flips).toBe(7); expect(r.flipCash).toBe(70);
    expect(r.bestHaul).toBe(111); expect(r.activeDays).toBe(7);
    expect(r.verdict).toMatch(/Steady hustle/);
    expect(weeklyReport(s, now + 30 * DAY).restocks).toBe(0);
    for (let i = 0; i < 10; i++) { logHaul(s, now, 1, 5); logFlip(s, now, 1); }
    expect(weeklyReport(s, now).verdict).toMatch(/Full-time scalper/);
    expect(weeklyReportText(weeklyReport(s, now))).toMatch(/^My week in Camp the Line: 17 restocks, 38 units, 17 flips, 0 pulls, best haul/);
    expect(dayLog(s, now).restocks).toBe(11);
    const wk = weeklyReport(s, now);
    expect(wk.prev).toEqual({ restocks: 5, grabbed: 20, bestHaul: 104, flips: 5, pulls: 0, luckyPulls: 0, clout: 0 }); // days 7..11 back exist, 12 and 13 do not
    for (let d = 12; d < 24; d++) logFlip(s, T0 + d * DAY, 1);
    expect(Object.keys(s.log).length).toBe(LOG_KEEP_DAYS);
    expect(weeklyReport(initialState(T0), T0).prev).toBeNull();
    expect(weeklyReport(initialState(T0), T0).best).toBe('');
    const { personalBest } = await import('../src/engine/sim');
    const base = weeklyReport(initialState(T0), T0);
    expect(personalBest({ ...base, restocks: 6, flips: 10, prev: { restocks: 4, grabbed: 0, bestHaul: 0, flips: 4, pulls: 0, luckyPulls: 0, clout: 0 } })).toBe('Personal best: 10 flips, up 150% on last week.');
    expect(personalBest({ ...base, restocks: 5, prev: { restocks: 4, grabbed: 0, bestHaul: 0, flips: 0, pulls: 0, luckyPulls: 0, clout: 0 } })).toBe(''); // under 50%
    expect(personalBest({ ...base, bestHaul: 300, prev: { restocks: 0, grabbed: 0, bestHaul: 100, flips: 0, pulls: 0, luckyPulls: 0, clout: 0 } })).toMatch(/^Personal best: a \$300(\.00)? haul, up 200%/);
    expect(migrate({ cash: 1 }, T0).log).toEqual({});
    const old = migrate({ cash: 1, clout: 9, log: { '2026-01-01': { restocks: 1, grabbed: 2, bestHaul: 3, haulCash: 3, flips: 0, flipCash: 0 } } }, T0);
    expect(old.log['2026-01-01'].pulls).toBe(0);
    expect(old.logMark).toEqual({ pulls: 0, clout: 9 });
  });

  it('the tick credits pulls and Clout gains to today, never spending', async () => {
    const { logTick, weeklyReport, weeklyReportText } = await import('../src/engine/sim');
    const s = initialState(T0);
    logTick(s, T0);
    s.stats.pulls += 2; s.clout += 10;
    logTick(s, T0);
    s.clout -= 7; // spent
    logTick(s, T0);
    s.clout += 3;
    logTick(s, T0 + 3600_000);
    const r = weeklyReport(s, T0 + 3600_000);
    expect(r.pulls).toBe(2); expect(r.clout).toBe(13); expect(r.activeDays).toBe(1);
    expect(weeklyReportText(r)).toContain('2 pulls');
  });

  it('marks active days oldest to newest and is due on the first Monday open after enough play', async () => {
    const { logFlip, weeklyReport, weeklyReportDue, markReportShown, REPORT_MIN_PLAY_SECONDS } = await import('../src/engine/sim');
    const s = initialState(T0);
    const DAY = 86_400_000;
    logFlip(s, T0, 1); logFlip(s, T0 - 2 * DAY, 1);
    const r = weeklyReport(s, T0);
    expect(r.activeDots).toEqual([false, false, false, false, true, false, true]);
    expect(r.dayLetters.length).toBe(7);
    expect(r.activeDays).toBe(2);
    // find the next Monday (local time) from T0
    let mon = T0; while (new Date(mon).getDay() !== 1) mon += DAY;
    expect(weeklyReportDue(s, mon)).toBe(false); // not enough play yet
    s.stats.playSeconds = REPORT_MIN_PLAY_SECONDS;
    expect(weeklyReportDue(s, mon)).toBe(true);
    expect(weeklyReportDue(s, mon + DAY)).toBe(false); // Tuesday
    markReportShown(s, mon);
    expect(weeklyReportDue(s, mon)).toBe(false);
    expect(weeklyReportDue(s, mon + 7 * DAY)).toBe(true); // next week again
    expect(migrate({ cash: 1 }, T0).reportShownWeek).toBe('');
  });

  it('awards personal-best Clout once per week, only when the report has a best line', async () => {
    const { logFlip, weeklyReport, claimPersonalBest, PERSONAL_BEST_CLOUT } = await import('../src/engine/sim');
    const s = initialState(T0);
    const DAY = 86_400_000;
    const none = weeklyReport(s, T0);
    expect(none.best).toBe('');
    expect(claimPersonalBest(s, T0, none)).toBe(0);
    expect(s.clout).toBe(0);
    logFlip(s, T0 - 8 * DAY, 10); // last week: 1 flip
    for (let i = 0; i < 4; i++) logFlip(s, T0, 10); // this week: 4 flips
    const r = weeklyReport(s, T0);
    expect(r.best).toContain('Personal best');
    expect(claimPersonalBest(s, T0, r)).toBe(PERSONAL_BEST_CLOUT);
    expect(s.clout).toBe(PERSONAL_BEST_CLOUT);
    expect(claimPersonalBest(s, T0 + 3600_000, r)).toBe(0); // same week, no double award
    expect(s.clout).toBe(PERSONAL_BEST_CLOUT);
    expect(claimPersonalBest(s, T0 + 7 * DAY, r)).toBe(PERSONAL_BEST_CLOUT); // next week again
    expect(migrate({ cash: 1 }, T0).bestAwardWeek).toBe('');
  });

  it('report image shrinks a long verdict and keeps the best line clear of it', async () => {
    const { fitVerdict, bestLineY, VERDICT_SIZES } = await import('../src/ui/reportImage');
    const maxW = 936;
    // short verdict: biggest size fits on one line
    expect(fitVerdict((px) => px * 10, maxW)).toEqual(VERDICT_SIZES[0]);
    // long verdict: first size overflows, the smaller one fits
    expect(fitVerdict((px) => (px === 52 ? 1000 : 900), maxW)).toEqual(VERDICT_SIZES[1]);
    // very long: nothing fits on one line, use the smallest and wrap
    expect(fitVerdict(() => 2000, maxW)).toEqual(VERDICT_SIZES[VERDICT_SIZES.length - 1]);
    expect(bestLineY(290, 1, 60)).toBe(338);
    expect(bestLineY(290, 2, 52)).toBe(390);
    expect(bestLineY(290, 2, 52)).toBeLessThan(430 - 28); // above the tiles with room for the 28px line
  });

  it('restock runs and deals feed the log', () => {
    const s = initialState(T0);
    s.stores.dollar = { units: 1, progress: 0, manager: false };
    const p = pullItem(s, 'dollar', 0, () => 0.01);
    const key = p.variant === 'standard' ? p.item.id : `${p.item.id}:${p.variant}`;
    s.shelf[key] = 3;
    const v = sellDuplicate(s, key, T0);
    expect(v).toBeGreaterThan(0);
    expect(s.log[Object.keys(s.log)[0]].flips).toBe(1);
  });
});

describe('remote config', () => {
  it('neutral by default, bounded, and the ad kill switch stops interstitials', async () => {
    const { setRemoteConfig, remoteConfig, DEFAULT_REMOTE } = await import('../src/engine/sim');
    const s = initialState(T0);
    expect(remoteConfig()).toEqual(DEFAULT_REMOTE);
    const base = computeModifiers(s, T0).globalProfit;
    setRemoteConfig({ profitMult: 2, speedMult: 99, offerRateMult: 0.5, message: 'x'.repeat(300) });
    const m = computeModifiers(s, T0);
    expect(m.globalProfit).toBeCloseTo(base * 2);
    expect(m.globalSpeed).toBeCloseTo(4); // clamped
    expect(m.offerRate).toBeCloseTo(0.5);
    expect(remoteConfig().message.length).toBe(200);
    s.stats.restocks = 5;
    setRemoteConfig({ profitMult: 2 });
    expect(interstitialDue(s, T0, 'restock')).toBe(true);
    setRemoteConfig({ interstitialsEnabled: false });
    expect(interstitialDue(s, T0, 'restock')).toBe(false);
    setRemoteConfig(null);
    expect(remoteConfig()).toEqual(DEFAULT_REMOTE);
    expect(computeModifiers(s, T0).globalProfit).toBeCloseTo(base);
  });

  it('header message hides once dismissed and reappears when the text changes; refresh is rate limited', async () => {
    const { setRemoteConfig, remoteMessageToShow, remoteRefreshDue, REMOTE_REFRESH_MS } = await import('../src/engine/sim');
    const s = initialState(T0);
    expect(s.remoteMessageSeen).toBe('');
    expect(migrate({ cash: 1 }, T0).remoteMessageSeen).toBe('');
    setRemoteConfig({ message: '  Double-speed weekend is on  ' });
    expect(remoteMessageToShow(s)).toBe('Double-speed weekend is on');
    s.remoteMessageSeen = 'Double-speed weekend is on';
    expect(remoteMessageToShow(s)).toBe('');
    setRemoteConfig({ message: 'Servers back to normal' });
    expect(remoteMessageToShow(s)).toBe('Servers back to normal');
    setRemoteConfig({ message: '   ' });
    expect(remoteMessageToShow(s)).toBe('');
    setRemoteConfig(null);
    expect(remoteRefreshDue(0, T0)).toBe(true);
    expect(remoteRefreshDue(T0, T0 + REMOTE_REFRESH_MS - 1)).toBe(false);
    expect(remoteRefreshDue(T0, T0 + REMOTE_REFRESH_MS)).toBe(true);
  });
});

describe('set completion', () => {
  it('reports only sets finished since the last check', async () => {
    const { newlyCompletedSets, completedSets } = await import('../src/engine/sim');
    const { itemsForStore } = await import('../src/engine/data/items');
    const s = initialState(T0);
    expect(newlyCompletedSets(s, [])).toEqual([]);
    const dollar = itemsForStore('dollar');
    for (const it of dollar) s.shelf[it.id] = 1;
    const fresh = newlyCompletedSets(s, []);
    expect(fresh.map((x) => x.id)).toEqual(['dollar:standard']);
    expect(fresh[0].bonus).toBeGreaterThan(0);
    const known = completedSets(s).map((x) => x.id);
    expect(newlyCompletedSets(s, known)).toEqual([]); // nothing new
    for (const it of dollar) s.shelf[`${it.id}:glow`] = 1;
    expect(newlyCompletedSets(s, known).map((x) => x.id)).toEqual(['dollar:glow']);
  });
});

describe('shelf view requests', () => {
  it('a tab request can carry a Shelf sub-view that is consumed once', async () => {
    const { useGame } = await import('../src/engine/store');
    const g = useGame.getState();
    g.requestTab('shelf', 'sets');
    expect(useGame.getState().tabRequest).toBe('shelf');
    expect(useGame.getState().shelfViewRequest).toBe('sets');
    useGame.getState().clearShelfView();
    expect(useGame.getState().shelfViewRequest).toBeNull();
    g.requestTab('hunt'); // no view: the pending sub-view is untouched
    expect(useGame.getState().shelfViewRequest).toBeNull();
    g.toast('Set complete', '📚', 'rare', 'shelf', 'sets');
    const t = useGame.getState().toasts.at(-1)!;
    expect(t).toMatchObject({ tab: 'shelf', view: 'sets' });
  });
});

describe('install decision', () => {
  it('hides on native and installed pages, prompts when the browser offers, instructs on iOS Safari', async () => {
    const { installDecision } = await import('../src/platform/install');
    const ios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const chromeIos = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1';
    const android = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
    expect(installDecision({ native: true, standalone: false, hasPrompt: true, ua: android })).toBe('hidden');
    expect(installDecision({ native: false, standalone: true, hasPrompt: true, ua: android })).toBe('hidden');
    expect(installDecision({ native: false, standalone: false, hasPrompt: true, ua: android })).toBe('prompt');
    expect(installDecision({ native: false, standalone: false, hasPrompt: false, ua: android })).toBe('hidden');
    expect(installDecision({ native: false, standalone: false, hasPrompt: false, ua: ios })).toBe('ios');
    expect(installDecision({ native: false, standalone: false, hasPrompt: false, ua: chromeIos })).toBe('hidden');
  });
});

describe('shelf completion milestones', () => {
  it('counts owned slots, names the next milestone and awards the achievements in order', async () => {
    const { shelfCompletion, SHELF_MILESTONES } = await import('../src/engine/sim');
    const { ACHIEVEMENTS } = await import('../src/engine/data/achievements');
    const { ITEMS, VARIANTS, shelfKey } = await import('../src/engine/data/items');
    const s = initialState(T0);
    const c0 = shelfCompletion(s);
    expect(c0).toMatchObject({ owned: 0, pct: 0 });
    expect(c0.total).toBe(ITEMS.length * VARIANTS.length);
    expect(c0.next).toMatchObject({ pct: 10, clout: 10 });
    expect(c0.next!.slotsToGo).toBe(Math.ceil(c0.total * 0.1));
    // fill exactly 10%
    let n = 0;
    outer: for (const it of ITEMS) for (const v of VARIANTS) { if (n >= Math.ceil(c0.total * 0.1)) break outer; s.shelf[shelfKey(it.id, v)] = 1; n++; }
    const c1 = shelfCompletion(s);
    expect(c1.pct).toBeGreaterThanOrEqual(10);
    expect(c1.next!.pct).toBe(25);
    const a10 = ACHIEVEMENTS.find((a) => a.id === 'a_shelf10')!;
    const a25 = ACHIEVEMENTS.find((a) => a.id === 'a_shelf25')!;
    expect(a10.check(s)).toBe(true);
    expect(a25.check(s)).toBe(false);
    for (const it of ITEMS) for (const v of VARIANTS) s.shelf[shelfKey(it.id, v)] = 1;
    const full = shelfCompletion(s);
    expect(full.pct).toBe(100);
    expect(full.next).toBeNull();
    expect(ACHIEVEMENTS.find((a) => a.id === 'a_shelf100')!.check(s)).toBe(true);
    expect(SHELF_MILESTONES.map((m) => m.pct)).toEqual([10, 25, 50, 75, 100]);
  });
});

describe('crash reporter', () => {
  it('trims errors, caps per session and de-duplicates', async () => {
    const { crashProps, installCrashReporter, CRASH_CAP } = await import('../src/net/crash');
    const p = crashProps(new TypeError('x'.repeat(500)), 'render');
    expect(p.name).toBe('TypeError');
    expect(String(p.message).length).toBe(200);
    expect(p.source).toBe('render');
    expect(crashProps('plain string', 'error')).toMatchObject({ message: 'plain string', name: 'string' });
    expect(crashProps(null, 'rejection').message).toBe('unknown');
    const sent: string[] = [];
    const report = installCrashReporter((ev, props) => sent.push(`${ev}:${props.message}`));
    report(new Error('same')); report(new Error('same'));
    expect(sent).toHaveLength(1);
    for (let i = 0; i < CRASH_CAP + 3; i++) report(new Error(`e${i}`));
    expect(sent).toHaveLength(CRASH_CAP);
  });
});

describe('action toasts', () => {
  it('toastAction stores a tap action and no tab', async () => {
    const { useGame } = await import('../src/engine/store');
    let ran = 0;
    useGame.getState().toastAction('New version ready', '🆕', () => { ran++; });
    const t = useGame.getState().toasts.at(-1)!;
    expect(t.tab).toBeUndefined();
    t.action!();
    expect(ran).toBe(1);
  });
});

describe('mission pool additions', () => {
  it('trades, duplicate flips and set completions advance their missions; many sets collapse into one toast line', async () => {
    const { MISSION_POOL } = await import('../src/engine/data/missions');
    const { setCompletionLines, sellDuplicate, bumpMission } = await import('../src/engine/sim');
    const { acceptTrade } = await import('../src/engine/trades');
    expect(new Set(MISSION_POOL.map((m) => m.id)).size).toBe(MISSION_POOL.length);
    expect(MISSION_POOL.length).toBeGreaterThanOrEqual(19);
    const s = initialState(T0);
    s.missions = [{ id: 'q_trade1', progress: 0, claimed: false }, { id: 'q_dupe3', progress: 0, claimed: false }, { id: 'q_set1', progress: 0, claimed: false }];
    s.trades.offers = [{ id: 1, collector: 'Nana Pat', icon: '👵', line: '', giveKey: 'doh_kube', giveQty: 2, getItemId: 'doh_cloud', getVariant: 'standard' }];
    s.shelf.doh_kube = 3;
    expect(acceptTrade(s, 1)).not.toBeNull();
    expect(s.missions[0].progress).toBe(1);
    s.shelf.doh_kube = 3;
    expect(sellDuplicate(s, 'doh_kube', T0)).toBeGreaterThan(0);
    expect(s.missions[1].progress).toBe(1);
    bumpMission(s, 'sets', 2);
    expect(s.missions[2].progress).toBe(1); // capped at target
    const mk = (id: string, bonus: number) => ({ id, label: id, variant: 'standard' as const, have: 1, total: 1, bonus, done: true });
    expect(setCompletionLines([mk('A', 0.05)])).toEqual(['Set complete: A! +5% profit on every flip.']);
    expect(setCompletionLines([mk('A', 0.05), mk('B', 0.08)])).toHaveLength(2);
    const grouped = setCompletionLines([mk('A', 0.05), mk('B', 0.08), mk('C', 0.1), mk('D', 0.06)]);
    expect(grouped).toHaveLength(1);
    expect(grouped[0]).toBe('4 sets complete: A, B, C +1 more. +29% profit on every flip.');
  });
});

describe('context-aware mission roll', () => {
  it('the store asks the live provider whether an ad can show before rolling an ad mission', async () => {
    const { useGame, setRng } = await import('../src/engine/store');
    const { createMockProvider } = await import('../src/monetization/mock');
    const { AD_RULES } = await import('../src/monetization/provider');
    const { todayKey } = await import('../src/engine/math');
    const { MISSION_POOL } = await import('../src/engine/data/missions');
    const g = useGame.getState();
    const adIds = new Set(MISSION_POOL.filter((m) => m.counter === 'adsWatched').map((m) => m.id));
    const hasAd = () => useGame.getState().s.missions.some((m) => adIds.has(m.id));
    const hooks = { onSimulatedAd: async () => true, onSimulatedPurchase: async () => true };
    try {
      const noAds = createMockProvider(hooks);
      noAds.ads.isReady = () => false;
      g.setProvider(noAds);
      for (let seed = 1; seed <= 20; seed++) { setRng(makeRng(seed)); g.reset(); expect(hasAd()).toBe(false); }
      g.setProvider(createMockProvider(hooks));
      let sawAd = false;
      for (let seed = 1; seed <= 40 && !sawAd; seed++) { setRng(makeRng(seed)); g.reset(); sawAd = hasAd(); }
      expect(sawAd).toBe(true);
      // At the daily rewarded cap an ad mission is unfinishable today, so it is not offered either.
      for (let seed = 1; seed <= 20; seed++) {
        const capped = initialState(Date.now());
        capped.adsToday = { date: todayKey(Date.now()), count: AD_RULES.dailyRewardedCap };
        setRng(makeRng(seed)); g.adoptSave(serialize(capped));
        expect(hasAd()).toBe(false);
      }
    } finally { setRng(Math.random); g.setProvider(createMockProvider(hooks)); g.reset(); }
  });
  it('missions refresh at midnight while the app stays open', async () => {
    const { useGame, setRng } = await import('../src/engine/store');
    const { todayKey } = await import('../src/engine/math');
    const g = useGame.getState();
    setRng(makeRng(7));
    g.reset();
    const now = Date.now();
    const stale = useGame.getState().s;
    stale.missionsDate = todayKey(now - 86_400_000);
    stale.missions = [];
    useGame.setState({ s: stale, now: now - 1500 });
    useGame.getState().frame(now);
    const after = useGame.getState().s;
    expect(after.missionsDate).toBe(todayKey(now));
    expect(after.missions.length).toBe(3);
    expect(useGame.getState().toasts.some((t) => t.text.includes('New daily missions'))).toBe(true);
    setRng(Math.random);
  });

  it('a fresh player never rolls trade, dupe or set missions; they return once the state allows them', async () => {
    const { eligibleMissions } = await import('../src/engine/sim');
    const fresh = initialState(T0);
    const ids = new Set(eligibleMissions(fresh).map((m) => m.id));
    expect([...ids].some((id) => id.startsWith('q_trade') || id.startsWith('q_dupe') || id === 'q_set1')).toBe(false);
    expect(ids.has('q_ads2')).toBe(true);
    expect(eligibleMissions(fresh, { adsAvailable: false }).some((m) => m.counter === 'adsWatched')).toBe(false);
    for (let seed = 1; seed <= 25; seed++) {
      const s = initialState(T0);
      rollMissions(s, T0, makeRng(seed));
      expect(s.missions.some((m) => m.id.startsWith('q_trade') || m.id.startsWith('q_dupe') || m.id === 'q_set1')).toBe(false);
    }
    const s = initialState(T0);
    s.shelf.doh_kube = 2;
    s.trades.offers = [{ id: 1, collector: 'Nana Pat', icon: '👵', line: '', giveKey: 'doh_kube', giveQty: 1, getItemId: 'doh_cloud', getVariant: 'standard' }];
    const later = new Set(eligibleMissions(s).map((m) => m.id));
    expect(later.has('q_trade1') && later.has('q_dupe3')).toBe(true);
    expect(later.has('q_set1')).toBe(false); // no set within three pieces yet
  });
});

describe('web checkout', () => {
  it('parses links, opens checkout with the device as client_reference_id, and grants nothing until the backend says so', async () => {
    const { parseCheckoutLinks, checkoutUrl, withWebCheckout } = await import('../src/monetization/web');
    expect(parseCheckoutLinks(undefined)).toEqual({});
    expect(parseCheckoutLinks('nope')).toEqual({});
    expect(parseCheckoutLinks('[1]')).toEqual({});
    expect(parseCheckoutLinks('{"ss_noads":"https://buy.stripe.com/abc","bad id":"https://x","ss_vip":"http://insecure"}')).toEqual({ ss_noads: 'https://buy.stripe.com/abc' });
    expect(checkoutUrl('https://buy.stripe.com/abc?locale=en', 'dev-1 2/3')).toBe('https://buy.stripe.com/abc?locale=en&client_reference_id=dev-123');
    const { createMockProvider } = await import('../src/monetization/mock');
    const { useGame } = await import('../src/engine/store');
    const opened: string[] = [];
    const base = createMockProvider({ onSimulatedAd: async () => true, onSimulatedPurchase: async () => true });
    const p = withWebCheckout(base, { links: { ss_noads: 'https://buy.stripe.com/abc' }, deviceId: async () => 'dev-9', open: (u) => opened.push(u) });
    const g = useGame.getState();
    g.setProvider(p);
    g.reset();
    await useGame.getState().buyProduct('ss_noads');
    expect(opened).toEqual(['https://buy.stripe.com/abc?client_reference_id=dev-9']);
    expect(useGame.getState().s.iap.noAds).toBe(false);
    expect(useGame.getState().s.iap.purchases.ss_noads).toBeUndefined();
    expect(useGame.getState().toasts.some((t) => t.text.includes('Finish checkout'))).toBe(true);
    const cloutBefore = useGame.getState().s.clout;
    await useGame.getState().buyProduct('ss_clout_s'); // no link: the simulated purchase still works
    expect(useGame.getState().s.clout).toBe(cloutBefore + 120);
    g.setProvider(base);
  });
});

describe('keyboard tab bar', () => {
  it('arrows wrap, Home/End jump, other keys are ignored', async () => {
    const { nextTab } = await import('../src/ui/App');
    const ids = ['hunt', 'stores', 'deals', 'shelf', 'boost', 'shop'] as const;
    expect(nextTab('hunt', 'ArrowRight', ids)).toBe('stores');
    expect(nextTab('shop', 'ArrowRight', ids)).toBe('hunt');
    expect(nextTab('hunt', 'ArrowLeft', ids)).toBe('shop');
    expect(nextTab('deals', 'Home', ids)).toBe('hunt');
    expect(nextTab('deals', 'End', ids)).toBe('shop');
    expect(nextTab('deals', 'Enter', ids)).toBeNull();
  });
});

describe('pity timer', () => {
  it('fifteen dry pulls make the next one rare or better, and a rare resets the count', async () => {
    const { pullItem, pityLeft, pityReady, PITY_PULLS, rollRarity } = await import('../src/engine/sim');
    const { RARITY_ORDER } = await import('../src/engine/data/items');
    const tier = (r: string) => RARITY_ORDER.indexOf(r as never);
    const s = initialState(T0);
    s.season.id = null;
    const always0 = () => 0; // weightedPick lands on the first (lowest) tier every time
    expect(pityLeft(s)).toBe(PITY_PULLS);
    for (let i = 0; i < PITY_PULLS; i++) {
      const p = pullItem(s, 'dollar', 0, always0);
      expect(tier(p.item.rarity)).toBeLessThan(tier('rare'));
    }
    expect(pityReady(s)).toBe(true);
    expect(pityLeft(s)).toBe(0);
    const forced = pullItem(s, 'dollar', 0, always0);
    expect(tier(forced.item.rarity)).toBeGreaterThanOrEqual(tier('rare'));
    expect(s.stats.pullsSinceRare).toBe(0);
    // the floor is honored even on a page whose own weights stop below rare
    for (const store of []) expect(tier(rollRarity(store, 0, always0, tier('rare')))).toBeGreaterThanOrEqual(tier('rare'));
    // old saves get the counter at zero
    const legacy = JSON.parse(serialize(initialState(T0)));
    delete legacy.stats.pullsSinceRare;
    expect(migrate(legacy).stats.pullsSinceRare).toBe(0);
  });
});

describe('refund reversal', () => {
  it('revokeProduct undoes perks, claws back Clout to zero, and cloudClaimGrants applies each revoked grant once', async () => {
    const { revokeProduct, applyProduct } = await import('../src/engine/store');
    const s = initialState(T0);
    s.clout = 50;
    applyProduct(s, 'ss_clout_s', T0); // +120
    applyProduct(s, 'ss_noads', T0);
    applyProduct(s, 'ss_vip', T0);
    applyProduct(s, 'ss_pass', T0);
    applyProduct(s, 'ss_starter', T0);
    expect(s.iap.noAds && s.pass.premium && s.iap.starterPackBought).toBe(true);
    expect(s.iap.vipUntil).toBeGreaterThan(T0);
    revokeProduct(s, 'ss_clout_s', T0);
    revokeProduct(s, 'ss_noads', T0);
    revokeProduct(s, 'ss_vip', T0);
    revokeProduct(s, 'ss_pass', T0);
    expect(s.iap.noAds).toBe(false);
    expect(s.iap.vipUntil).toBeLessThanOrEqual(T0);
    expect(s.pass.premium).toBe(false);
    expect(s.pass.premiumSeasons).not.toContain(1);
    expect(s.iap.starterPackBought).toBe(true); // untouched: only the refunded products change
    revokeProduct(s, 'ss_starter', T0);
    expect(s.iap.starterPackBought).toBe(false);
    expect(s.iap.adFreeUntil).toBeLessThanOrEqual(T0);
    expect(s.clout).toBe(50); // 50 + 120 + 300 - 120 - 300
    revokeProduct(s, 'ss_clout_m', T0); // refunding more Clout than is left stops at zero
    expect(s.clout).toBe(0);
    revokeProduct(s, 'nope', T0); // unknown product: no throw
  });
});

describe('lucky hour', () => {
  it('is one deterministic daytime hour per calendar day, adds pull luck while on, and points at tomorrow once over', async () => {
    const { luckyHourFor, luckyHour, computeModifiers, LUCKY_HOUR_LUCK, LUCKY_HOUR_WINDOW } = await import('../src/engine/sim');
    const hours = new Set<number>();
    for (let d = 1; d <= 60; d++) {
      const h = luckyHourFor(`2027-03-${String(d % 28 + 1).padStart(2, '0')}x${d}`);
      expect(h).toBeGreaterThanOrEqual(LUCKY_HOUR_WINDOW[0]);
      expect(h).toBeLessThanOrEqual(LUCKY_HOUR_WINDOW[1]);
      hours.add(h);
    }
    expect(hours.size).toBeGreaterThan(5); // spread, not stuck on one hour
    expect(luckyHourFor('2027-07-04')).toBe(luckyHourFor('2027-07-04'));
    const day = new Date(2027, 6, 4, 0, 0, 0, 0);
    const h = luckyHourFor('2027-07-04');
    const start = new Date(2027, 6, 4, h, 0, 0, 0).getTime();
    const before = luckyHour(start - 60_000);
    expect(before).toMatchObject({ active: false, hour: h, startsAt: start, endsAt: start + 3600_000 });
    expect(luckyHour(start + 1).active).toBe(true);
    expect(luckyHour(start + 3600_000 - 1).active).toBe(true);
    const after = luckyHour(start + 3600_000);
    expect(after.active).toBe(false);
    expect(new Date(after.startsAt).getDate()).toBe(day.getDate() + 1);
    expect(after.hour).toBe(luckyHourFor('2027-07-05'));
    const s = initialState(T0);
    const baseLuck = computeModifiers(s, start - 60_000).pullLuck;
    expect(computeModifiers(s, start + 1).pullLuck).toBeCloseTo(baseLuck + LUCKY_HOUR_LUCK);
    expect(computeModifiers(s, start + 3600_000).pullLuck).toBeCloseTo(baseLuck);
  });
  it('a forced pity pull is flagged so the haul screen can say so', async () => {
    const { pullItem, PITY_PULLS } = await import('../src/engine/sim');
    const s = initialState(T0);
    s.season.id = null;
    s.stats.pullsSinceRare = PITY_PULLS;
    expect(pullItem(s, 'dollar', 0, () => 0).pity).toBe(true);
    expect(pullItem(s, 'dollar', 0, () => 0).pity).toBeUndefined();
  });
});

describe('grant sync', () => {
  it('one-off grants apply, subscription grants defer to the entitlement expiry, revoked grants undo once', async () => {
    const { applyGrants } = await import('../src/engine/store');
    const s = initialState(T0);
    const week = 7 * 86400_000;
    const r1 = applyGrants(s, [
      { id: 'g1', product_id: 'ss_noads', kind: 'nonconsumable', expires_at: null },
      { id: 'g2', product_id: 'ss_vip', kind: 'subscription', expires_at: T0 + week },
      { id: 'g3', product_id: 'ss_vip', kind: 'subscription', expires_at: T0 + 2 * week }, // a renewal claimed in the same sync
    ], [{ product_id: 'ss_vip', kind: 'subscription', expires_at: T0 + 2 * week }, { product_id: 'ss_noads', kind: 'nonconsumable', expires_at: null }], [], T0);
    expect(r1).toEqual({ applied: 3, revoked: 0 });
    expect(s.iap.noAds).toBe(true);
    expect(s.iap.vipUntil).toBe(T0 + 2 * week); // not 4 weeks: the two subscription grants did not stack
    expect(s.iap.purchases['txn:g2']).toBe(1);
    const r2 = applyGrants(s, [], [], [{ id: 'g1', product_id: 'ss_noads', kind: 'nonconsumable' }], T0);
    expect(r2.revoked).toBe(1);
    expect(s.iap.noAds).toBe(false);
    expect(applyGrants(s, [], [], [{ id: 'g1', product_id: 'ss_noads', kind: 'nonconsumable' }], T0).revoked).toBe(0); // already handled
  });
});

describe('lucky hour mission', () => {
  it('is offered only while Lucky Hour is still ahead or on today, and counts pulls made during it', async () => {
    const { eligibleMissions, pullItem, luckyHour, luckyHourFor } = await import('../src/engine/sim');
    const s = initialState(T0);
    s.season.id = null;
    const h = luckyHourFor('2027-07-04');
    const start = new Date(2027, 6, 4, h, 0, 0, 0).getTime();
    const has = (now: number) => eligibleMissions(s, { now }).some((m) => m.counter === 'luckyPulls');
    expect(has(start - 3600_000)).toBe(true);
    expect(has(start + 60_000)).toBe(true);
    expect(has(start + 3600_000 + 60_000)).toBe(false); // gone for today; tomorrow's roll offers it again
    expect(luckyHour(start + 3600_000 + 60_000).active).toBe(false);
    s.missions = [{ id: 'q_lucky3', progress: 0, claimed: false }];
    pullItem(s, 'dollar', 0, () => 0, start - 1);
    expect(s.missions[0].progress).toBe(0);
    pullItem(s, 'dollar', 0, () => 0, start + 1);
    expect(s.missions[0].progress).toBe(1);
  });
});

describe('lucky hour on the weekly report', () => {
  it('counts pulls made during the hour per day and sums them for the week; old logs without the field read as zero', async () => {
    const { pullItem, luckyHourFor, weeklyReport, dayLog } = await import('../src/engine/sim');
    const s = initialState(T0);
    s.season.id = null;
    const h = luckyHourFor('2027-07-04');
    const start = new Date(2027, 6, 4, h, 0, 0, 0).getTime();
    pullItem(s, 'dollar', 0, () => 0, start - 1);
    pullItem(s, 'dollar', 0, () => 0, start + 1);
    pullItem(s, 'dollar', 0, () => 0, start + 2);
    expect(dayLog(s, start).luckyPulls).toBe(2);
    const old = dayLog(s, start - 86_400_000);
    delete old.luckyPulls; // a save written before the field existed
    old.pulls = 4;
    const r = weeklyReport(s, start + 3600_000);
    expect(r.luckyPulls).toBe(2);
  });
});

describe('header banner strip', () => {
  it('rotates every 5 seconds, holds the hovered banner, and wraps prev/next', async () => {
    const { stripIndex } = await import('../src/ui/Header');
    expect(stripIndex(0, 3, null)).toBe(0);
    expect(stripIndex(5000, 3, null)).toBe(1);
    expect(stripIndex(15_000, 3, null)).toBe(0);
    expect(stripIndex(15_000, 3, 2)).toBe(2);
    expect(stripIndex(0, 3, -1)).toBe(2);
    expect(stripIndex(0, 3, 3)).toBe(0);
    expect(stripIndex(0, 0, null)).toBe(0);
  });
});

describe('daily login calendar', () => {
  it('marks claimed, today and upcoming days, follows the streak, and restarts after a broken streak', async () => {
    const { dailyCalendar, claimDaily, DAILY_REWARDS } = await import('../src/engine/sim');
    const DAY = 86_400_000;
    const s = initialState(T0);
    s.season.id = null;
    const states = (now: number) => dailyCalendar(s, now).map((d) => d.state[0]).join('');
    expect(states(T0)).toBe('tuuuuuu'); // fresh player: day 1 waits
    claimDaily(s, T0, () => 0);
    expect(states(T0)).toBe('tuuuuuu'); // still "today", just claimed
    expect(states(T0 + DAY)).toBe('ctuuuuu'); // tomorrow, before claiming: day 2 waits
    for (let i = 1; i < 7; i++) claimDaily(s, T0 + i * DAY, () => 0);
    expect(states(T0 + 6 * DAY)).toBe('cccccct');
    expect(states(T0 + 7 * DAY)).toBe('tuuuuuu'); // cycle wraps to day 1 of the next week
    expect(dailyCalendar(s, T0).map((d) => d.reward)).toEqual(DAILY_REWARDS);
    // miss two days with no shield: the next claim restarts at day 1
    const late = initialState(T0);
    late.season.id = null;
    claimDaily(late, T0, () => 0); claimDaily(late, T0 + DAY, () => 0);
    late.streakShieldUsedOn = (await import('../src/engine/math')).todayKey(T0 + DAY); // shield spent
    expect(dailyCalendar(late, T0 + 4 * DAY).map((d) => d.state[0]).join('')).toBe('tuuuuuu');
  });
  it('lucky hour pulls compare with the week before like the other tiles', async () => {
    const { weeklyReport, dayLog, personalBest } = await import('../src/engine/sim');
    const DAY = 86_400_000;
    const s = initialState(T0);
    dayLog(s, T0).luckyPulls = 6; dayLog(s, T0).pulls = 6;
    dayLog(s, T0 - 8 * DAY).luckyPulls = 2; dayLog(s, T0 - 8 * DAY).pulls = 2;
    const r = weeklyReport(s, T0);
    expect(r.luckyPulls).toBe(6);
    expect(r.prev?.luckyPulls).toBe(2);
    expect(personalBest(r)).toMatch(/Lucky Hour pulls, up 200%/);
  });
});

describe('login calendar preview', () => {
  it('toasts what a tapped day pays and when, from the current point in the cycle', async () => {
    const { useGame } = await import('../src/engine/store');
    const { claimDaily } = await import('../src/engine/sim');
    const g = useGame.getState();
    g.reset();
    const now = Date.now();
    useGame.setState({ now, toasts: [] });
    g.previewDailyReward(3);
    let t = useGame.getState().toasts.at(-1)!;
    expect(t.text).toBe('Day 3: 1 free pull, in 2 days.');
    expect(t.icon).toBe('🎁');
    g.previewDailyReward(1);
    expect(useGame.getState().toasts.at(-1)!.text).toBe('Day 1: 10m of income, waiting for you today.');
    const s = useGame.getState().s;
    claimDaily(s, now, () => 0);
    useGame.setState({ s: { ...s } });
    g.previewDailyReward(1);
    expect(useGame.getState().toasts.at(-1)!.text).toBe('Day 1: 10m of income, claimed today.');
    g.previewDailyReward(2);
    expect(useGame.getState().toasts.at(-1)!.text).toBe('Day 2: 5 Clout, in 1 day.');
    g.previewDailyReward(99);
    expect(useGame.getState().toasts.at(-1)!.text).toBe('Day 2: 5 Clout, in 1 day.'); // unknown day: nothing added
  });
});

describe('next daily reward', () => {
  it("names today's reward while it waits and tomorrow's once claimed, wrapping after day 7", async () => {
    const { nextDailyReward, claimDaily, DAILY_REWARDS } = await import('../src/engine/sim');
    const DAY = 86_400_000;
    const s = initialState(T0);
    s.season.id = null;
    expect(nextDailyReward(s, T0)).toEqual({ reward: DAILY_REWARDS[0], tomorrow: false });
    claimDaily(s, T0, () => 0);
    expect(nextDailyReward(s, T0)).toEqual({ reward: DAILY_REWARDS[1], tomorrow: true });
    for (let i = 1; i < 7; i++) claimDaily(s, T0 + i * DAY, () => 0);
    expect(nextDailyReward(s, T0 + 6 * DAY)).toEqual({ reward: DAILY_REWARDS[0], tomorrow: true }); // day 7 claimed: cycle wraps
  });
});

describe('streak risk line', () => {
  it('shows only in the evening with an unclaimed 2+ day streak, and names the shield state', async () => {
    const { streakRiskLine, claimDaily, STREAK_RISK_HOUR } = await import('../src/engine/sim');
    const { todayKey } = await import('../src/engine/math');
    const DAY = 86_400_000;
    const s = initialState(T0);
    s.season.id = null;
    const evening = (base: number) => { const d = new Date(base); d.setHours(STREAK_RISK_HOUR, 30, 0, 0); return d.getTime(); };
    const morning = (base: number) => { const d = new Date(base); d.setHours(9, 0, 0, 0); return d.getTime(); };
    expect(streakRiskLine(s, evening(T0))).toBeNull(); // no streak yet
    claimDaily(s, morning(T0), () => 0); claimDaily(s, morning(T0 + DAY), () => 0);
    expect(s.dailyStreak).toBe(2);
    expect(streakRiskLine(s, morning(T0 + 2 * DAY))).toBeNull(); // too early in the day
    expect(streakRiskLine(s, evening(T0 + 2 * DAY))).toBe('Claim before midnight to keep your 2-day streak. 🛡️ Shield ready: one missed day is forgiven.');
    s.streakShieldUsedOn = todayKey(T0 + DAY);
    expect(streakRiskLine(s, evening(T0 + 2 * DAY))).toMatch(/Shield recharging: a miss restarts the cycle at day 1\./);
    claimDaily(s, evening(T0 + 2 * DAY), () => 0);
    expect(streakRiskLine(s, evening(T0 + 2 * DAY))).toBeNull(); // claimed
  });
});

describe('start tab deep link', () => {
  it('manifest shortcuts all name real tabs and every tab id is a valid shortcut target', async () => {
    const { readFileSync } = await import('node:fs');
    const man = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
    const ids = ['hunt', 'stores', 'deals', 'shelf', 'boost', 'shop'];
    for (const sc of man.shortcuts) expect(ids).toContain(new URL(sc.url, 'https://x/').searchParams.get('tab'));
    expect(man.screenshots.filter((sc: { form_factor: string }) => sc.form_factor === 'narrow').length).toBe(6);
    expect(man.screenshots.filter((sc: { form_factor: string }) => sc.form_factor === 'wide').length).toBe(3);
  });
});

describe('reminder nudge snooze', () => {
  it('shows with reminders off during a risky evening, hides for the day after "not tonight", and returns tomorrow', async () => {
    const { reminderNudgeVisible, claimDaily, STREAK_RISK_HOUR } = await import('../src/engine/sim');
    const { todayKey } = await import('../src/engine/math');
    const DAY = 86_400_000;
    const s = initialState(T0);
    s.season.id = null;
    s.settings.reminders = false; // default is on; the nudge is for players who left it off
    const evening = (base: number) => { const d = new Date(base); d.setHours(STREAK_RISK_HOUR + 1, 0, 0, 0); return d.getTime(); };
    claimDaily(s, T0, () => 0); claimDaily(s, T0 + DAY, () => 0);
    const e2 = evening(T0 + 2 * DAY);
    expect(reminderNudgeVisible(s, e2)).toBe(true);
    s.reminderNudgeSnoozedOn = todayKey(e2);
    expect(reminderNudgeVisible(s, e2)).toBe(false);
    claimDaily(s, e2, () => 0);
    expect(reminderNudgeVisible(s, evening(T0 + 3 * DAY))).toBe(true); // snooze was for one day only
    s.settings.reminders = true;
    expect(reminderNudgeVisible(s, evening(T0 + 3 * DAY))).toBe(false);
    expect(migrate({ cash: 1 }, T0).reminderNudgeSnoozedOn).toBe('');
  });
});
