import type { GameState, RestockRun, Rival, RivalKind, PullView } from './types';
import { PASS_XP_PER_RESTOCK_UNIT } from './data/pass';
import { activeSeason, SEASON_TOKENS } from './data/seasons';
import { earnTokens } from './season';
import { STORE_BY_ID } from './data/stores';
import { RIVALS, ENCOUNTERS, LINE_FLAVOR, INTEL_LINES, type EncounterDef } from './data/restock';
import { computeModifiers, storeCycleProfit, storeCycleSeconds, pullItem, unpull, earn, bumpMission, isConWeekend, weekKey, incomePerSecond, type Modifiers, logHaul } from './sim';
import { fakeRoll } from './deals';
import { weightedPick, formatCash } from './math';

// Restock runs: the "standing outside at 6am" part of scalping. You pick a
// store, stand in line behind rivals who each take their share, then when
// doors open you mash GRAB for 12 seconds while Kube Moms, little kids,
// other resellers and the manager interrupt you with choices.

export const RESTOCK_COOLDOWN_SECONDS = 10 * 60;
export const BAN_SECONDS = 10 * 60;
export const DOORS_SECONDS = 12;
export const TAPS_PER_UNIT = 3;
export const ENCOUNTER_EVERY_SECONDS = 3;
export const CAMP_SECONDS = 45;
/** Seconds between camp events (plus up to 3 random). Events pause the clock, so the camp breathes. */
export const CAMP_EVENT_EVERY_SECONDS = 7;
/** First event lands this many seconds in. */
export const CAMP_FIRST_EVENT_SECONDS = 4;
/** Showing up at opening instead of camping: this many latecomers beat you to the line. */
export const SKIP_CAMP_PENALTY = 2;

const RIVAL_WEIGHTS: Record<RivalKind, number> = { mom: 32, kid: 23, reseller: 18, grandpa: 11, employee: 6, sneakerbro: 10 };

export function restockReady(s: GameState, storeId: string, now: number): boolean {
  return (s.stores[storeId]?.units ?? 0) > 0 && (s.restockReadyAt[storeId] ?? 0) <= now && (s.bannedUntil[storeId] ?? 0) <= now;
}

export function makeRival(kind: RivalKind, rand: () => number): Rival {
  const def = RIVALS[kind];
  const [lo, hi] = def.takes;
  return { kind, name: def.names[Math.floor(rand() * def.names.length)], icon: def.icon, takes: lo + Math.floor(rand() * (hi - lo + 1)) };
}

/** Opening line of the run log; seasons add their own lines half the time. */
function lineFlavor(now: number, rand: () => number, online: string[] = []): string {
  // Con Weekend: real leaderboard handles show up in the line when the backend is reachable.
  if (online.length && isConWeekend(now) && rand() < 0.6) {
    const h = online[Math.floor(rand() * online.length)];
    const lines = [
      `${h} is three ahead of you, refreshing the leaderboard with both thumbs.`,
      `${h} brought a cooler. ${h} is not sharing the cooler.`,
      `Someone recognizes ${h} from the leaderboard and asks for a photo. In line. At 6am.`,
      `${h} is on the phone: "No, I'm at the OTHER store. Camp both."`,
    ];
    return lines[Math.floor(rand() * lines.length)];
  }
  const season = activeSeason(now);
  if (season && season.lineFlavor.length && rand() < 0.5) return season.lineFlavor[Math.floor(rand() * season.lineFlavor.length)];
  return LINE_FLAVOR[Math.floor(rand() * LINE_FLAVOR.length)];
}

/** `online`: top leaderboard handles (Con Weekend flavor and one named rival in the line). */
export function startRun(s: GameState, storeId: string, m: Modifiers, now: number, rand: () => number, online: string[] = []): RestockRun | null {
  if (!restockReady(s, storeId, now)) return null;
  const intel = s.restockIntel[storeId] ?? 0;
  delete s.restockIntel[storeId];
  const stock = Math.round((10 + Math.floor(rand() * 8)) * (isConWeekend(now) ? 1.5 : 1)) + intel;
  const ahead = Math.max(0, 4 + Math.floor(rand() * 4) - m.linePosition);
  const rivals: Rival[] = [];
  for (let i = 0; i < ahead; i++) rivals.push(makeRival(weightedPick(RIVAL_WEIGHTS, rand), rand));
  // On Con Weekend one reseller in the line wears a real leaderboard handle.
  if (online.length && isConWeekend(now)) {
    const slot = rivals.find((r) => r.kind === 'reseller' || r.kind === 'sneakerbro');
    if (slot) slot.name = `${online[Math.floor(rand() * online.length)]} (leaderboard)`;
  }
  const run: RestockRun = {
    upgradesSnapshot: [...s.upgrades],
    storeId,
    phase: 'choice',
    position: rivals.length,
    campLeft: CAMP_SECONDS,
    nextCampEventIn: CAMP_FIRST_EVENT_SECONDS,
    eventExpiresIn: null,
    phoneUsed: [],
    seenEvents: [],
    ticketLocked: false,
    chairGiven: false,
    momDiscount: 0,
    doorsPenalty: 0,
    coffeeRounds: 0,
    ticketsGrabbed: 0,
    spotsSold: 0,
    stock,
    remaining: stock,
    rivals,
    grabbed: 0,
    grabProgress: 0,
    timeLeft: DOORS_SECONDS,
    encounter: null,
    nextEncounterIn: ENCOUNTER_EVERY_SECONDS,
    limit: null,
    heat: 0,
    banned: false,
    kidsSpared: 0,
    kidsSnatched: 0,
    momsArgued: 0,
    brosRaced: 0,
    log: [lineFlavor(now, rand, online)],
    carry: 4 + m.carry,
  };
  run.remaining = computeRemaining(run);
  return run;
}

/** Stock left for you given your spot: everyone ahead takes their share (moms take fewer after coffee). */
export function computeRemaining(run: RestockRun): number {
  let taken = 0;
  for (let i = 0; i < run.position; i++) {
    const r = run.rivals[i];
    if (r) taken += Math.max(0, r.takes - (r.kind === 'mom' ? run.momDiscount : 0));
    else taken += 2; // latecomers who still beat you
  }
  return Math.max(1, run.stock - taken);
}

/** The camp clock as a time of day: 6:05am at the start, 7:00am when the doors open. */
export function campClock(run: RestockRun): string {
  const elapsed = run.phase === 'choice' ? 0 : CAMP_SECONDS - Math.max(0, Math.min(CAMP_SECONDS, run.campLeft));
  const mins = Math.min(60, Math.floor(5 + (55 * elapsed) / CAMP_SECONDS));
  return mins >= 60 ? '7:00am' : `6:${String(mins).padStart(2, '0')}am`;
}

export function chooseCamp(run: RestockRun): void {
  if (run.phase !== 'choice') return;
  run.phase = 'camp';
  run.log.push('6:05am. Folding chair out. It is colder than the app said.');
}

export function chooseSkip(run: RestockRun): void {
  if (run.phase !== 'choice') return;
  run.position += SKIP_CAMP_PENALTY;
  run.log.push(`You rolled up at opening. ${SKIP_CAMP_PENALTY} people who camped are ahead of you now.`);
  openDoors(run);
}

/** Advance the camp clock: spawn timed line events, expire them, end the camp. */
export function tickCamp(run: RestockRun, dt: number, rand: () => number): void {
  if (run.phase !== 'camp') return;
  if (run.encounter) {
    if (run.eventExpiresIn !== null) {
      run.eventExpiresIn -= dt;
      if (run.eventExpiresIn <= 0) {
        const enc = encounterDef(run.encounter);
        run.encounter = null;
        run.eventExpiresIn = null;
        if (enc?.id === 'camp_ticket') { run.position += 1; run.log.push('Too slow. The tickets are gone and a mom slid in front of you.'); }
      }
    }
    return; // untimed events pause the clock
  }
  run.campLeft -= dt;
  run.nextCampEventIn -= dt;
  if (run.campLeft <= 0) { openDoors(run); return; }
  if (run.nextCampEventIn <= 0) {
    const pool = campEventPool(run);
    if (pool.length === 0) { run.nextCampEventIn = 99; return; }
    const enc = pool[Math.floor(rand() * pool.length)];
    run.encounter = enc.id;
    run.seenEvents.push(enc.id);
    run.eventExpiresIn = enc.timed ?? null;
    run.nextCampEventIn = CAMP_EVENT_EVERY_SECONDS + rand() * 3;
  }
}

/** Camp events that make sense right now: one-offs not yet seen, gear-gated ones only with the gear. */
export function campEventPool(run: RestockRun, upgrades: string[] = run.upgradesSnapshot): EncounterDef[] {
  return ENCOUNTERS.filter((e) => e.line && !(e.once && run.seenEvents.includes(e.id)) && (!e.requires || upgrades.includes(e.requires)));
}

/** The nearest named person in line, for message text. */
export function neighborName(run: RestockRun): string {
  const mom = run.rivals.find((r) => r.kind === 'mom');
  if (mom) return 'the Kube Mom';
  const g = run.rivals.find((r) => r.kind === 'grandpa');
  if (g) return 'Grandpa Ron';
  const k = run.rivals.find((r) => r.kind === 'kid');
  if (k) return "the kid's dad";
  return 'the guy behind you';
}

/** Do you have a chair to sit in right now? (Owned, and not given away this camp.) */
export function hasChair(run: RestockRun): boolean {
  return run.upgradesSnapshot.includes('u_chair') && !run.chairGiven;
}

/** Move back in line, unless a ticket holds your place. Returns whether you actually moved. */
function fallBack(run: RestockRun, n: number): boolean {
  if (run.ticketLocked) return false;
  run.position += n;
  return true;
}

/** Phone actions while waiting. Each can be used once per camp. */
export function phoneAction(s: GameState, run: RestockRun, id: 'message' | 'intel' | 'nap', rand: () => number): string {
  if (run.phase !== 'camp' || run.encounter || run.phoneUsed.includes(id)) return '';
  run.phoneUsed.push(id);
  switch (id) {
    case 'intel': {
      s.restockIntel[run.storeId] = (s.restockIntel[run.storeId] ?? 0) + 4;
      const line = INTEL_LINES[Math.floor(rand() * INTEL_LINES.length)];
      run.log.push(line);
      return line;
    }
    case 'nap': {
      s.heat = Math.max(0, s.heat - 6);
      const chair = hasChair(run);
      if (rand() < (chair ? 0.35 : 0.6)) {
        if (fallBack(run, 2)) { run.log.push('You wake up. Two people are standing where you were standing.'); return 'You wake up two spots back. Heat -6 though.'; }
        run.log.push('You wake up. Someone tried your spot. Your ticket was in your hand.'); return 'Someone tried. The ticket held. Heat -6.';
      }
      run.log.push(chair ? 'Twenty minutes of chair sleep. Heat -6.' : 'You nod off standing up like a horse. Heat -6.');
      return chair ? 'Chair sleep. Heat -6. Nobody moved.' : 'Slept standing up. Heat -6. Nobody moved.';
    }
    case 'message':
      return 'Phone out. One message, then back to the line.';
  }
}

/** Camp-phase choices (bathroom, coffee, tickets, spot sales, rain, chairs, security, cutters). */
export function campChoose(s: GameState, run: RestockRun, choiceIdx: number, rand: () => number): string {
  const enc = encounterDef(run.encounter);
  if (!enc || run.phase !== 'camp') return '';
  const c = enc.choices[choiceIdx];
  if (!c) return '';
  run.encounter = null;
  run.eventExpiresIn = null;
  const m = computeModifiers(s, Date.now());
  const ips = Math.max(1, incomePerSecond(s, m, true));
  let msg = '';
  switch (c.effect) {
    case 'holdSpot':
      if (rand() < 0.7) msg = `${neighborName(run)} held it, and glared at the guy who tried to slide in. Respect.`;
      else if (fallBack(run, 2)) msg = '"Oh, I thought you left." Two spots gone.';
      else msg = '"Oh, I thought you left." Your ticket says otherwise.';
      break;
    case 'justGo': msg = fallBack(run, 2) ? 'Relief. Also two people are in your spot.' : 'Relief. Your ticket held the spot. Civilization.'; break;
    case 'holdIt': run.doorsPenalty += 3; msg = 'You hold it. You will be slower at the shelf. Worth it. Maybe.'; break;
    case 'coffeeRound': {
      const cost = Math.max(10, ips * 30);
      if (s.cash < cost) { msg = 'You check your pockets. You cannot afford a round. The line notices.'; break; }
      s.cash -= cost;
      s.heat = Math.max(0, s.heat - 5);
      run.momDiscount = 1;
      run.coffeeRounds += 1;
      msg = `Round bought for ${formatCash(cost)}. Heat -5. The moms are taking one fewer each. Everyone loves you for eleven minutes.`;
      break;
    }
    case 'coffeeSolo': { const cost = Math.max(3, ips * 3); s.cash = Math.max(0, s.cash - cost); msg = 'One coffee. Nobody else gets one. Nobody forgets.'; break; }
    case 'nothing': msg = 'You stay put.'; break;
    case 'grabTicket': run.position = Math.max(0, run.position - 3); run.ticketsGrabbed += 1; run.ticketLocked = true; msg = 'Ticket in hand. Your place is locked, and three people who blinked are behind you.'; break;
    case 'sellSpot': { const cash = ips * 60; earn(s, cash); run.position += 5; run.spotsSold += 1; run.ticketLocked = false; msg = `Sold ${run.ticketsGrabbed ? 'the ticket' : 'the spot'} for ${formatCash(cash)} and a taquito. Five people ahead of you now.`; break; }
    case 'stayRain': run.position = Math.max(0, run.position - 3); run.heat = Math.max(0, run.heat - 1); msg = 'Soaked. Three people gave up. You did not.'; break;
    case 'carRain': msg = fallBack(run, 2) ? 'Dry, warm, two spots back.' : 'Dry, warm, and your ticket kept the spot.'; break;
    case 'giveChair': run.heat -= 4; run.chairGiven = true; msg = 'He sits. He tells you about 1987. You are standing now. Heat -4.'; break;
    case 'ignoreGrandpa': run.heat += 2; msg = 'You look at your phone very hard. +2 heat.'; break;
    case 'complySecurity': msg = fallBack(run, 1) ? 'Tent down. In the shuffle someone steps in front of you.' : 'Tent down. Ticket out. Nobody moves.'; break;
    case 'argueSecurity': run.heat += 4; if (rand() < 0.5) msg = 'He shrugs and moves on. +4 heat, spot kept.'; else msg = fallBack(run, 2) ? 'He makes you move. Two spots gone, +4 heat.' : 'He makes you move the tent. The ticket keeps the spot. +4 heat.'; break;
    case 'letSleep': run.heat -= 3; msg = 'You let him sleep. His dad nods at you. Heat -3.'; break;
    case 'stepAround': run.heat += 2; run.position = Math.max(0, run.position - 1); msg = 'You step around a sleeping child. His dad saw. +2 heat, one spot up.'; break;
    case 'brosIn': run.heat -= 1; msg = fallBack(run, 3) ? 'The bros set up ahead of you. The speaker is louder now. Three spots gone.' : 'The bros set up behind your ticket. The speaker is still loud.'; break;
    case 'brosBack': run.heat += 2;
      if (rand() < 0.6) msg = '"My bad, my bad." They go to the back. The speaker does not get quieter.';
      else msg = fallBack(run, 3) ? 'They wedge in anyway. "We were saving this spot, bro." Three spots gone, +2 heat.' : 'They try to wedge in. You hold up the ticket. They go to the back.';
      break;
    case 'letCut': run.heat -= 3; msg = fallBack(run, 1) ? 'They cut. The kid did not pee.' : 'They cut in behind your ticket. The kid did not pee.'; break;
    case 'refuseCut': run.heat += 2; if (rand() < 0.4) msg = fallBack(run, 1) ? 'Loud argument. The employee lets them in first anyway.' : 'Loud argument. Your ticket wins. The employee shrugs.'; else msg = '"No." Muttering about resellers. You hold your spot.'; break;
    default: msg = ''; break;
  }
  run.remaining = computeRemaining(run);
  if (msg) run.log.push(msg);
  return msg;
}

export function encounterDef(id: string | null): EncounterDef | null {
  return id ? ENCOUNTERS.find((e) => e.id === id) ?? null : null;
}

export function openDoors(run: RestockRun): void {
  if (run.phase !== 'choice' && run.phase !== 'camp') return;
  run.phase = 'doors';
  run.encounter = null;
  run.eventExpiresIn = null;
  run.remaining = computeRemaining(run);
  run.timeLeft = Math.max(4, DOORS_SECONDS - run.doorsPenalty);
  run.log.push('DOORS OPEN. Go go go.');
}

/** One GRAB tap. Returns true when a unit was secured. */
export function grab(run: RestockRun, tapPower: number): boolean {
  if (run.phase !== 'doors' || run.encounter) return false;
  if (run.remaining <= 0 || run.grabbed >= run.carry || (run.limit !== null && run.grabbed >= run.limit)) return false;
  run.grabProgress += (1 / TAPS_PER_UNIT) * Math.min(3, Math.sqrt(tapPower));
  if (run.grabProgress >= 1) {
    run.grabProgress = 0;
    run.grabbed += 1;
    run.remaining -= 1;
    return true;
  }
  return false;
}

/** Advance the doors timer; spawns encounters; ends the run when time or stock runs out. */
export function tickRun(run: RestockRun, dt: number, rand: () => number): void {
  if (run.phase !== 'doors' || run.encounter) return;
  run.timeLeft -= dt;
  run.nextEncounterIn -= dt;
  const capped = run.grabbed >= run.carry || (run.limit !== null && run.grabbed >= run.limit);
  if (run.timeLeft <= 0 || run.remaining <= 0 || capped) {
    run.phase = 'done';
    run.timeLeft = Math.max(0, run.timeLeft);
    run.log.push(capped ? 'Cart full. Walk of pride to the register.' : run.remaining <= 0 ? 'Shelf empty. Somewhere a kid is crying.' : 'Time. The manager is looking at you.');
    return;
  }
  if (run.nextEncounterIn <= 0) {
    const pool = ENCOUNTERS.filter((e) => !e.line && (!e.minGrabbed || run.grabbed >= e.minGrabbed));
    run.encounter = pool[Math.floor(rand() * pool.length)].id;
    run.nextEncounterIn = ENCOUNTER_EVERY_SECONDS + rand() * 2;
  }
}

export function choose(run: RestockRun, choiceIdx: number, rand: () => number): string {
  const enc = encounterDef(run.encounter);
  if (!enc) return '';
  const c = enc.choices[choiceIdx];
  if (!c) return '';
  run.encounter = null;
  let msg = '';
  switch (c.effect) {
    case 'spareKid':
      if (run.grabbed > 0) run.grabbed -= 1; else run.remaining = Math.max(0, run.remaining - 1);
      run.kidsSpared += 1;
      run.heat -= 4;
      msg = 'He hugs it. His mom mouths "thank you". You feel something. Ignore it.';
      break;
    case 'snatchKid':
      run.grabbed += 1;
      run.remaining = Math.max(0, run.remaining - 1);
      run.kidsSnatched += 1;
      run.heat += 10;
      msg = 'Got it. Three people filmed that.';
      break;
    case 'argueMom':
      run.momsArgued += 1;
      run.heat += 6;
      if (rand() < 0.5) { msg = 'You win the argument. The group chat will remember this.'; }
      else { run.timeLeft -= 3; msg = 'She does not move. You lose 3 seconds and some dignity.'; }
      break;
    case 'complimentMom':
      if (rand() < 0.7) msg = '"It IS a nice minivan." She moves the cart. Everyone wins.';
      else { run.timeLeft -= 2; msg = 'She knows what you are doing. 2 seconds gone.'; }
      break;
    case 'crawlMom':
      run.heat += 3;
      run.timeLeft -= 1;
      msg = 'You crawl. A child watches. You are through.';
      break;
    case 'splitShelf': {
      const half = Math.floor(run.remaining / 2);
      run.grabbed = Math.min(run.carry, run.grabbed + half);
      run.remaining -= half;
      run.phase = 'done';
      msg = `Split with Dalton: +${half}. Nobody gets banned today.`;
      run.log.push(msg);
      return msg;
    }
    case 'noSplit':
      run.remaining = Math.max(0, run.remaining - 2);
      msg = 'Dalton shrugs and takes two. It is on.';
      break;
    case 'comply':
      run.limit = run.grabbed + 2;
      msg = 'You nod. Two more, then the register.';
      break;
    case 'cousins':
      if (rand() < 0.6) msg = '"...Fine." He walks off. The cousins are not real.';
      else {
        run.banned = true;
        run.heat += 10;
        run.phase = 'done';
        msg = 'BANNED. Escorted out with your two. Photo on the wall by the register.';
        run.log.push(msg);
        return msg;
      }
      break;
    case 'raceBro':
      run.brosRaced += 1;
      if (rand() < 0.5) { run.grabbed = Math.min(run.carry, run.grabbed + 2); run.remaining = Math.max(0, run.remaining - 2); msg = 'You beat him to the row. +2. He calls it an "L" and films you.'; }
      else { run.remaining = Math.max(0, run.remaining - 4); run.timeLeft -= 2; msg = 'He has camped for sneaker drops. He is faster. Row gone, 2 seconds gone.'; }
      break;
    case 'fudBro':
      if (rand() < 0.7) { msg = 'He opens the app to check. He is gone for the rest of the restock. Bless the chart.'; }
      else { run.remaining = Math.max(0, run.remaining - 3); msg = '"Nice try bro." He takes three and taps his phone at you.'; }
      break;
    case 'halvesBro': {
      const half = Math.floor(run.remaining / 2);
      run.grabbed = Math.min(run.carry, run.grabbed + Math.min(2, half));
      run.remaining = Math.max(0, run.remaining - half);
      msg = `"Respect the hustle." Halves. You secure ${Math.min(2, half)}, he secures a duffel bag.`;
      break;
    }
    case 'letCut':
      run.remaining = Math.max(1, run.remaining - 3);
      run.heat -= 3;
      msg = 'She cuts. Takes three. The kid did not pee.';
      break;
    case 'refuseCut':
      run.heat += 2;
      if (rand() < 0.4) { run.remaining = Math.max(1, run.remaining - 1); msg = 'She argues loudly. The employee lets her in first anyway.'; }
      else msg = '"No." She mutters something about resellers. You hold your spot.';
      break;
  }
  run.log.push(msg);
  return msg;
}

export interface RunResult {
  items: PullView[];
  fakes: number;
  cash: number;
  heat: number;
  banned: boolean;
  /** Season tokens earned by this run (0 off-season). */
  tokens: number;
}

/** Apply a finished run to the game state. */
export function finishRun(s: GameState, run: RestockRun, now: number, rand: () => number): RunResult {
  const m = computeModifiers(s, now);
  const tokensBefore = s.season.tokens;
  const items: PullView[] = [];
  let fakes = 0;
  for (let i = 0; i < run.grabbed; i++) {
    const p = pullItem(s, run.storeId, m.pullLuck, rand);
    if (fakeRoll(run.storeId, m, rand)) { unpull(s, p); s.fakes.push(p.item.id); fakes++; }
    else items.push(p);
  }
  // Cash is sized by time (30s of that store's income per unit) so a late
  // store's long cycle does not turn a restock into hours of income.
  const storeIps = storeCycleProfit(s, run.storeId, m) / storeCycleSeconds(s, run.storeId, m);
  const cash = storeIps * 30 * run.grabbed + STORE_BY_ID[run.storeId].baseProfit * run.grabbed;
  earn(s, cash);
  logHaul(s, now, run.grabbed, cash);
  s.heat = Math.max(0, Math.min(100, s.heat + run.heat));
  s.restockReadyAt[run.storeId] = now + RESTOCK_COOLDOWN_SECONDS * 1000;
  if (run.banned) s.bannedUntil[run.storeId] = now + BAN_SECONDS * 1000;
  s.stats.restocks += 1;
  if (run.campLeft < CAMP_SECONDS) s.stats.camps += 1;
  s.stats.coffeeRounds += run.coffeeRounds;
  s.stats.ticketsGrabbed += run.ticketsGrabbed;
  s.stats.spotsSold += run.spotsSold;
  s.stats.restockUnits += run.grabbed;
  s.pass.xp += run.grabbed * PASS_XP_PER_RESTOCK_UNIT;
  if (isConWeekend(now)) {
    const wk = weekKey(now);
    if (s.conWeek.week !== wk) s.conWeek = { week: wk, units: 0 };
    s.conWeek.units += run.grabbed;
  }
  s.stats.kidsSpared += run.kidsSpared;
  s.stats.kidsSnatched += run.kidsSnatched;
  s.stats.momsArgued += run.momsArgued;
  s.stats.broRaces += run.brosRaced;
  if (run.banned) s.stats.bans += 1;
  if (run.grabbed > s.stats.bestRestock) s.stats.bestRestock = run.grabbed;
  bumpMission(s, 'restocks', 1);
  earnTokens(s, run.grabbed * SEASON_TOKENS.restockUnit);
  const tokens = s.season.tokens - tokensBefore; // restock units plus the pulls themselves
  return { items, fakes, cash, heat: run.heat, banned: run.banned, tokens };
}

export function isBanned(s: GameState, storeId: string, now: number): boolean {
  return (s.bannedUntil[storeId] ?? 0) > now;
}
