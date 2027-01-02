import { create } from 'zustand';
import type { GameState, MarketEventKind, Reward, RestockRun, Pricing, PullView } from './types';
import { startRun, openDoors, grab, tickRun, choose, finishRun, chooseCamp, chooseSkip, tickCamp, campChoose, phoneAction } from './restock';
import { sfx, setSfxEnabled } from '../ui/sfx';
import { renderReportImage } from '../ui/reportImage';
import { fx } from '../ui/fxbus';
import { TUTORIAL } from './data/tutorial';
import { RANKED_RIVALS } from './data/rivals';
import { CITY_BY_ID } from './data/cities';
import { storage, haptic } from '../platform/native';
import { pushSave, pullSave, fetchGrants, claimGrant, submitScore, cloudEnabled, deleteCloudData, fetchLeaderboard, fetchRemoteConfig, type Grant, type GrantsResponse } from '../net/api';
import { ITEM_BY_ID } from './data/items';
import { initialState, deserialize, serialize, SAVE_KEY } from './state';
import {
  tick, computeModifiers, applyOfflineOnLoad, claimOffline, claimComeback, storeUnlocked, startCycle, earn, tapValue,
  pullItem, highestUnlockedStore, sellDuplicate, prestige, credForRun, rollMissions, claimMission,
  claimDaily, claimPassTier, addBoost, timeSkip, grantReward, bumpMission, isVip, isAdFree, interstitialDue, setRemoteConfig, remoteConfig, remoteRefreshDue, rewardLabel, weeklyReport, weeklyReportText, weeklyReportDue, markReportShown, claimPersonalBest, PERSONAL_BEST_CLOUT, rollCityOffer, unpull, completedSets, newlyCompletedSets, setCompletionLines, type MissionContext, luckyHour, dailyCalendar, dailyAvailable, rewardIcon } from './sim';
import { STORE_BY_ID } from './data/stores';
import { MANAGER_BY_STORE } from './data/managers';
import { UPGRADE_BY_ID } from './data/upgrades';
import { CLOUT_COSTS, PRODUCTS, VIP } from './data/shop';
import { ACHIEVEMENTS } from './data/achievements';
import { acceptOffer, counterOffer, declineOffer, apologize, tossFake, flipFake, fakeRoll } from './deals';
import { unitCost, maxAffordable, todayKey } from './math';
import { buySeasonItem, claimSeasonMission } from './season';
import { acceptTrade, postWanted } from './trades';
import { setSeasonOverride, SEASON_BY_ID } from './data/seasons';
import { CONFIG } from '../config';
import { AD_RULES, type AdPlacement, type MonetizationProvider } from '../monetization/provider';

export type TabId = 'hunt' | 'stores' | 'deals' | 'shelf' | 'boost' | 'shop';

/** Sub-view of the Shelf tab a toast or deep link can open. */
export type ShelfView = 'all' | 'squish' | 'doh' | 'sets' | 'trades' | 'season';

export interface Toast {
  id: number;
  text: string;
  icon?: string;
  kind?: 'info' | 'good' | 'bad' | 'rare';
  /** Tapping the toast jumps to this tab. */
  tab?: TabId;
  /** With tab 'shelf': the Shelf sub-view to open. */
  view?: ShelfView;
  /** Runs on tap instead of a tab switch (e.g. reload for a new version). */
  action?: () => void;
}

export type BuyAmount = 1 | 10 | 100 | 'max';

interface GameStore {
  s: GameState;
  now: number;
  toasts: Toast[];
  lastPulls: PullView[] | null;
  huntMeter: number; // 0..1, fills with taps, grants a free pull
  run: RestockRun | null;
  runResult: { items: PullView[]; fakes: number; cash: number; heat: number; banned: boolean; grabbed: number; tokens: number } | null;
  provider: MonetizationProvider | null;
  buyAmount: BuyAmount;

  setProvider: (p: MonetizationProvider) => void;
  load: () => Promise<void>;
  save: () => void;
  /** Replace the state with a save fetched from the cloud (after a conflict check). */
  adoptSave: (json: string) => void;
  /** Pull the cloud save on boot and adopt it if it has more play time. */
  cloudPull: () => Promise<void>;
  /** Push the local save; adopts the server copy on a conflict. */
  cloudPush: () => Promise<void>;
  /** Apply purchases recorded by the server webhook that this device has not seen. */
  cloudClaimGrants: () => Promise<number>;
  /** Poll for grants after an out-of-app (web) checkout. */
  watchGrants: () => void;
  /** Delete everything on the server for this device (privacy policy promise). */
  cloudDelete: () => Promise<boolean>;
  setHandle: (h: string) => void;
  setTutorialChoice: (c: GameState['tutorialChoice']) => void;
  replayTutorial: () => void;
  splashDone: boolean;
  dismissSplash: () => void;
  reset: () => void;
  exportSave: () => string;
  importSave: (json: string) => boolean;
  frame: (now: number) => void;

  tap: () => void;
  buyUnits: (storeId: string) => void;
  setBuyAmount: (a: BuyAmount) => void;
  startStore: (storeId: string) => void;
  hireManager: (storeId: string) => void;
  buyUpgrade: (id: string) => void;
  pull: (count: 1 | 10, free?: boolean) => void;
  sellDupe: (shelfKey: string) => void;
  acceptTradeOffer: (id: number) => void;
  postWantedAd: (itemId: string | null) => void;
  doPrestige: (cityId: string) => Promise<void>;
  openRelocate: () => void;
  closeRelocate: () => void;
  relocating: boolean;
  /** Top leaderboard handles (not yours), refreshed with the cloud pull; used for Con Weekend line flavor. */
  onlineRivals: string[];
  /** Leaderboard snapshot for the Con Weekend goal card: top rows and your rank. */
  onlineBoard: { top: { name: string; score: number; you: boolean }[]; yourRank: number | null } | null;
  tabRequest: TabId | null;
  /** Pending Shelf sub-view, consumed by ShelfTab once it mounts or sees it. */
  shelfViewRequest: ShelfView | null;
  requestTab: (t: TabId | null, view?: ShelfView) => void;
  clearShelfView: () => void;
  /** When remote config was last fetched (0 = never). */
  remoteFetchedAt: number;
  /** Fetch live-ops dials; `force` skips the staleness check. */
  refreshRemoteConfig: (force?: boolean) => Promise<void>;
  dismissRemoteMessage: () => void;
  /** Share the weekly report via Web Share, else copy it to the clipboard. */
  shareReport: () => Promise<void>;
  /** Monday overlay with last week's numbers (null when not showing). */
  pendingReport: import('./sim').WeeklyReport | null;
  openReport: () => void;
  dismissReport: () => void;
  claimOfflineNormal: () => void;
  claimOfflineDouble: () => Promise<void>;
  watchAd: (placement: AdPlacement) => Promise<void>;
  claimMissionReward: (id: string) => void;
  claimDailyReward: () => void;
  claimComebackCrate: () => void;
  buySeasonItem: (itemId: string) => void;
  claimSeasonMission: (id: string) => void;
  claimPass: (tier: number, premium: boolean) => void;
  buyProduct: (productId: string) => Promise<void>;
  restorePurchases: () => Promise<void>;
  spendClout: (what: keyof typeof CLOUT_COSTS) => void;
  breakPiggy: () => void;
  dismissPulls: () => void;
  /** Close the season "what's new" card; it never shows again for that season. */
  dismissSeasonSplash: () => void;
  dismissPassRecap: () => void;
  restockStart: (storeId: string) => void;
  restockOpen: () => void;
  restockCamp: () => void;
  restockSkip: () => void;
  restockCampChoose: (idx: number) => void;
  restockPhone: (id: 'message' | 'intel' | 'nap') => void;
  restockGrab: () => void;
  restockChoose: (idx: number) => void;
  restockFinish: () => void;
  restockDismiss: () => void;
  setPricing: (p: Pricing) => void;
  dealAccept: (id: number) => void;
  dealCounter: (id: number) => void;
  dealDecline: (id: number) => void;
  apologize: () => void;
  fakeToss: (idx: number) => void;
  fakeFlip: (idx: number) => void;
  toast: (text: string, icon?: string, kind?: Toast['kind'], tab?: TabId, view?: ShelfView) => void;
  /** A sticky toast with a tap action; stays until tapped or dismissed. */
  toastAction: (text: string, icon: string, action: () => void) => void;
  /** "Not tonight" on the streak reminder nudge: hides it until tomorrow. */
  snoozeReminderNudge: () => void;
  /** Tap on a login-calendar day: says what that day pays, from the player's point in the cycle. */
  previewDailyReward: (day: number) => void;
  dismissToast: (id: number) => void;
  setSetting: <K extends keyof GameState['settings']>(k: K, v: GameState['settings'][K]) => void;
}

setSeasonOverride(CONFIG.forceSeason || null);
// Screenshot and capture scripts (?quiet=1) may drive the store directly.
if (CONFIG.quiet && typeof window !== 'undefined') (window as unknown as { __ss?: unknown }).__ss = () => useGame;
if (CONFIG.quiet && typeof window !== 'undefined') (window as unknown as { __ssRemote?: unknown }).__ssRemote = setRemoteConfig;

let toastSeq = 1;
let rand = Math.random;
let grantWatch: ReturnType<typeof setInterval> | null = null;

export const useGame = create<GameStore>((set, get) => {
  const mutate = (fn: (s: GameState) => void) => {
    const s = get().s;
    fn(s);
    set({ s: { ...s } });
  };
  const toast = (text: string, icon?: string, kind: Toast['kind'] = 'info', tab?: TabId, view?: ShelfView) => {
    const id = toastSeq++;
    set((st) => ({ toasts: [...st.toasts.slice(-4), { id, text, icon, kind, tab, view }] }));
    setTimeout(() => get().dismissToast(id), tab ? 6000 : 3500);
  };
  const track = (event: string, props?: Record<string, string | number | boolean>) => get().provider?.analytics.track(event, props);
  // Set-complete celebration: compare the finished set ids against the last check (once a second from frame()).
  // Null means "unknown" (fresh or replaced save): the first check only records, so loaded saves never re-celebrate.
  let knownSets: string[] | null = null;
  const forgetSets = () => { knownSets = null; };
  const celebrateSets = (s: GameState) => {
    if (knownSets === null) { knownSets = completedSets(s).map((x) => x.id); return; }
    const fresh = newlyCompletedSets(s, knownSets);
    if (fresh.length === 0) return;
    knownSets = completedSets(s).map((x) => x.id);
    bumpMission(s, 'sets', fresh.length);
    for (const line of setCompletionLines(fresh)) toast(line, '📚', 'rare', 'shelf', 'sets');
    sfx.achievement();
    fx({ kind: 'confetti', intensity: fresh.some((x) => x.variant === 'family') ? 4 : 2 });
    track('set_complete', { count: fresh.length, id: fresh[0].id });
  };

  /** Mission roll context: ad missions only when this platform can actually show a rewarded ad today. The web mock is always
   *  ready; on native the AdMob provider reports readiness, and a player at the daily cap gets no ad mission either. */
  const missionCtx = (s: GameState, now: number): MissionContext => {
    const p = get().provider;
    const capped = s.adsToday.date === todayKey(now) && s.adsToday.count >= AD_RULES.dailyRewardedCap;
    return { adsAvailable: !capped && (p ? p.ads.isReady('free_pull') : true), now };
  };

  const adAllowed = (s: GameState, placement: AdPlacement, now: number): string | null => {
    const today = todayKey(now);
    if (s.adsToday.date !== today) s.adsToday = { date: today, count: 0 };
    if (s.adsToday.count >= AD_RULES.dailyRewardedCap) return 'Daily boost limit reached. Come back tomorrow.';
    const until = s.adCooldowns[placement] ?? 0;
    if (until > now) return 'That boost is still cooling down.';
    return null;
  };

  const grantAdReward = (s: GameState, placement: AdPlacement, now: number) => {
    switch (placement) {
      case 'boost_2x':
        addBoost(s, 'ad_boost', 'x2 Video Boost', AD_RULES.rewards.boost_2x.mult, AD_RULES.rewards.boost_2x.seconds, now);
        toast('x2 profit for 4 hours!', '📺', 'good');
        break;
      case 'free_clout':
        s.clout += AD_RULES.rewards.free_clout;
        toast(`+${AD_RULES.rewards.free_clout} Clout`, '💠', 'good');
        break;
      case 'free_pull': {
        const m = computeModifiers(s, now);
        const it = pullItem(s, highestUnlockedStore(s), m.pullLuck, rand);
        set({ lastPulls: [it] });
        break;
      }
      case 'speed_up': {
        const amt = timeSkip(s, AD_RULES.rewards.speed_up.hours, now);
        toast(`Skipped 1 hour: +$${amt.toExponential(1)}`, '⏩', 'good');
        break;
      }
      case 'piggy_bonus': {
        const amount = s.piggy * AD_RULES.rewards.piggy_bonus.mult;
        s.piggy = 0;
        earn(s, amount);
        toast('Piggy bank smashed (+50%)!', '🐷', 'good');
        break;
      }
      default:
        break;
    }
  };

  return {
    s: initialState(),
    now: Date.now(),
    toasts: [],
    lastPulls: null,
    huntMeter: 0,
    run: null,
    runResult: null,
    relocating: false,
    onlineRivals: [],
    onlineBoard: null,
    tabRequest: null,
    shelfViewRequest: null,
    requestTab: (t, view) => set({ tabRequest: t, ...(view ? { shelfViewRequest: view } : {}) }),
    clearShelfView: () => set({ shelfViewRequest: null }),
    remoteFetchedAt: 0,
    pendingReport: null,
    provider: null,
    buyAmount: 1,

    setProvider: (p) => set({ provider: p }),

    load: async () => {
      const now = Date.now();
      let s: GameState;
      try {
        const raw = await storage.get(SAVE_KEY);
        s = raw ? deserialize(raw, now) : initialState(now);
      } catch {
        s = initialState(now);
      }
      forgetSets();
      applyOfflineOnLoad(s, now);
      rollMissions(s, now, rand, missionCtx(s, now));
      const reportDue = weeklyReportDue(s, now);
      // VIP daily clout stipend
      if (isVip(s, now)) {
        const key = `vip_${todayKey(now)}`;
        if (!s.iap.purchases[key]) {
          s.iap.purchases[key] = 1;
          s.clout += VIP.dailyClout;
        }
      }
      setSfxEnabled(s.settings.sfx);
      const report = reportDue ? (markReportShown(s, now), weeklyReport(s, now)) : null;
      const bestClout = report ? claimPersonalBest(s, now, report) : 0;
      set({ pendingReport: report, s, now });
      if (bestClout) toast(`Personal best week! +${PERSONAL_BEST_CLOUT} Clout`, '🏆', 'rare');
      track('session_start', { prestiges: s.stats.prestiges, cash: Math.round(s.cash) });
    },

    save: () => {
      void storage.set(SAVE_KEY, serialize(get().s));
    },

    cloudPull: async () => {
      if (!cloudEnabled()) return;
      const cs = await pullSave();
      const local = get().s;
      if (cs?.json && (cs.playSeconds ?? 0) > local.stats.playSeconds + 1) {
        get().adoptSave(cs.json);
        toast('Cloud save loaded', '☁️', 'good');
      }
      await get().refreshRemoteConfig(true);
      const lb = await fetchLeaderboard();
      if (lb) set({ onlineRivals: lb.top.filter((r) => !r.you && r.name && r.name !== 'Anonymous Scalper').slice(0, 5).map((r) => r.name), onlineBoard: { top: lb.top.map((r) => ({ name: r.name, score: r.score, you: r.you })), yourRank: lb.yourRank } });
    },
    refreshRemoteConfig: async (force = false) => {
      if (!cloudEnabled()) return;
      const now = Date.now();
      if (!force && !remoteRefreshDue(get().remoteFetchedAt, now)) return;
      set({ remoteFetchedAt: now });
      const cfg = await fetchRemoteConfig();
      if (cfg) setRemoteConfig(cfg as Partial<import('./sim').RemoteConfig>);
    },
    openReport: () => {
      const s = get().s, now = Date.now();
      markReportShown(s, now);
      const r = weeklyReport(s, now);
      const bestClout = claimPersonalBest(s, now, r);
      set({ s: { ...s }, pendingReport: r });
      if (bestClout) toast(`Personal best week! +${PERSONAL_BEST_CLOUT} Clout`, '🏆', 'rare');
      get().save();
    },
    dismissReport: () => set({ pendingReport: null }),
    shareReport: async () => {
      const s = get().s;
      const report = weeklyReport(s, Date.now());
      const text = weeklyReportText(report);
      const url = CONFIG.siteUrl;
      const nav = typeof navigator !== 'undefined' ? navigator : null;
      let file: File | null = null;
      try {
        const blob = await renderReportImage(report, s.settings.notation);
        if (blob) file = new File([blob], 'scalper-report.png', { type: 'image/png' });
      } catch { /* image is optional */ }
      try {
        if (nav?.share) {
          if (file && nav.canShare?.({ files: [file] })) { await nav.share({ text, url, files: [file] }); return; }
          await nav.share({ text, url });
          return;
        }
      } catch { /* user cancelled the share sheet */ return; }
      // No share sheet (desktop): save the image and copy the text.
      if (file && typeof document !== 'undefined') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file); a.download = file.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      }
      try { if (nav?.clipboard) { await nav.clipboard.writeText(`${text} ${url}`); toast(file ? 'Report image saved and text copied.' : 'Report copied. Paste it anywhere.', '📋', 'good'); return; } } catch { /* clipboard blocked */ }
      toast(file ? 'Report image saved.' : 'Sharing is not available here.', '📋', 'info');
    },
    dismissRemoteMessage: () => { const msg = remoteConfig().message.trim(); mutate((s) => { s.remoteMessageSeen = msg; }); get().save(); },
    cloudPush: async () => {
      if (!cloudEnabled()) return;
      const s = get().s;
      const r = await pushSave(serialize(s), s.stats.playSeconds, s.stats.lifetimeCashEarned);
      if (r && r !== 'ok' && r.json && (r.playSeconds ?? 0) > s.stats.playSeconds + 1) {
        get().adoptSave(r.json);
        toast('Newer cloud save found and loaded', '☁️', 'info');
      }
      if (s.conWeek.units > 0) void submitScore(s.conWeek.units, s.handle || 'Anonymous Scalper');
    },
    cloudDelete: async () => {
      if (!cloudEnabled()) return false;
      const ok = await deleteCloudData();
      toast(ok ? 'Cloud data deleted' : 'Could not reach the server', ok ? '🗑️' : '❌', ok ? 'good' : 'bad');
      return ok;
    },
    cloudClaimGrants: async () => {
      if (!cloudEnabled()) return 0;
      const g = await fetchGrants();
      if (!g) return 0;
      const s = get().s;
      const now = Date.now();
      const claimed: Grant[] = [];
      for (const grant of g.grants) if (await claimGrant(grant.id)) claimed.push(grant);
      const { applied, revoked } = applyGrants(s, claimed, g.entitlements, g.revoked ?? [], now);
      if (applied) toast(`${applied} purchase${applied > 1 ? 's' : ''} restored from your account`, '🔁', 'good');
      if (revoked) toast(`${revoked} refunded or cancelled purchase${revoked > 1 ? 's were' : ' was'} removed from this account.`, '↩️', 'info');
      set({ s: { ...s } });
      get().save();
      return applied;
    },

    // After a web checkout opens in another tab, poll the grant endpoint for a few minutes so the
    // purchase lands without a reload. Stops on the first applied grant or when the window runs out.
    watchGrants: () => {
      if (grantWatch || !cloudEnabled()) return;
      let left = 36;
      grantWatch = setInterval(() => {
        void get().cloudClaimGrants().then((n) => {
          if ((n > 0 || --left <= 0) && grantWatch) { clearInterval(grantWatch); grantWatch = null; }
        });
      }, 5000);
    },
    setHandle: (h) => mutate((s) => { s.handle = h.slice(0, 24); }),
    setTutorialChoice: (c) => { mutate((s) => { s.tutorialChoice = c; }); get().save(); },
    replayTutorial: () => { mutate((s) => { s.tutorialDone = []; s.tutorialChoice = 'on'; }); get().requestTab('hunt'); },
    splashDone: false,
    dismissSplash: () => set({ splashDone: true }),

    adoptSave: (json) => {
      const now = Date.now();
      const s = deserialize(json, now);
      forgetSets();
      applyOfflineOnLoad(s, now);
      rollMissions(s, now, rand, missionCtx(s, now));
      set({ s, now });
      get().save();
    },

    reset: () => {
      const s = initialState();
      forgetSets();
      rollMissions(s, Date.now(), rand, missionCtx(s, Date.now()));
      set({ s, lastPulls: null, huntMeter: 0 });
      get().save();
    },

    exportSave: () => btoa(unescape(encodeURIComponent(serialize(get().s)))),
    importSave: (b64) => {
      try {
        const json = decodeURIComponent(escape(atob(b64.trim())));
        const s = deserialize(json);
        forgetSets();
        applyOfflineOnLoad(s, Date.now());
        set({ s });
        get().save();
        return true;
      } catch {
        return false;
      }
    },

    frame: (now) => {
      const st = get();
      const dt = Math.min(5, (now - st.now) / 1000); // clamp huge gaps (tab sleep) to avoid spikes
      if (dt <= 0) return;
      const s = st.s;
      const res = tick(s, dt, now, rand);
      if (st.run && (st.run.phase === 'doors' || st.run.phase === 'camp')) {
        const run = { ...st.run };
        if (run.phase === 'camp') { const before = run.phase; tickCamp(run, dt, rand); if (before !== run.phase) { sfx.doors(); fx({ kind: 'shake' }); } }
        else tickRun(run, dt, rand);
        set({ run });
      }
      if (res.eventStarted) {
        const kinds: Record<MarketEventKind, string> = { drop: '🔥', viral: '📱', holiday: '🎄', restock: '🌊', crackdown: '🚫' };
        toast(`Market event: ${res.eventStarted.toUpperCase()}`, kinds[res.eventStarted], res.eventStarted === 'restock' || res.eventStarted === 'crackdown' ? 'bad' : 'good');
      }
      if (res.offerArrived) { toast(`${res.offerArrived.buyer} messaged you about your ${ITEM_BY_ID[res.offerArrived.itemId]?.name ?? 'listing'}. Tap to open Messages.`, '💬', 'info', 'deals'); sfx.message(); }
      if (res.seasonStarted) { const sd = SEASON_BY_ID[res.seasonStarted]; toast(`${sd.name} has started! Seasonal items drop now.`, sd.icon, 'good', 'hunt'); }
      if (res.seasonEnded) { const sd = SEASON_BY_ID[res.seasonEnded.id]; toast(`${sd.name} is over. Leftover ${sd.tokenName} became ${res.seasonEnded.clout} Clout.`, sd.icon, 'info'); }
      if (res.passSeasonStarted) toast(`Hustle Pass Season ${res.passSeasonStarted} has started. Tiers reset, premium is per season.`, '🎫', 'info', 'shop');
      if (res.calledOut) { toast('CALLED OUT. The group posted your listings. Profit x0.4 for 3 min.', '📸', 'bad'); sfx.calledOut(); fx({ kind: 'shake' }); fx({ kind: 'flash', color: '#ff6b6b' }); }
      for (const id of res.tutorialDone) { const t = TUTORIAL.find((x) => x.id === id); toast(`Tutorial: ${t?.text} (+${t?.clout} Clout)`, '✅', 'good'); sfx.achievement(); }
      for (const id of res.overtook) { const r = RANKED_RIVALS.find((x) => x.id === id); toast(`You passed ${r?.name} in the local rankings! +${r?.clout} Clout`, r?.icon ?? '🏆', 'rare'); sfx.rare(); fx({ kind: 'confetti', intensity: 1 }); }
      for (const id of res.achievementsUnlocked) {
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        if (id.startsWith('a_shelf')) {
          // collection milestone: bigger moment than a plain achievement, and it points at the Shelf
          const pct = id.slice('a_shelf'.length);
          toast(`Collection milestone: ${a?.name ?? id}! ${pct}% of every slot. +${a?.clout ?? 0} Clout`, a?.icon ?? '🗄️', 'rare', 'shelf');
          fx({ kind: 'confetti', intensity: pct === '100' ? 4 : 2 });
          sfx.haul();
          continue;
        }
        toast(`Achievement: ${a?.name ?? id} (+${a?.clout ?? 0} Clout)`, a?.icon ?? '🏅', 'rare');
        sfx.achievement();
      }
      if (Math.floor(now / 1000) !== Math.floor(st.now / 1000)) {
        celebrateSets(s);
        // The day rolled over while the app stayed open: fresh missions without a reload.
        if (s.missionsDate !== todayKey(now)) { rollMissions(s, now, rand, missionCtx(s, now)); toast('New daily missions are in.', '📋', 'info', 'hunt'); }
        const lucky = luckyHour(now).active;
        if (lucky !== luckyHour(st.now).active) {
          if (lucky) { toast('🍀 Lucky Hour! Pull luck is way up for the next 60 minutes.', '🍀', 'rare', 'shelf'); fx({ kind: 'confetti', intensity: 1 }); }
          else toast('Lucky Hour is over. Tomorrow\'s time is on the Shelf tab.', '🍀', 'info', 'shelf');
        }
      }
      set({ s: { ...s }, now });
    },

    tap: () => {
      const st = get();
      const now = st.now;
      const s = st.s;
      const m = computeModifiers(s, now);
      earn(s, tapValue(s, m));
      sfx.tap();
      s.stats.taps += 1;
      bumpMission(s, 'taps', 1);
      let meter = st.huntMeter + 1 / 60;
      let pulls: PullView[] | null = null;
      if (meter >= 1) {
        meter = 0;
        pulls = [pullItem(s, highestUnlockedStore(s), m.pullLuck, rand)];
        pullFx(pulls);
      }
      set({ s: { ...s }, huntMeter: meter, ...(pulls ? { lastPulls: pulls } : {}) });
    },

    setBuyAmount: (a) => set({ buyAmount: a }),

    buyUnits: (storeId) => {
      const st = get();
      const s = st.s;
      if (!storeUnlocked(s, storeId)) return;
      const def = STORE_BY_ID[storeId];
      const ss = s.stores[storeId];
      const want = st.buyAmount === 'max' ? maxAffordable(def, ss.units, s.cash) : st.buyAmount;
      if (want <= 0) return;
      const cost = unitCost(def, ss.units, want);
      if (s.cash < cost) return;
      s.cash -= cost;
      ss.units += want;
      s.stats.unitsBought += want;
      bumpMission(s, 'unitsBought', want);
      sfx.buy();
      track('buy_units', { storeId, count: want });
      set({ s: { ...s } });
    },

    startStore: (storeId) => mutate((s) => { startCycle(s, storeId); }),

    hireManager: (storeId) => {
      const s = get().s;
      const mgr = MANAGER_BY_STORE[storeId];
      const ss = s.stores[storeId];
      if (!mgr || ss.manager || ss.units <= 0 || s.cash < mgr.cost) return;
      s.cash -= mgr.cost;
      ss.manager = true;
      if (ss.progress <= 0) ss.progress = 1e-6;
      toast(`${mgr.name} joined your crew. ${STORE_BY_ID[storeId].name} runs itself now.`, mgr.icon, 'good');
      sfx.manager();
      track('hire_manager', { storeId });
      set({ s: { ...s } });
    },

    buyUpgrade: (id) => {
      const s = get().s;
      const u = UPGRADE_BY_ID[id];
      if (!u || s.upgrades.includes(id)) return;
      if (u.requires && (s.stores[u.requires.storeId]?.units ?? 0) < u.requires.units) return;
      if (u.minPrestige && s.stats.prestiges < u.minPrestige) return;
      if (u.tier !== undefined) {
        const prev = UPGRADES_PREV(id);
        if (prev && !s.upgrades.includes(prev)) return;
      }
      const wallet = u.currency;
      if (s[wallet] < u.cost) return;
      s[wallet] -= u.cost;
      s.upgrades.push(id);
      if (u.heat) s.heat = Math.min(100, s.heat + u.heat);
      toast(u.heat ? `${u.name} (+${u.heat} heat)` : u.name, u.icon, u.heat ? 'bad' : 'good');
      if (u.heat) sfx.bad(); else sfx.buy();
      track('buy_upgrade', { id, currency: wallet });
      set({ s: { ...s } });
    },

    pull: (count, free = false) => {
      const st = get();
      const s = st.s;
      const cost = count === 10 ? CLOUT_COSTS.pull10 : CLOUT_COSTS.pull;
      if (!free) {
        if (s.clout < cost) { toast('Not enough Clout', '💠', 'bad'); return; }
        s.clout -= cost;
      }
      const m = computeModifiers(s, st.now);
      const results: PullView[] = [];
      const storeId = highestUnlockedStore(s);
      let fakes = 0;
      for (let i = 0; i < count; i++) {
        const p = pullItem(s, storeId, m.pullLuck, rand, st.now);
        if (fakeRoll(storeId, m, rand)) { unpull(s, p); s.fakes.push(p.item.id); fakes++; } // counterfeit: goes to the pile
        else results.push(p);
      }
      if (fakes) toast(`${fakes} of those were counterfeit. Check the Deals tab.`, '🔦', 'bad');
      pullFx(results);
      track('pull', { count, free, fakes });
      set({ s: { ...s }, lastPulls: results.length ? results : null }); // an all-counterfeit batch has nothing to reveal
    },

    postWantedAd: (itemId) => mutate((s) => {
      if (postWanted(s, itemId, Date.now())) toast(itemId ? 'Wanted post is up. A collector will come around, at a price.' : 'Wanted post taken down.', '📌', 'info');
    }),
    acceptTradeOffer: (id) => {
      const st = get();
      const got = acceptTrade(st.s, id);
      if (!got) { toast('That trade is gone', '🔄', 'bad'); return; }
      toast(`Traded for ${got.variant !== 'standard' ? got.variant + ' ' : ''}${got.item.name}`, '🔄', got.item.rarity === 'common' ? 'info' : 'rare');
      sfx.deal();
      track('deal', { action: 'trade_board' });
      set({ s: { ...st.s }, lastPulls: [got] });
      get().save();
    },
    sellDupe: (key) => {
      const st = get();
      const v = sellDuplicate(st.s, key, st.now);
      if (v > 0) toast('Duplicate flipped!', '💸', 'good');
      set({ s: { ...st.s } });
    },

    openRelocate: () => { const s = get().s; if (credForRun(s.stats.totalCashEarned) <= 0) return; if (!s.cityOffer) rollCityOffer(s, rand); set({ s: { ...s }, relocating: true }); },
    closeRelocate: () => set({ relocating: false }),
    doPrestige: async (cityId) => {
      const st = get();
      const s = st.s;
      const gained = credForRun(s.stats.totalCashEarned);
      if (gained <= 0) return;
      set({ relocating: false });
      const now = Date.now();
      // Interstitial on prestige is the one forced ad placement, gated by
      // Remove Ads / VIP and a minimum gap.
      const p = st.provider;
      if (p && interstitialDue(s, now, 'prestige')) {
        s.interstitialSeenAt = now;
        await p.ads.showInterstitial('interstitial_prestige');
      }
      sfx.truck();
      prestige(s, now, cityId);
      toast(`Moved to ${CITY_BY_ID[s.city]?.name ?? 'a new city'}! +${gained} Street Cred`, '🚚', 'rare');
      sfx.grail();
      fx({ kind: 'confetti', intensity: 3 });
      track('prestige', { gained, total: s.cred });
      set({ s: { ...s }, huntMeter: 0 });
      get().save();
    },

    claimOfflineNormal: () => mutate((s) => { claimOffline(s, 1); }),

    claimOfflineDouble: async () => {
      const st = get();
      const s = st.s;
      if (!s.pendingOffline) return;
      if (isAdFree(s, Date.now())) {
        claimOffline(s, 2);
        set({ s: { ...s } });
        return;
      }
      const p = st.provider;
      if (!p) { claimOffline(s, 1); set({ s: { ...s } }); return; }
      const r = await p.ads.showRewarded('offline_double');
      const cur = get().s;
      if (r.rewarded) {
        cur.stats.adsWatched += 1;
        bumpMission(cur, 'adsWatched', 1);
        claimOffline(cur, 2);
        track('ad_rewarded', { placement: 'offline_double' });
      } else {
        claimOffline(cur, 1);
      }
      set({ s: { ...cur } });
    },

    watchAd: async (placement) => {
      const st = get();
      const s = st.s;
      const now = Date.now();
      const blocked = adAllowed(s, placement, now);
      if (blocked) { toast(blocked, '⏳', 'bad'); return; }
      const p = st.provider;
      if (!p) return;
      // No-ads owners and VIPs claim rewarded placements instantly.
      // Ad-free owners, VIPs, and everyone while the remote ad kill switch is off: instant claim.
      let rewarded = isAdFree(s, now) || !remoteConfig().adsEnabled;
      if (!rewarded) {
        const r = await p.ads.showRewarded(placement);
        rewarded = r.rewarded;
        if (!rewarded) { toast('Video skipped. No reward.', '📺', 'bad'); return; }
      }
      const cur = get().s;
      cur.stats.adsWatched += 1;
      cur.adsToday.count += 1;
      bumpMission(cur, 'adsWatched', 1);
      cur.adCooldowns[placement] = now + AD_RULES.cooldownSeconds[placement] * 1000;
      grantAdReward(cur, placement, now);
      track('ad_rewarded', { placement });
      set({ s: { ...cur } });
    },

    claimMissionReward: (id) => mutate((s) => { if (claimMission(s, id)) toast('Mission complete!', '✅', 'good'); }),

    buySeasonItem: (itemId) => mutate((s) => {
      const it = buySeasonItem(s, itemId);
      if (it) { toast(`${it.name} is on the shelf`, '🎁', 'good'); sfx.rare(); }
      else toast('Not enough tokens yet', SEASON_BY_ID[s.season.id ?? '']?.tokenIcon ?? '🎟️', 'bad');
    }),
    claimSeasonMission: (id) => mutate((s) => { if (claimSeasonMission(s, id)) toast('Season mission complete!', '✅', 'good'); }),

    claimDailyReward: () => {
      const s = get().s;
      const r = claimDaily(s, Date.now(), rand);
      if (r) toast(r.shielded ? `Streak shield used. Day ${r.day}, streak intact.` : `Day ${r.day} reward claimed!`, r.shielded ? '🛡️' : '📅', 'good');
      if (r?.milestone) {
        toast(`${r.milestone.label}! Bonus: ${rewardLabel(r.milestone.reward)}`, '🏆', 'good');
        sfx.haul();
      }
      set({ s: { ...s }, ...(r?.pulled.length ? { lastPulls: r.pulled } : {}) });
    },
    claimComebackCrate: () => {
      const s = get().s;
      const pulled = claimComeback(s, Date.now(), rand);
      toast('Welcome back. The crew kept your spot.', '📦', 'good');
      sfx.rare();
      set({ s: { ...s }, lastPulls: pulled.length ? pulled : null });
      get().save();
    },

    claimPass: (tier, premium) => {
      const s = get().s;
      const pulled = claimPassTier(s, tier, premium, Date.now());
      if (pulled && pulled.length) set({ lastPulls: pulled });
      if (pulled) toast(`Tier ${tier} claimed`, '🎫', 'good');
      set({ s: { ...s } });
    },

    buyProduct: async (productId) => {
      const st = get();
      const p = st.provider;
      const prod = PRODUCTS.find((x) => x.id === productId);
      if (!p || !prod) return;
      const r = await p.iap.purchase(productId);
      if (!r.ok) {
        if (r.reason === 'pending') {
          track('iap_pending', { productId });
          toast('Finish checkout in the new tab. Your purchase lands here on its own within a minute.', '🔒', 'info');
          get().watchGrants();
          return;
        }
        track('iap_cancel', { productId });
        return;
      }
      const s = get().s;
      const now = Date.now();
      s.iap.purchases[productId] = (s.iap.purchases[productId] ?? 0) + 1;
      applyProduct(s, prod.id, now);
      track('iap_purchase', { productId, usd: prod.priceUsd });
      toast(`Purchased ${prod.name}`, prod.icon, 'rare');
      set({ s: { ...s } });
      get().save();
    },

    restorePurchases: async () => {
      const p = get().provider;
      if (!p) return;
      const ids = await p.iap.restore();
      const s = get().s;
      for (const id of ids) applyProduct(s, id, Date.now());
      set({ s: { ...s } });
      const fromCloud = await get().cloudClaimGrants();
      if (fromCloud === 0 || !ids.length) toast(ids.length ? 'Purchases restored' : fromCloud ? 'Purchases restored' : 'Nothing to restore', '🔁');
    },

    spendClout: (what) => {
      const st = get();
      const s = st.s;
      const now = st.now;
      const cost = CLOUT_COSTS[what];
      if (s.clout < cost) { toast('Not enough Clout', '💠', 'bad'); return; }
      switch (what) {
        case 'timeSkip1h': s.clout -= cost; timeSkip(s, 1, now); toast('Skipped 1 hour', '⏩', 'good'); break;
        case 'timeSkip8h': s.clout -= cost; timeSkip(s, 8, now); toast('Skipped 8 hours', '⏩', 'good'); break;
        case 'boost2x4h': s.clout -= cost; addBoost(s, 'clout_boost', 'x2 Clout Boost', 2, 4 * 3600, now); toast('x2 for 4 hours', '🚀', 'good'); break;
        default: return;
      }
      track('clout_spend', { what, cost });
      set({ s: { ...s } });
    },

    breakPiggy: () => {
      const s = get().s;
      if (s.piggy <= 0) return;
      if (s.clout < CLOUT_COSTS.piggyBreak) { toast('Not enough Clout', '💠', 'bad'); return; }
      s.clout -= CLOUT_COSTS.piggyBreak;
      const amt = s.piggy;
      s.piggy = 0;
      earn(s, amt);
      toast('Piggy bank smashed!', '🐷', 'good');
      set({ s: { ...s } });
    },

    dismissPulls: () => set({ lastPulls: null }),
    restockStart: (storeId) => {
      const st = get();
      const now = Date.now();
      const m = computeModifiers(st.s, now);
      const run = startRun(st.s, storeId, m, now, rand, st.onlineRivals);
      if (!run) { toast('No restock yet. Check the cooldown.', '⏳', 'bad'); return; }
      track('restock_start', { storeId });
      set({ run, runResult: null });
    },
    restockOpen: () => { const r = get().run; if (!r) return; const run = { ...r }; openDoors(run); sfx.doors(); fx({ kind: 'shake' }); set({ run }); },
    restockCamp: () => { const r = get().run; if (!r) return; const run = { ...r }; chooseCamp(run); set({ run }); },
    restockSkip: () => { const r = get().run; if (!r) return; const run = { ...r }; chooseSkip(run); sfx.doors(); fx({ kind: 'shake' }); set({ run }); },
    restockCampChoose: (idx) => {
      const st = get();
      if (!st.run) return;
      const run = { ...st.run };
      const msg = campChoose(st.s, run, idx, rand);
      if (msg) toast(msg, '⛺', 'info');
      set({ run, s: { ...st.s } });
    },
    restockPhone: (id) => {
      const st = get();
      if (!st.run) return;
      const run = { ...st.run };
      const msg = phoneAction(st.s, run, id, rand);
      if (msg) toast(msg, '📱', 'info');
      set({ run, s: { ...st.s } });
    },
    restockGrab: () => {
      const st = get();
      if (!st.run) return;
      const m = computeModifiers(st.s, st.now);
      const run = { ...st.run };
      if (grab(run, m.tapPower)) sfx.secured(); else sfx.grab();
      if (st.s.settings.haptics) haptic.light();
      set({ run });
    },
    restockChoose: (idx) => {
      const r = get().run;
      if (!r) return;
      const run = { ...r };
      const msg = choose(run, idx, rand);
      if (msg) toast(msg, '💬', run.banned ? 'bad' : 'info');
      set({ run });
    },
    restockFinish: () => {
      const st = get();
      if (!st.run || st.run.phase !== 'done') return;
      const s = st.s;
      const res = finishRun(s, st.run, Date.now(), rand);
      if (res.banned) { sfx.bad(); fx({ kind: 'shake' }); } else { sfx.haul(); pullFx(res.items); }
      track('restock_done', { storeId: st.run.storeId, grabbed: st.run.grabbed, banned: res.banned });
      set({ s: { ...s }, run: null, runResult: { ...res, grabbed: st.run.grabbed } });
      get().save();
    },
    dismissPassRecap: () => { mutate((s) => { s.pendingPassRecap = null; }); get().save(); },
    dismissSeasonSplash: () => { mutate((s) => { if (s.season.id && !s.seasonSplashSeen.includes(s.season.id)) s.seasonSplashSeen.push(s.season.id); }); get().save(); },
    restockDismiss: () => {
      const st = get();
      set({ runResult: null });
      // The second forced ad placement: after the haul screen, gated like the prestige one.
      const now = Date.now();
      if (st.provider && interstitialDue(st.s, now, 'restock')) {
        st.s.interstitialSeenAt = now;
        set({ s: { ...st.s } });
        void st.provider.ads.showInterstitial('interstitial_restock');
      }
    },
    setPricing: (p) => mutate((s) => { s.pricing = p; }),
    dealAccept: (id) => {
      const st = get();
      const r = acceptOffer(st.s, id, Date.now(), rand);
      if (r) { toast(r.text, r.icon, r.kind); if (r.kind === 'good') sfx.deal(); else if (r.kind === 'bad') (r.text.includes('Chargeback') ? sfx.scam() : sfx.bad()); }
      track('deal', { action: 'accept' });
      set({ s: { ...st.s }, ...(r?.item ? { lastPulls: [r.item] } : {}) });
    },
    dealCounter: (id) => {
      const st = get();
      const r = counterOffer(st.s, id, Date.now(), rand);
      if (r) { toast(r.text, r.icon, r.kind); if (r.kind === 'good') sfx.deal(); else if (r.kind === 'bad') sfx.bad(); else sfx.counter(); }
      track('deal', { action: 'counter' });
      set({ s: { ...st.s }, ...(r?.item ? { lastPulls: [r.item] } : {}) });
    },
    dealDecline: (id) => { sfx.decline(); mutate((s) => { const r = declineOffer(s, id); if (r) toast(r.text, r.icon, r.kind); }) },
    apologize: () => mutate((s) => { if (apologize(s)) toast('Apology video posted. Heat reset.', '📝', 'good'); else toast('Not enough Clout', '💠', 'bad'); }),
    fakeToss: (idx) => mutate((s) => { tossFake(s, idx); toast('Tossed. Integrity intact.', '🗑️'); }),
    fakeFlip: (idx) => mutate((s) => { const v = flipFake(s, idx, Date.now()); if (v > 0) toast('Sold a fake as real. +8 heat.', '😬', 'bad'); }),
    toast,
    snoozeReminderNudge: () => { mutate((s) => { s.reminderNudgeSnoozedOn = todayKey(get().now); }); get().save(); },
    previewDailyReward: (day) => {
      const st = get();
      const entry = dailyCalendar(st.s, st.now).find((d) => d.day === day);
      if (!entry) return;
      const when = entry.state === 'claimed' ? 'claimed this cycle' : entry.state === 'today' ? (dailyAvailable(st.s, st.now) ? 'waiting for you today' : 'claimed today') : `in ${day - dailyCalendar(st.s, st.now).findIndex((d) => d.state === 'today') - 1} day${day - dailyCalendar(st.s, st.now).findIndex((d) => d.state === 'today') - 1 === 1 ? '' : 's'}`;
      toast(`Day ${day}: ${rewardLabel(entry.reward)}, ${when}.`, rewardIcon(entry.reward), 'info');
    },
    toastAction: (text, icon, action) => { const id = toastSeq++; set((st) => ({ toasts: [...st.toasts.slice(-4), { id, text, icon, kind: 'info', action }] })); },
    dismissToast: (id) => set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) })),
    setSetting: (k, v) => mutate((s) => { s.settings = { ...s.settings, [k]: v }; if (k === 'sfx') setSfxEnabled(Boolean(v)); }),
  };
});

/** Sound + confetti for a batch of pulled items, scaled to the best rarity. */
function pullFx(items: PullView[]): void {
  const order = ['common', 'uncommon', 'rare', 'ultra', 'select', 'grail', 'chase'];
  const best = items.reduce((m, p) => Math.max(m, order.indexOf(p.item.rarity) + (p.variant === 'standard' ? 0 : 1)), -1);
  if (best < 0) return;
  if (best >= 5) { sfx.grail(); fx({ kind: 'confetti', intensity: 4 }); fx({ kind: 'flash', color: '#ffe066' }); }
  else if (best >= 3) { sfx.rare(); fx({ kind: 'confetti', intensity: 2 }); }
  else if (best >= 2) { sfx.rare(); fx({ kind: 'confetti', intensity: 1 }); }
  else sfx.pull();
}

/** Previous tier upgrade id for tiered store upgrades. */
function UPGRADES_PREV(id: string): string | null {
  const m = id.match(/^(u_.+)_(\d)$/);
  if (!m) return null;
  const t = Number(m[2]);
  return t > 0 ? `${m[1]}_${t - 1}` : null;
}

/** Fold a grants response into the save. Claimed one-off grants apply their product; subscription grants only mark the
 *  transaction and leave the paid-through date to the entitlement list (so renewals never double-extend VIP); revoked
 *  grants undo their product once. Pure, so the sync can be tested without a network. */
export function applyGrants(s: GameState, claimed: Grant[], entitlements: GrantsResponse['entitlements'], revoked: NonNullable<GrantsResponse['revoked']>, now: number): { applied: number; revoked: number } {
  let applied = 0;
  for (const grant of claimed) {
    s.iap.purchases[`txn:${grant.id}`] = 1;
    if (grant.kind !== 'subscription') applyProduct(s, grant.product_id, now);
    applied += 1;
  }
  // Subscriptions: the server's expiry is the truth (renewals and cancellations made on other devices included).
  let vipFromServer = 0;
  for (const e of entitlements) {
    if (e.kind === 'subscription' && e.expires_at && e.product_id === 'ss_vip') vipFromServer = Math.max(vipFromServer, e.expires_at);
    if (e.product_id === 'ss_noads') s.iap.noAds = true;
    if (e.product_id === 'ss_pass') s.pass.premium = true;
  }
  if (vipFromServer) s.iap.vipUntil = Math.max(s.iap.vipUntil, vipFromServer);
  let undone = 0;
  for (const r of revoked) {
    if (s.iap.purchases[`rev:${r.id}`]) continue;
    s.iap.purchases[`rev:${r.id}`] = 1;
    revokeProduct(s, r.product_id, now);
    undone += 1;
  }
  return { applied, revoked: undone };
}

/** Undo a product after a refund or cancellation. Clout is clawed back down to zero; time-based perks end now; pulls and income already spent stay. */
export function revokeProduct(s: GameState, productId: string, now: number): void {
  const prod = PRODUCTS.find((x) => x.id === productId);
  if (!prod) return;
  if (prod.clout) s.clout = Math.max(0, s.clout - prod.clout);
  switch (prod.kind) {
    case 'noAds': s.iap.noAds = false; break;
    case 'starter': s.iap.starterPackBought = false; s.iap.adFreeUntil = Math.min(s.iap.adFreeUntil, now); break;
    case 'vip': s.iap.vipUntil = Math.min(s.iap.vipUntil, now); break;
    case 'pass': {
      const m = /^ss_pass_s(\d+)$/.exec(prod.id);
      const season = m ? Number(m[1]) : 1;
      s.pass.premiumSeasons = s.pass.premiumSeasons.filter((n) => n !== season);
      if (season === s.pass.season) s.pass.premium = false;
      break;
    }
    default: break;
  }
  s.iap.purchases[productId] = Math.max(0, (s.iap.purchases[productId] ?? 0) - 1);
}

export function applyProduct(s: GameState, productId: string, now: number): void {
  const prod = PRODUCTS.find((x) => x.id === productId);
  if (!prod) return;
  const rewards: Reward[] = [];
  if (prod.clout) rewards.push({ kind: 'clout', amount: prod.clout });
  if (prod.incomeHours) rewards.push({ kind: 'cash', minutesOfIncome: prod.incomeHours * 60 });
  if (prod.pulls) rewards.push({ kind: 'pulls', amount: prod.pulls });
  for (const r of rewards) grantReward(s, r, now, rand);
  switch (prod.kind) {
    case 'noAds': s.iap.noAds = true; break;
    case 'starter':
      s.iap.starterPackBought = true;
      s.iap.adFreeUntil = Math.max(s.iap.adFreeUntil, now + 7 * 86400_000);
      break;
    case 'vip': s.iap.vipUntil = Math.max(s.iap.vipUntil, now) + (prod.periodDays ?? 7) * 86400_000; break;
    case 'pass': {
      // ss_pass is season 1; ss_pass_s<N> is season N. A restored purchase for another season is remembered, not applied now.
      const m = /^ss_pass_s(\d+)$/.exec(prod.id);
      const season = m ? Number(m[1]) : 1;
      if (!s.pass.premiumSeasons.includes(season)) s.pass.premiumSeasons.push(season);
      if (season === s.pass.season) s.pass.premium = true;
      break;
    }
    default: break;
  }
}

export function setRng(fn: () => number): void {
  rand = fn;
}
