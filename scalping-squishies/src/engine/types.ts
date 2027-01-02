// Core data types for the Camp the Line engine. The engine is pure TypeScript
// with no React or DOM dependencies so it can be unit tested, simulated for
// balance, and reused unchanged inside a Capacitor iOS shell.

export type ItemFamily = 'squish' | 'doh';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'ultra' | 'select' | 'grail' | 'chase';

/** Every item ships in four versions, like the real lines. */
export type Variant = 'standard' | 'glitter' | 'glow' | 'mini';

/** A pulled item with its variant, for reveal screens. */
export interface PullView {
  item: ItemDef;
  variant: Variant;
  /** True when the pity timer forced this pull to Rare or better. */
  pity?: boolean;
}

export interface ItemDef {
  id: string;
  name: string;
  family: ItemFamily;
  rarity: Rarity;
  /** Flavor: who or what it is. */
  blurb: string;
  /** Emoji used as the sprite placeholder until art lands. */
  icon: string;
  /** Retail price in dollars (what you pay at the shelf). */
  retail: number;
  /** Baseline resale multiplier over retail before hype/market modifiers. */
  resaleMult: number;
  /** Which store line it drops from (`season` for seasonal exclusives). */
  storeId: string;
  /** Set for seasonal exclusives: the season id they drop in. */
  season?: string;
}

export interface StoreDef {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  /** Family of items this store mostly drops. */
  family: ItemFamily | 'mixed';
  /** Cost of the first unit (one "run" / camper / cart). */
  baseCost: number;
  /** Cost multiplier per unit owned. */
  costGrowth: number;
  /** Base profit per cycle per unit, in dollars. */
  baseProfit: number;
  /** Seconds per cycle before any speed modifiers. */
  cycleSeconds: number;
  /** Units required to unlock this store (sum of all stores' owned counts). */
  unlockAtTotalUnits: number;
  /** Rarity weights for pulls from this store. */
  pullWeights: Partial<Record<Rarity, number>>;
}

export interface ManagerDef {
  id: string;
  storeId: string;
  name: string;
  blurb: string;
  icon: string;
  cost: number;
}

export type UpgradeEffect =
  | { kind: 'storeProfit'; storeId: string; mult: number }
  | { kind: 'storeSpeed'; storeId: string; mult: number }
  | { kind: 'globalProfit'; mult: number }
  | { kind: 'globalSpeed'; mult: number }
  | { kind: 'tapPower'; mult: number }
  | { kind: 'offlineCapHours'; add: number }
  | { kind: 'offlineRate'; add: number }
  | { kind: 'pullLuck'; add: number }
  | { kind: 'hypeDecay'; mult: number }
  | { kind: 'familyProfit'; family: ItemFamily; mult: number }
  | { kind: 'offerRate'; mult: number }
  | { kind: 'offerValue'; mult: number }
  | { kind: 'scamRadar' }
  | { kind: 'scamShield' }
  | { kind: 'fakeShield' }
  | { kind: 'heatDecay'; mult: number }
  | { kind: 'linePosition'; add: number }
  | { kind: 'carry'; add: number };

export type Currency = 'cash' | 'clout' | 'cred';

export interface UpgradeDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  cost: number;
  currency: Currency;
  effect: UpgradeEffect;
  /** Optional requirement: store must have at least this many units. */
  requires?: { storeId: string; units: number };
  /** Optional requirement: minimum prestige count. */
  minPrestige?: number;
  /** Upgrades with a tier group are shown in order; only the next one is purchasable. */
  tier?: number;
  /** Heat added when bought (sketchy tactics). */
  heat?: number;
  /** Grouping for the Hustle tab. */
  group?: 'gear' | 'sketchy' | 'channel';
}

export type OfferKind = 'fair' | 'lowball' | 'scam' | 'ghost' | 'trade' | 'karen' | 'sneakerbro';

export interface Offer {
  id: number;
  kind: OfferKind;
  buyer: string;
  avatar: string;
  itemId: string;
  message: string;
  /** Cash offered in total (0 for karen/trade). */
  amount: number;
  /** The deal as the buyer phrases it: qty units at unit price. amount = qty * unit. */
  qty: number;
  unit: number;
  /** Whether the UI should show the scam flag (Scam Radar owned). */
  flagged: boolean;
  expiresAt: number;
}

export type RivalKind = 'mom' | 'kid' | 'reseller' | 'grandpa' | 'employee' | 'sneakerbro';

export interface Rival {
  kind: RivalKind;
  name: string;
  icon: string;
  takes: number;
}

export interface RestockRun {
  storeId: string;
  phase: 'choice' | 'camp' | 'doors' | 'done';
  /** Upgrades at the moment the run started (gear-gated events). */
  upgradesSnapshot: string[];
  /** People ahead of you right now. Moves during the camp phase. */
  position: number;
  /** Camp phase clock. */
  campLeft: number;
  nextCampEventIn: number;
  /** Seconds left before a timed event (ticket hand-out) expires. */
  eventExpiresIn: number | null;
  /** Phone actions used this camp. */
  phoneUsed: string[];
  /** One-off camp events already seen this camp. */
  seenEvents: string[];
  /** A numbered ticket locks your place against everything but selling it. */
  ticketLocked: boolean;
  /** You gave your folding chair to Grandpa Ron; naps are standing-up naps now. */
  chairGiven: boolean;
  /** Kube Moms take one fewer each after a coffee round. */
  momDiscount: number;
  /** Seconds knocked off the doors clock by camp choices (held it in). */
  doorsPenalty: number;
  coffeeRounds: number;
  ticketsGrabbed: number;
  spotsSold: number;
  stock: number;
  remaining: number;
  rivals: Rival[];
  grabbed: number;
  grabProgress: number;
  timeLeft: number;
  encounter: string | null;
  nextEncounterIn: number;
  limit: number | null;
  heat: number;
  banned: boolean;
  kidsSpared: number;
  kidsSnatched: number;
  momsArgued: number;
  brosRaced: number;
  log: string[];
  carry: number;
}

export type Pricing = 'retail' | 'fair' | 'scalper' | 'insane';



export interface AchievementDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  /** Reward in Clout (premium currency). */
  clout: number;
  check: (s: GameState) => boolean;
}

export type MarketEventKind = 'drop' | 'restock' | 'viral' | 'crackdown' | 'holiday';

export interface MarketEventDef {
  kind: MarketEventKind;
  name: string;
  blurb: string;
  icon: string;
  durationSeconds: number;
  /** Multiplier applied to all profit while active. */
  profitMult: number;
  /** Multiplier applied to cycle speed while active (>1 = faster). */
  speedMult: number;
  /** Which family it affects, or both. */
  family: ItemFamily | 'both';
}

export interface ActiveEvent {
  kind: MarketEventKind;
  endsAt: number; // epoch ms
}

export interface ActiveBoost {
  id: string;
  label: string;
  mult: number;
  endsAt: number;
}

export interface StoreState {
  units: number;
  /** Cycle progress 0..1 (only meaningful when units > 0). */
  progress: number;
  manager: boolean;
}

export interface MissionDef {
  id: string;
  name: string;
  blurb: string;
  /** Target measured against the mission's counter. */
  target: number;
  counter: 'taps' | 'cashEarned' | 'unitsBought' | 'pulls' | 'adsWatched' | 'sales' | 'deals' | 'restocks' | 'trades' | 'dupes' | 'sets' | 'luckyPulls';
  rewardClout: number;
  rewardPassXp: number;
  /** Season missions pay event tokens instead of Clout. */
  rewardTokens?: number;
}

export interface SeasonState {
  /** Live season id, kept in sync with the calendar by the tick; null off-season. */
  id: string | null;
  tokens: number;
  /** Seasonal items bought from the event shop this season (one each). */
  bought: string[];
  missions: MissionState[];
  missionsDate: string;
}

export interface MissionState {
  id: string;
  progress: number;
  claimed: boolean;
}

export interface PassTier {
  tier: number;
  xp: number;
  free?: Reward;
  premium?: Reward;
}

export type Reward =
  | { kind: 'cash'; minutesOfIncome: number }
  | { kind: 'clout'; amount: number }
  | { kind: 'boost'; mult: number; minutes: number }
  | { kind: 'item'; itemId: string }
  | { kind: 'pulls'; amount: number };

export interface PassState {
  season: number;
  xp: number;
  /** Premium unlocked for the current season. */
  premium: boolean;
  claimedFree: number[];
  claimedPremium: number[];
  /** Every season whose premium track was bought (restores survive a rotation). */
  premiumSeasons: number[];
}

export interface IapState {
  noAds: boolean;
  vipUntil: number; // epoch ms; 0 = none
  /** Ad-free window from the starter pack (no VIP perks). */
  adFreeUntil: number;
  starterPackBought: boolean;
  /** Receipt-ish log, product id -> count, for restore & analytics. */
  purchases: Record<string, number>;
}

export interface Stats {
  totalCashEarned: number;
  lifetimeCashEarned: number;
  taps: number;
  pulls: number;
  /** Pulls since the last rare-or-better; drives the guaranteed rare (pity) timer. */
  pullsSinceRare: number;
  unitsBought: number;
  sales: number;
  adsWatched: number;
  prestiges: number;
  playSeconds: number;
  bestCash: number;
  offersAccepted: number;
  offersDeclined: number;
  lowballsAccepted: number;
  scamsDodged: number;
  scamsFell: number;
  ghosted: number;
  karensBlocked: number;
  fakesTossed: number;
  fakesFlipped: number;
  calledOut: number;
  tradesDone: number;
  broDeals: number;
  broBackouts: number;
  broRaces: number;
  restocks: number;
  camps: number;
  coffeeRounds: number;
  ticketsGrabbed: number;
  spotsSold: number;
  restockUnits: number;
  bestRestock: number;
  kidsSpared: number;
  kidsSnatched: number;
  momsArgued: number;
  bans: number;
  /** Wanted posts a collector fulfilled. */
  wantedFulfilled: number;
  /** Times the streak shield saved a streak. */
  shieldSaves: number;
  streakMilestones: number;
  /** Seasonal sets completed (any season). */
  seasonSetsDone: number;
}

/** Per-day activity, kept for the last 8 days and summarised by the weekly Scalper's Report. */
export interface DayLog { restocks: number; grabbed: number; bestHaul: number; haulCash: number; flips: number; flipCash: number; pulls: number; clout: number; /** Pulls made during Lucky Hour (older saves lack it). */ luckyPulls?: number }

export interface GameState {
  version: number;
  createdAt: number;
  lastSeen: number;
  /** Soft currency, dollars. */
  cash: number;
  /** Premium currency. */
  clout: number;
  /** Prestige currency ("Street Cred"). Each point = +2% global profit. */
  cred: number;
  stores: Record<string, StoreState>;
  upgrades: string[];
  /** Shelf key -> count. Key is the item id for Standard, `id:variant` otherwise. */
  shelf: Record<string, number>;
  /** Market hype per family: 1 = neutral. Drifts over time with events. */
  hype: Record<ItemFamily, number>;
  event: ActiveEvent | null;
  nextEventAt: number;
  boosts: ActiveBoost[];
  achievements: string[];
  missions: MissionState[];
  missionsDate: string; // YYYY-MM-DD the missions were rolled for
  dailyStreak: number;
  lastDailyClaim: string; // YYYY-MM-DD
  /** Day the streak shield last covered a missed day (one per 7 days). */
  streakShieldUsedOn: string;
  /** Remote message text the player already dismissed (banner hides until the text changes). */
  remoteMessageSeen: string;
  /** Date key -> that day's activity (see DayLog). */
  log: Record<string, DayLog>;
  /** Last seen pull count and Clout balance, so the tick can credit increases to today's log. */
  logMark: { pulls: number; clout: number };
  /** Week key of the last Monday report overlay shown. */
  reportShownWeek: string;
  /** Week key of the last personal-best Clout award (one per week). */
  bestAwardWeek: string;
  /** Shown once when a Hustle Pass season rotates. */
  pendingPassRecap: { season: number; tier: number; claimedFree: number; claimedPremium: number; premium: boolean; newSeason: number } | null;
  /** Welcome-back crate waiting to be claimed after 2+ days away. */
  pendingComeback: { days: number; pulls: number; incomeMinutes: number } | null;
  pass: PassState;
  iap: IapState;
  piggy: number; // cash accumulated in the piggy bank
  pendingOffline: { cash: number; seconds: number } | null;
  adCooldowns: Record<string, number>; // placement -> epoch ms when available again
  adsToday: { date: string; count: number };
  interstitialSeenAt: number;
  /** Community heat 0..100. At 100 you get Called Out. */
  heat: number;
  offers: Offer[];
  nextOfferAt: number;
  /** Counterfeits pulled but not yet tossed or flipped. */
  fakes: string[];
  /** How hard you scalp on the Facebook listings. Shifts the Deals feed. */
  pricing: Pricing;
  /** Current city (Relocate destination) and the two offered for the next move. */
  city: string;
  cityOffer: [string, string] | null;
  tutorialDone: string[];
  /** Steps whose Clout was already paid (so a replayed tour does not pay twice). */
  tutorialPaid: string[];
  /** First-launch choice: pending (ask), on (guided tour), off (skipped), done (finished). */
  tutorialChoice: 'pending' | 'on' | 'off' | 'done';
  rankRewarded: string[];
  /** Con Weekend score: restock units grabbed this ISO week (week key + units). */
  conWeek: { week: string; units: number };
  /** Display name for leaderboards. */
  handle: string;
  restockReadyAt: Record<string, number>;
  bannedUntil: Record<string, number>;
  /** Extra stock on the next run at a store, from group-chat intel. */
  restockIntel: Record<string, number>;
  /** Seasonal live event: tokens, shop purchases, season missions. */
  season: SeasonState;
  /** Season ids whose "what's new" card has been shown. */
  seasonSplashSeen: string[];
  /** Date key when the player tapped "not tonight" on the streak reminder nudge; hides it for that day. */
  reminderNudgeSnoozedOn: string;
  /** Today's trade board: NPC collectors swapping your dupes for missing pieces. */
  trades: { date: string; offers: import('./trades').TradeOffer[]; done: number[]; wanted: { itemId: string; postedOn: string } | null };
  stats: Stats;
  settings: { sfx: boolean; haptics: boolean; notation: 'short' | 'scientific'; /** Local reminder notifications (streak, restock, season). */ reminders: boolean };
}
