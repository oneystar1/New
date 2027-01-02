# Improvement backlog

The daily improvement cycle takes items from here first, oldest open
first, one per column: retention/content, polish/bug, launch readiness.
Mark done with the date. Add anything noticed during a cycle.

## Open

| # | Area | Item | Size | Added |
| --- | --- | --- | --- | --- |
| 140 | polish | Off-season teaser: count down in hours on the last day and link "remind me" straight to the reminders switch | tiny | 2027-01-02 |
| 141 | launch | Wide screenshots: regenerate automatically in CI after the smoke run so they never go stale (like the store shots step) | tiny | 2027-01-02 |
| 44 | launch | Landing page store badges: swap the "Coming to" placeholders for real App Store and Google Play links once the listings exist (public/press/index.html) | tiny | 2026-12-02 |

## Done

| # | Area | Item | Done |
| --- | --- | --- | --- |
| 97 | retention | Mission roll is context-aware (eligibleMissions): trade missions need an open board, dupe missions need a duplicate, Binder Day needs a set within three pieces, ad missions need ads available; falls back to the full pool when fewer than three qualify | 2026-12-21 |
| 98 | polish | Overlays are announced as dialogs (role=dialog, aria-modal) and the toast stack is a polite live region, so screen readers hear pulls, reports and milestones | 2026-12-21 |
| 99 | launch | Open Graph and Twitter card tags plus a canonical link on the game page itself (shared links show the title, blurb and OG card); preflight check | 2026-12-21 |
| 100 | launch | Mission roll reads live ad readiness from the provider (isReady) and skips ad missions at the daily rewarded cap; store test with a no-ads mock | 2026-12-22 |
| 103 | retention | Fourth season, Sellout Summer (Jul 1 to 21): six items with sprites, themed mission names, line flavor; year-walk test proves no season windows overlap | 2026-12-22 |
| 104 | polish | Linked toasts are keyboard-operable (focusable, Enter/Space activates, Escape dismisses) and daily missions refresh at midnight without a reload | 2026-12-22 |
| 101 | content | Sellout Summer camp scene weather: heat shimmer over the asphalt and a sprinkler sweeping the lot edge (`seasonWeather`, rain still wins) | 2026-12-23 |
| 102 | polish | Keyboard path: tab bar is a roving tablist (arrows wrap, Home/End), Escape closes the top overlay with its default non-ad action | 2026-12-23 |
| 107 | launch | Web purchases without an app store: Stripe Payment Links per product, signed `/v1/webhooks/stripe` into the grants table (per-invoice VIP renewals), pending-purchase toast and grant polling; off until links are configured | 2026-12-23 |
| 110 | retention | Pull pity timer: 15 pulls without a rare make the next one a guaranteed Rare or better; meter under the pull odds (`pityLeft`, `PITY_PULLS`) | 2026-12-24 |
| 111 | retention | Lucky Hour: one deterministic local daytime hour per day (`luckyHourFor`, same for everyone), +0.5 pull luck while on, Shelf card shows today's or tomorrow's time, toasts at start and end, native nudge 10 minutes before | 2026-12-25 |
| 112 | retention | Lucky Hour header banner (countdown within the hour before, time left while on, tap to Shelf), web notification 10 minutes before where permission exists, and the Golden Hour mission (3 pulls during Lucky Hour, offered only while it is still ahead or on today) | 2026-12-26 |
| 116 | polish | Rotating header strip no longer announces every 5 seconds: it is a labelled group, not a live region; streak and Lucky Hour banners are buttons | 2026-12-26 |
| 113 | launch | Subscription grants no longer double-extend VIP: claimed subscription grants mark the transaction and defer to the server entitlement expiry (`applyGrants`, pure and tested) | 2026-12-26 |
| 115 | retention | Weekly report says how many pulls landed in Lucky Hour (`DayLog.luckyPulls`, `WeeklyReport.luckyPulls`) | 2026-12-27 |
| 114 | polish | Header banner strip pauses while hovered or focused and has previous/next buttons (`stripIndex`) | 2026-12-27 |
| 117 | launch | `npm run store:metadata` turns `docs/store-listing.md` into fastlane deliver metadata with Apple limit checks; `fastlane ios metadata` uploads it without a build; preflight checks both | 2026-12-27 |
| 120 | retention | Seven-day login calendar under the daily card on the Hunt tab: claimed, today and upcoming days with reward icons (`dailyCalendar`, `rewardIcon`) | 2026-12-28 |
| 119 | polish | Weekly report compares Lucky Hour pulls with the week before (arrow and personal-best line) | 2026-12-28 |
| 118 | launch | `npm run store:metadata` also writes `fastlane/metadata/android/en-US` from `docs/play-listing.md` with Play Console limit checks; preflight covers both | 2026-12-28 |
| 121 | retention | Login calendar days are buttons: tap previews the reward and when it lands in a toast (`previewDailyReward`); the check pops in when today is claimed | 2026-12-29 |
| 123 | polish | Touch targets: small buttons are at least 34px tall and the header strip arrows 32px wide (sweep found two 27px shop buttons) | 2026-12-29 |
| 122 | launch | Android workflow: Play upload carries release notes from `docs/play-listing.md`, and an opt-in `fastlane supply` step (variable `SS_PLAY_UPLOAD_LISTING=true`) pushes the listing text | 2026-12-29 |
| 125 | retention | "Come back tomorrow for X" under the login calendar once today is claimed (`nextDailyReward`) | 2026-12-30 |
| 124 | polish | `npm run smoke:a11y` sweeps the header, every tab and the report, haul, restock and relocate overlays for controls under 28px, unnamed controls, images without alt and heading jumps; runs in CI | 2026-12-30 |
| 126 | launch | App Review notes live in `docs/store-listing.md` and generate into `fastlane/metadata/review_information/notes.txt`; contact files are gitignored for the user to add | 2026-12-30 |
| 129 | retention | Evening streak-risk line under the login calendar names the shield state (`streakRiskLine`) | 2026-12-31 |
| 128 | polish | Accessibility sweep checks colour contrast of text under 14px (4.5:1); shop badges went from white-on-red 2.78:1 to dark-on-red 6.5:1 | 2026-12-31 |
| 131 | launch | iOS workflow: TestFlight "What to test" comes from the listing doc's What's New, and an opt-in `fastlane ios metadata` step (variable `SS_ASC_UPLOAD_LISTING=true`) pushes listing text and review notes | 2026-12-31 |
| 133 | retention | One-tap "Remind me at 8pm" on the evening streak line when reminders are off: asks permission and switches reminders on | 2027-01-01 |
| 132 | polish | Accessibility sweep checks contrast for all text: 4.5:1, or 3:1 for large text (24px+, or bold 18.66px+) | 2027-01-01 |
| 134 | launch | Web manifest has id, scope, lang, categories, six install-UI screenshots and three shortcuts (Hunt, Shelf, Messages) that open via `?tab=`; preflight checks both | 2027-01-01 |
| 137 | retention | "Not tonight" beside the one-tap reminder hides the nudge until tomorrow (`reminderNudgeSnoozedOn`, `reminderNudgeVisible`) | 2027-01-02 |
| 138 | polish | Off-season, the Hunt tab's season slot teases the next season: name, days until it starts, blurb and a reminders hint (`nextSeasonStart`) | 2027-01-02 |
| 136 | launch | Three 1280x720 wide screenshots (`npm run shots:wide`) composed from smoke captures, listed in the manifest with `form_factor: wide`; preflight checks both form factors exist | 2027-01-02 |
| 109 | polish | Haul screen says when the pity timer paid out (`PullView.pity`) | 2026-12-25 |
| 108 | launch | RevenueCat refunds revoke: grants carry the original transaction id as `ref`; CANCELLATION by customer support and early EXPIRATION revoke still-active grants, plain unsubscribe keeps access | 2026-12-25 |
| 106 | polish | Escape in gameplay overlays: haul screen and the done phase of a restock close, relocate sheet closes; live camp and doors phases ignore it | 2026-12-24 |
| 105 | launch | Stripe refunds and cancellations revoke web grants (`charge.refunded` full refunds by payment intent or invoice, `customer.subscription.deleted` by subscription); `/v1/grants` reports revoked grants and the client takes the product back once; schema migration adds `ref`/`revoked_at` | 2026-12-24 |
| 95 | retention | Daily mission pool 13 → 19: trades (Fair Swap, Swap Meet), duplicate flips (Clear the Pile, Liquidation Sale), any set (Binder Day), 500 taps; new counters trades/dupes/sets wired in acceptTrade, sellDuplicate and the set celebration | 2026-12-20 |
| 94 | polish | Three or more sets finishing at once collapse into one toast ("4 sets complete: A, B, C +1 more. +29% profit") so the milestone toast is not pushed off the stack | 2026-12-20 |
| 96 | launch | iPhone-only and portrait-only store builds: fastlane sets TARGETED_DEVICE_FAMILY=1 and portrait orientations, ios-plist.sh writes UISupportedInterfaceOrientations, android-manifest.sh sets screenOrientation=portrait (no iPad screenshots or rotation review) | 2026-12-20 |
| 91 | retention | Milestone progress bar under the Shelf header line (accessible progressbar, spans the current milestone band) and a dedicated milestone toast with confetti that opens the Shelf | 2026-12-19 |
| 92 | polish | Bug: the service worker intercepted every GET including /v1/ API calls and third-party scripts, and offline it answered failed API calls with index.html; now same-origin only, API skipped, hashed assets cache-first, shell network-first (cache v3, vm-tested) | 2026-12-19 |
| 93 | launch | Update flow for the web build: when a new deploy's service worker activates in an open tab, a sticky toast offers "New version ready. Tap to reload" (saves first); hourly update check for long idle sessions | 2026-12-19 |
| 89 | retention | Collection milestones: 10/25/50/75/100% of all shelf slots pay 10/25/60/120/300 Clout as achievements; the Shelf header shows percent collected and slots to the next milestone (shelfCompletion) | 2026-12-18 |
| 88 | polish | Confetti and screen shake skip under prefers-reduced-motion; the fx canvas is hidden by CSS too | 2026-12-18 |
| 90 | launch | Client crash reporting: uncaught errors, unhandled rejections and React render crashes post client_error events (capped at 5 per session, de-duplicated); an error boundary shows a reload card instead of a white screen; admin stats and the dashboard list crash counts and top messages | 2026-12-18 |
| 86 | retention | Season missions are named per season (Squishy Hearts and Globoween had Christmas names): SEASON_MISSION_NAMES + seasonMissionDef, ids and targets unchanged | 2026-12-17 |
| 85 | polish | Emoji-only buttons on Hunt (camp, daily), Shop (pass tiers) and Boost (view switcher) have aria-labels, the switcher has aria-pressed and tooltips | 2026-12-17 |
| 87 | launch | Web install: Settings offers "Install app" (captured beforeinstallprompt on Chrome/Edge/Android, Share-sheet steps on iOS Safari, hidden when native or already installed) | 2026-12-17 |
| 82 | retention | Set-complete toast opens the Shelf's Sets view directly: requestTab carries an optional Shelf sub-view (shelfViewRequest), consumed once by ShelfTab | 2026-12-16 |
| 83 | polish | Shelf filter buttons (emoji only) now have spoken names, aria-pressed and a tooltip: All items, Squishies, Globs, Sets, Trade board (with open count), Season shop (with season name) | 2026-12-16 |
| 84 | launch | iOS marketing version set from VITE_APP_VERSION (0.1.N, the number Settings shows) instead of Capacitor's default 1.0; TestFlight notes come from the commit message; preflight check | 2026-12-16 |
| 79 | retention | Set completion celebration: when any set finishes (pull, trade, season buy, daily) a toast names the set and its bonus, confetti and the achievement sting play; checked once a second, loaded saves never re-celebrate (newlyCompletedSets) | 2026-12-15 |
| 80 | polish | Bug: a Pull x10 where every pull was counterfeit opened an empty "Found one!" overlay; now no overlay, only the counterfeit toast | 2026-12-15 |
| 81 | launch | Branded 404 page for the Pages site (public/404.html, absolute links, noindex, preflight check) | 2026-12-15 |
| 69 | launch | Family word "Doh" replaced by "Globs" everywhere a player sees it (Every Glob, Globlidays, Globoween, Dollar Glob Stop, five item names, Glob Dealer, store copy, press page, art assets); ids unchanged; preflight guard added | 2026-12-15 |
| 76 | retention | Shelf "Almost there" card: the two unfinished started sets with the fewest pieces missing, tap opens the Sets view (nearestSets) | 2026-12-14 |
| 77 | polish | Tour bubble no longer hides the last card: body.coach-open adds bottom padding to the main scroll while the bubble is expanded | 2026-12-14 |
| 78 | launch | Service worker cache renamed (purges pre-rename caches on next visit); App Review notes cover local notifications and the Reminders switch; What's New text | 2026-12-14 |
| 73 | retention | Settings → Reminders switch: shows the OS/browser permission state, asks once from a tap, turns all local reminders off; web players can now opt in | 2026-12-13 |
| 74 | polish | Settings rows regrouped (sound, haptics, reminders, format, tour); stale "iCloud key-value" copy replaced | 2026-12-13 |
| 75 | launch | Privacy policy section and support FAQ on local notifications (App Review asks what they are for and how to stop them) | 2026-12-13 |
| 70 | retention | Streak reminder notification at 8pm local when a 2+ day streak is unclaimed (Capacitor LocalNotifications; web Notification where already granted) | 2026-12-12 |
| 71 | polish | Streak banner is keyboard-accessible (role button, Enter/Space); splash and page description use the one tagline | 2026-12-12 |
| 72 | launch | Preflight check that the old title never returns in player-facing files; launch-plan naming item closed | 2026-12-12 |
| 66 | launch | Retitled the game to Camp the Line (user decision 2026-12-12): app, pages, manifest, bundle id, fastlane, workflows, docs, icons, OG card, feature graphic, trailer end card | 2026-12-12 |
| 65 | launch | Rename the Doh family items that copy real NeeDoh product names (Gumdrop, Groovy Glob, Nice Kube, Nice Ice Baby, Shaggy Doh, Ripplez and the rest listed in docs/naming.md), plus Taba Pillow Squish, the Smusher items and Laffy Snack Nana; keep ids, change display names and blurbs | 2026-12-11 |
| 67 | polish | Store screenshots: the tutorial step card ("Step 3 of 8") shows at the bottom of the Hustle capture; dismiss the tour in tests/smoke.mjs before the listing captures | 2026-12-11 |
| 68 | retention | Streak-at-risk banner: from 6pm local, an unclaimed daily with a 2+ day streak shows a red header banner that opens the Hunt tab | 2026-12-11 |
| 64 | launch | Store listing: regenerate the six framed screenshots after the report card and header strip changes (npm run shots:store) | 2026-12-10 |
| 63 | polish | Report image: the verdict wraps to two lines and pushes the best line close to the tiles on long verdicts; shrink the verdict font when it wraps | 2026-12-10 |
| 62 | retention | Personal best: award 5 Clout the first time each week a best line appears, with a toast | 2026-12-10 |
| 39 | polish | App Preview: add on-screen captions (3 words each) over the capture with ffmpeg drawtext, and a 1-second end card with the icon | 2026-11-30 |
| 59 | retention | "Personal best" line (tile up 50%+ on last week, biggest margin wins) on the card, the overlay, the share image and the share text | 2026-12-07 |
| 60 | polish | Share image arrows sit beside the label instead of over the number | 2026-12-07 |
| 61 | launch | 1200×630 social card (npm run og → public/press/og.png) as the press page og:image with width/height tags; also in the press kit | 2026-12-07 |
| 56 | retention | Report compares with the week before: up/down arrows per tile on the card, the overlay and the share image; log keeps 15 days | 2026-12-06 |
| 57 | polish | Overlay dim: checked that the overlay already sits above the header (z 50 vs 20); darkened the dim slightly and added a 3px backdrop blur so the header no longer reads through | 2026-12-06 |
| 58 | launch | robots.txt (admin page disallowed) and sitemap.xml, absolute URLs filled from VITE_SITE_URL at build | 2026-12-06 |
| 53 | retention | Monday report overlay: first open each Monday (after 10 minutes of play) shows last week's numbers with Share and a dismiss; once per week | 2026-12-05 |
| 54 | polish | Day-of-week dots (oldest to today, letters) on the report card, the overlay and the share image | 2026-12-05 |
| 55 | launch | Press page FAQ: offline play, cost, ads, data deletion, parody, bug reports | 2026-12-05 |
| 50 | retention | Share sends a 1080×1080 PNG of the week's numbers through the share sheet (files) with a download fallback on desktop | 2026-12-04 |
| 51 | polish | Day log counts pulls and Clout gained (tick-based, spending never subtracts); report and share text show them | 2026-12-04 |
| 52 | launch | Press page "Now:" line computed in the browser from the pass calendar and seasonal events embedded at build time | 2026-12-04 |
| 47 | retention | Scalper's Report card on the Hustle tab: 7-day restocks, units, flips, best haul, flip cash, days active, a verdict line and Share (Web Share, clipboard fallback) | 2026-12-03 |
| 48 | polish | Admin stats: 7/14/30-day toggle and a DAU sparkline | 2026-12-03 |
| 49 | launch | Press page og:image and og:url are absolute, filled from VITE_SITE_URL at build time | 2026-12-03 |
| 43 | launch | Admin page shows the last 7 days from /v1/admin/stats (players, installs, D1/D7, starter conversion, daily table, grants, platforms) | 2026-12-03 |
| 45 | retention | Daily login pulls (day 3, day 6) and streak milestone pulls open the reveal overlay instead of landing silently | 2026-12-03 |
| 46 | polish | Press page trailer served as WebM (2.1 MB) with H.264 fallback, poster shrunk to 27 KB | 2026-12-03 |
| 37 | launch | Landing page and press kit at /press/ on the Pages site: trailer, six screenshots, pillars, fact sheet, downloadable assets; linked from Support | 2026-12-02 |
| 42 | polish | Header collapses to one rotating strip (5 s, dots) when more than two banners are live | 2026-12-02 |
| — | retention | Streak milestones: bonus on top of the daily login at 7 (3 pulls), 14 (60 Clout), 30 days (5 pulls) and every 30 after; Hunt card shows days to the next one | 2026-12-02 |
| 41 | retention | Remote message shows as a dismissible header banner (dismiss remembered per text, in the save) instead of a one-shot toast | 2026-12-01 |
| 40 | launch | Live-ops admin page at /admin.html on the Pages site: loads /v1/config, PUTs /v1/admin/config with a token that is never stored | 2026-12-01 |
| — | polish | Remote config refetched when the app returns to the foreground (10-minute minimum gap), so the ad kill switch and dials land mid-session | 2026-12-01 |
| 38 | retention | Casual profile reaches tier 4 of the pass in a week: add pass XP to restock runs and trades so a 2-session player sees the track move | 2026-11-30 |
| 36 | launch | Remote config endpoint and client hook: multipliers, event cadence, ad kill switch without a release | 2026-11-30 |
| 35 | launch | App Preview video: Playwright capture cut with ffmpeg (camp at dawn, grab, flip a dupe, open a pull), 15 to 30 s, portrait | 2026-11-29 |
| 34 | polish | Sound for the doors, the haul, the Marketplace and the Relocate from the synth system | 2026-11-29 |
| 33 | retention | Player-type simulations: casual, collector and whale bots run a simulated week each and report stall points, first paywall, and whether a free player can finish a seasonal set | 2026-11-29 |
| 32 | launch | Play Store listing pack: short/full description (4000), feature graphic 1024x500 script, data safety form answers mirroring the iOS privacy label | 2026-11-28 |
| 31 | polish | Android: RevenueCat key is passed through the iOS env name; add VITE_RC_ANDROID_KEY and pick by platform in config | 2026-11-28 |
| 30 | retention | Con Weekend: a "beat {handle}" mini-goal card on the Hunt tab with the units gap to the next leaderboard rank | 2026-11-28 |
| 29 | launch | Android: `npx cap add android` workflow mirror of the iOS one, gated on Play secrets, so the second platform is a secrets drop | 2026-11-27 |
| 28 | polish | Shelf: a "complete this page" hint on each store page listing the cheapest route (pull odds vs trade board vs event shop) | 2026-11-27 |
| 27 | retention | Con Weekend leaderboard: show the top three handles in the camp line flavor ("DeadstockDrew is three ahead of you") when the backend is reachable | 2026-11-27 |
| 26 | launch | Smoke test: cover the Shelf trades segment and the season splash under `?season=dohlidays` in a second short pass | 2026-11-26 |
| 25 | polish | Trade board: show the collector's portrait instead of an emoji, reuse the Portrait art | 2026-11-26 |
| 24 | retention | Achievements for the new systems: first trade, wanted post fulfilled, full seasonal set, streak shield saved a streak | 2026-11-26 |
| 20 | launch | Preflight: verify the App Store Connect product list against shop.ts through the ASC API once the key exists (script `npm run asc:products` ready; the live comparison runs once the ASC key secrets exist) | 2026-11-24 |
| 23 | retention | Weekly "collector digest" notification on iOS: trades waiting, season days left, streak shield state | 2026-11-24 |
| 22 | polish | Comeback crate: tap-through "what changed" lines into the relevant tab (season → Hunt, trades → Shelf) | 2026-11-24 |
| 21 | launch | iOS privacy manifest (PrivacyInfo.xcprivacy) added by the fastlane lane; declares AdMob tracking, collected data types, required-reason APIs | 2026-11-23 |
| 19 | content | Pass season "recap" card when a season rotates: tiers reached, what was claimed, what the new season's final item is | 2026-11-23 |
| 16 | retention | Trade board: a "wanted" post from the player (pick a missing piece; a collector shows up for it within a few days at a steeper price) | 2026-11-23 |
| 15 | retention | Comeback crate: scale the crate with lifetime progress (a relocated player should get more than 60 minutes) and mention what changed while away (season started, restocks ready) | 2026-11-23 |
| 18 | launch | Release preflight (`npm run preflight`): icons, legal pages, product ids documented, bundle id consistency, season windows, pass themes; CI reports it, `--strict` gates store builds | 2026-11-22 |
| 17 | polish | Store shot 02 ("Flip the dohs") captures the pull-result modal; have the smoke test take the hunt capture before the first pull, or add a dedicated listing capture pass | 2026-11-22 |
| 8 | content | Season 2 of the Hustle Pass rotating on the season calendar | 2026-11-22 |
| 12 | polish | Season splash: show the real end date in the player's locale and a "remind me" that schedules the 48h notification on web too (web has no notifications; consider a header reminder instead) (end date is localized and the header countdown is the reminder; nothing further) | 2026-11-21 |
| 13 | launch | Enable the `shots:store` step in CI as an uploaded artifact so listing images refresh on every push | 2026-11-21 |
| 14 | polish | Store screenshots: capture with tutorial toasts suppressed (a `?quiet=1` flag that hides toasts and the coach) | 2026-11-21 |
| 7 | retention | Trade board: NPC collectors who swap your dupes for pieces you are missing | 2026-11-21 |
| 6 | launch | Balance bot in CI: run the simulation on every push, fail on drift, table in the job summary | 2026-11-20 |
| 5 | polish | Carry the dawn scene into the doors phase: OPEN sign, line surging in, shelf emptying | 2026-11-20 |
| 4 | retention | Comeback gift and streak shield: one free missed day, a welcome-back crate after 2+ days away | 2026-11-20 |
| 3 | launch | Store listing pack: title, subtitle, keywords, description, privacy label answers, six framed screenshots by script | 2026-11-19 |
| 2 | polish | Camp ambient sound: wind loop, car doors, a sparrow at sunrise, door chime at 7:00, from the Web Audio system | 2026-11-19 |
| 1 | retention | Dohlidays "what's new" splash: one-time full-screen card with the six items, how to earn Candy Canes, end date | 2026-11-19 |
| 9 | retention | Season notifications: next season start, 48-hour warning when the set is unfinished | 2026-11-19 |
| 10 | bug | Privacy policy promised interstitials between restocks that the game never showed; post-haul interstitial added (gated: 3+ restocks, 20-minute gap, ad-free honored) and the policy text corrected | 2026-11-19 |
| 11 | launch | TestFlight tester notes and day-3 questions (`docs/testflight.md`); feedback inbox check folded into the daily cycle | 2026-11-19 |
