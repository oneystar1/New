// Player-type simulations: three bots play a simulated week in sessions
// (with offline earnings between them) and report where each stalls, when
// each first hits a wall it cannot buy through, how far the pass and the
// seasonal set get, and whether a free player can finish the set.
//   npm run players            (7 days, all three)
//   npm run players -- 3 whale (3 days, one profile)
import { initialState } from '../src/engine/state';
import { tick, computeModifiers, incomePerSecond, storeUnlocked, credForRun, storeCycleProfit, storeCycleSeconds, tapValue, applyOfflineOnLoad, claimOffline, claimDaily, rollMissions, claimMission, highestUnlockedStore, pullItem, passTierReached, claimPassTier, prestige } from '../src/engine/sim';
import { acceptOffer, declineOffer } from '../src/engine/deals';
import { startRun, openDoors, grab, finishRun, restockReady } from '../src/engine/restock';
import { rollTrades, acceptTrade } from '../src/engine/trades';
import { buySeasonItem, seasonShop, seasonSets, tickSeason } from '../src/engine/season';
import { setSeasonOverride } from '../src/engine/data/seasons';
import { STORES } from '../src/engine/data/stores';
import { MANAGER_BY_STORE } from '../src/engine/data/managers';
import { UPGRADES } from '../src/engine/data/upgrades';
import { MISSION_POOL } from '../src/engine/data/missions';
import { CLOUT_COSTS } from '../src/engine/data/shop';
import { unitCost, formatCash, makeRng, formatDuration } from '../src/engine/math';
import type { GameState } from '../src/engine/types';

interface Profile {
  name: string;
  /** Sessions per day and minutes per session. */
  sessions: number; minutes: number;
  /** Taps per second while active. */
  taps: number;
  /** Spends Clout on pulls as soon as it can. */
  pulls: boolean;
  /** Buys the starter pack on day 1, VIP on day 2, a Clout pack whenever below 100 Clout. */
  spends: boolean;
}
const PROFILES: Profile[] = [
  { name: 'casual', sessions: 2, minutes: 4, taps: 1.5, pulls: false, spends: false },
  { name: 'collector', sessions: 4, minutes: 8, taps: 2.5, pulls: true, spends: false },
  { name: 'whale', sessions: 4, minutes: 8, taps: 2.5, pulls: true, spends: true },
];

const args = process.argv.slice(2);
const days = Number(args.find((a) => /^\d+$/.test(a)) ?? 7);
const only = args.find((a) => PROFILES.some((p) => p.name === a));
setSeasonOverride('dohlidays'); // every bot plays during a season so the set question has an answer
const DAY = 86_400_000;

interface Report {
  profile: string; firstWallAt: string | null; wallMinutes: number; firstRelocate: string | null; relocations: number;
  passTier: number; seasonSet: string; shelfSlots: number; trades: number; restocks: number; earned: string; spentUsd: number; stalls: string[];
}

function play(p: Profile): Report {
  const s = initialState(0);
  const rng = makeRng(7 + p.name.length);
  let now = 0;
  let spentUsd = 0;
  let firstWallAt: string | null = null;
  let wallMinutes = 0;
  let firstRelocate: string | null = null;
  const stalls: string[] = [];
  let idleStreak = 0;
  const greedy = (s: GameState, m: ReturnType<typeof computeModifiers>): boolean => {
    const ips = incomePerSecond(s, m, true);
    let best: { payback: number; act: () => void } | null = null;
    for (const st of STORES) {
      if (!storeUnlocked(s, st.id)) continue;
      const ss = s.stores[st.id];
      const cost = unitCost(st, ss.units);
      if (cost <= s.cash) {
        const b0 = storeCycleProfit(s, st.id, m) / storeCycleSeconds(s, st.id, m);
        ss.units += 1; const b1 = storeCycleProfit(s, st.id, m) / storeCycleSeconds(s, st.id, m); ss.units -= 1;
        const payback = cost / Math.max(1e-9, b1 - b0);
        if (!best || payback < best.payback) best = { payback, act: () => { s.cash -= cost; ss.units += 1; s.stats.unitsBought += 1; } };
      }
      const mgr = MANAGER_BY_STORE[st.id];
      if (ss.units > 0 && !ss.manager && mgr.cost <= s.cash) {
        const pb = mgr.cost / Math.max(1e-9, storeCycleProfit(s, st.id, m) / storeCycleSeconds(s, st.id, m));
        if (!best || pb < best.payback) best = { payback: pb, act: () => { s.cash -= mgr.cost; ss.manager = true; } };
      }
    }
    for (const u of UPGRADES) {
      if (u.currency !== 'cash' || s.upgrades.includes(u.id) || u.cost > s.cash || u.group === 'sketchy') continue;
      if (u.requires && s.stores[u.requires.storeId].units < u.requires.units) continue;
      if (u.tier && !s.upgrades.includes(u.id.replace(/_(\d)$/, `_${u.tier - 1}`))) continue;
      const gainMult = u.effect.kind === 'globalProfit' || u.effect.kind === 'globalSpeed' ? u.effect.mult - 1 : u.effect.kind === 'storeProfit' ? 0.3 : 0.1;
      const pb = u.cost / Math.max(1e-9, ips * gainMult);
      if (!best || pb < best.payback) best = { payback: pb, act: () => { s.cash -= u.cost; s.upgrades.push(u.id); } };
    }
    if (best) { best.act(); return true; }
    return false;
  };

  for (let day = 0; day < days; day++) {
    const gap = DAY / p.sessions;
    for (let sess = 0; sess < p.sessions; sess++) {
      now = day * DAY + sess * gap + 9 * 3600_000;
      // "Open the app": offline earnings, daily login, missions, trades, season.
      applyOfflineOnLoad(s, now);
      if (s.pendingOffline) { claimOffline(s, 1); s.pendingOffline = null; }
      rollMissions(s, now, rng);
      tickSeason(s, now, rng);
      rollTrades(s, now, rng);
      claimDaily(s, now);
      if (p.spends) {
        if (day === 0 && !s.iap.starterPackBought) { s.iap.starterPackBought = true; s.clout += 300; s.iap.adFreeUntil = now + 7 * DAY; spentUsd += 2.99; }
        if (day === 1 && !s.iap.vipUntil) { s.iap.vipUntil = now + 7 * DAY; spentUsd += 4.99; }
        if (s.clout < 100) { s.clout += 700; spentUsd += 9.99; }
      }
      let sessionWall = 0;
      for (let t = 0; t < p.minutes * 60; t++) {
        now += 1000;
        tick(s, 1, now, rng);
        const m = computeModifiers(s, now);
        const tv = tapValue(s, m) * p.taps;
        s.cash += tv; s.stats.totalCashEarned += tv; s.stats.lifetimeCashEarned += tv; s.stats.taps += p.taps;
        for (const st of STORES) { const ss = s.stores[st.id]; if (ss.units > 0 && !ss.manager && ss.progress <= 0) ss.progress = 1e-6; }
        for (const o of [...s.offers]) { if (o.kind === 'fair' || o.kind === 'lowball' || o.kind === 'sneakerbro' || o.kind === 'trade') acceptOffer(s, o.id, now, rng); else declineOffer(s, o.id); }
        for (const st of STORES) {
          if (!restockReady(s, st.id, now)) continue;
          const run = startRun(s, st.id, m, now, rng);
          if (!run) continue;
          run.encounter = null; openDoors(run);
          const target = Math.max(1, Math.floor(run.carry * 0.6));
          while (run.grabbed < target && run.remaining > 0) grab(run, m.tapPower);
          run.phase = 'done'; finishRun(s, run, now, rng);
        }
        if (t % 30 === 0) {
          if (!greedy(s, m)) { sessionWall++; } else sessionWall = 0;
          if (sessionWall >= 20 && !firstWallAt) firstWallAt = `day ${day + 1} session ${sess + 1} (${formatDuration(t)} in)`;
          if (sessionWall >= 20) wallMinutes += 0.5;
          for (const ms of s.missions) { const d = MISSION_POOL.find((x) => x.id === ms.id); if (d && ms.progress >= d.target && !ms.claimed) claimMission(s, ms.id); }
          for (let tier = 1; tier <= passTierReached(s); tier++) { claimPassTier(s, tier, false, now); if (s.pass.premium) claimPassTier(s, tier, true, now); }
          for (const o of s.trades.offers) if (!s.trades.done.includes(o.id)) acceptTrade(s, o.id);
          for (const row of seasonShop(s)) if (!row.bought && s.season.tokens >= row.cost) buySeasonItem(s, row.item.id);
          if (p.pulls) while (s.clout >= CLOUT_COSTS.pull10 + 50) { s.clout -= CLOUT_COSTS.pull10; for (let i = 0; i < 10; i++) pullItem(s, highestUnlockedStore(s), m.pullLuck, rng); }
          if (credForRun(s.stats.totalCashEarned) > 0) { if (!firstRelocate) firstRelocate = `day ${day + 1}`; prestige(s, now); }
        }
      }
      if (sessionWall >= 20) idleStreak++; else idleStreak = 0;
      if (idleStreak === 3) stalls.push(`day ${day + 1}: three sessions in a row with nothing affordable`);
    }
  }
  const set = seasonSets(s).find((r) => r.season.id === 'dohlidays');
  return {
    profile: p.name, firstWallAt, wallMinutes, firstRelocate, relocations: s.stats.prestiges, passTier: passTierReached(s),
    seasonSet: set ? `${set.have}/${set.total}${set.done ? ' ✓' : ''} (${s.season.tokens} tokens left)` : 'n/a',
    shelfSlots: Object.values(s.shelf).filter((n) => n > 0).length, trades: s.stats.tradesDone, restocks: s.stats.restocks,
    earned: formatCash(s.stats.lifetimeCashEarned), spentUsd, stalls,
  };
}

const reports = PROFILES.filter((p) => !only || p.name === only).map(play);
const md = ['| Profile | First wall | Minutes stuck | First relocate | Relocations | Pass tier | Globlidays set | Shelf slots | Trades | Restocks | Earned | Spent |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...reports.map((r) => `| ${r.profile} | ${r.firstWallAt ?? 'never'} | ${r.wallMinutes} | ${r.firstRelocate ?? 'never'} | ${r.relocations} | ${r.passTier} | ${r.seasonSet} | ${r.shelfSlots} | ${r.trades} | ${r.restocks} | ${r.earned} | $${r.spentUsd.toFixed(2)} |`)].join('\n');
console.log(`Player simulations, ${days} day(s)\n\n${md}`);
for (const r of reports) for (const st of r.stalls) console.log(`  ${r.profile}: ${st}`);
const free = reports.find((r) => r.profile === 'collector');
const verdict = [
  free && !free.seasonSet.includes('✓') ? 'A free collector does not finish the seasonal set in this window.' : 'A free collector finishes the seasonal set.',
  reports.some((r) => r.stalls.length) ? 'At least one profile stalls for three sessions in a row.' : 'No profile stalls for three sessions in a row.',
].join(' ');
console.log(`\n${verdict}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const fs = await import('node:fs');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Player simulations (${days} days)\n\n${md}\n\n${verdict}\n`);
}
