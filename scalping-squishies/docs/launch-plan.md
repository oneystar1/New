# Launch plan

Where the game stands on 2026-10-22 and the shortest path to a soft launch.
Owner column: **me** = Claude can do it in this repo; **you** = needs your
accounts, money, or a Mac.

## Where we are

Built and verified: the whole game loop, 87 items x 4 variants, camp and
doors restock runs, deals feed, prestige, cities, live-ops hooks,
tutorial, splash, original art, sound, mock monetization on web, real
AdMob + RevenueCat provider for native, Capacitor shell config, a Node
backend (auth, cloud save, events, leaderboard, purchase webhook), 67
engine tests, 4 server tests, a browser smoke test, and a soak bot.

Not done: no public URL (the artifact link is private), no CI, no privacy
policy or support page, backend not deployed, iOS project not generated
(needs a Mac), no store assets or listing copy, and no human has
play-tested beyond you.

## Phase 0: make it public and repeatable (this week, mostly me)

The next step. Everything after this needs a public link.

- [x] **me** GitHub Actions: typecheck, vitest, server tests, build, smoke
      on every push (`.github/workflows/scalping-squishies-ci.yml`).
- [x] **me** Deploy the web build to GitHub Pages from the same workflow
      (you flip Settings → Pages → Source: GitHub Actions once).
      Public URL on day one, free, and it is the link for playtests,
      the App Store "marketing URL", and TikTok bios.
- [x] **me** Privacy policy and support pages (static, in `public/`),
      covering local save, optional cloud save, AdMob, RevenueCat, and
      the contact address. App Review requires both URLs.
- [x] **me** Dockerfile + one-command deploy notes for `server/` (Fly.io
      or Railway), health check, backup of the SQLite file.
- [x] **me** Export `icon.svg` to 1024 px PNG, an App Store icon set, and
      a launch screen that matches the splash.
- [x] **me** In-game "Send feedback" link (mailto or a form) in Settings
      so testers can report without leaving the game.
- [x] **me** `tools/dashboard.mjs`: read the `events` table and print D1 /
      D7 retention, ad views per DAU, starter pack conversion. The
      soft-launch gates below need these numbers.
- [x] **me** Store listing pack: name, subtitle, promo text, description,
      keywords, age rating and privacy label answers, review notes, six
      framed 6.7-inch screenshots (`docs/store-listing.md`, `npm run shots:store`).
- [ ] **you** Buy a domain (or use a subdomain you own) for the backend
      and the privacy page. Not required for Pages, required for App
      Store trust.

## Phase 1: accounts (you, 1 week, runs in parallel with phase 0)

Start the Apple one today; approval can take several days.

- [ ] Apple Developer Program under your LLC or name
      (walkthrough: `docs/apple-enrollment.md`).
- [ ] App Store Connect record, bundle id
      `com.oneycollectibles.camptheline`.
- [ ] Create the IAPs with the exact ids from `src/engine/data/shop.ts`
      (list in `docs/launch-checklist.md`).
- [ ] (optional, free path) Stripe account with Payment Links per product
      and a webhook to the backend: `docs/ci.md`, "Web purchases".
- [ ] RevenueCat project, iOS app, entitlements `noads`, `vip`, `pass`,
      webhook pointed at the deployed backend.
- [ ] AdMob account, app id, one rewarded and one interstitial unit.
- [x] Name check (done 2026-10-25). No app or game named "Scalping
      Squishies" exists. But **SQUISHIES** alone is a live US registration
      (Reg. 5662213, Jan 2019, serial 87442573) in Class 9 "game software;
      computer game software for mobile phones", owned by Bilal Chbib of
      Brainseed Factory, the studio behind the "Squishies" VR puzzle game
      on Steam. Same class, same dominant word. Unregistered "Squishies"
      is also generic for the toys, which helps, but a trademark attorney
      should give an opinion before the name goes on an App Store listing
      ($300 to $600 for a clearance opinion). Fallbacks that keep the joke
      and avoid the word: "Scalp Street", "Squish Flip", "Scalping Squish".
- [x] **you** Name decided 2026-12-12: **Camp the Line** (research and
      alternatives in `docs/naming.md`). Applied everywhere on the same day,
      bundle id `com.oneycollectibles.camptheline`. A clearance opinion from
      a trademark attorney is still worth $300 to $600 before the listing
      goes live; the family word is now "Globs" (Dec 15), so naming is closed
      pending the attorney opinion.

## Phase 2: first device build (no Mac needed, you + me)

- [x] `scalping-squishies-ios.yml` builds, signs and uploads to TestFlight
      on a GitHub macOS runner. Setup steps and secret names: `docs/ci.md`.
- [x] Info.plist keys, icons and launch screen applied by the workflow.
- [ ] **you** App Store Connect API key, a private certs repo, the
      secrets in `docs/ci.md`, then run the workflow once.
- [ ] Run on a real phone: verify a rewarded ad, a sandbox purchase,
      restore purchases, offline earnings after backgrounding, a local
      notification, and the save surviving a force-quit.
- [ ] Upload build 1 to TestFlight.

## Phase 3: closed test (2 weeks)

- [ ] 10 to 20 testers: collectors from your store's customers plus a few
      people who have never played an idle game. Web link for Android
      and desktop, TestFlight for iPhone.
- [x] Tester notes and the three day-3 questions are written
      (`docs/testflight.md`); the daily cycle reads the feedback inbox.
- [ ] I fix in priority order: anything that blocks progress, anything
      confusing in the first 10 minutes, then balance (the bot's 51/29/16
      income split is a guess until humans play).
- [x] First timed event: Globlidays (Nov 20 to Jan 5) is built, with
      Squishy Hearts and Globoween queued on the same calendar system.
      Test any season with `?season=dohlidays|squishyhearts|summersellout|dohlloween`.

## Phase 4: soft launch (2 to 4 weeks)

- [ ] Release in New Zealand or Canada only, `VITE_ADMOB_TESTING=false`.
- [ ] Gates before spending on ads: D1 retention above 35%, D7 above 12%,
      1.5+ rewarded views per daily user, starter pack conversion above
      2% of day-3 players.
- [ ] If a gate fails, fix that funnel step and re-measure; do not widen.

## Phase 5: launch

- [ ] Worldwide release on iOS and the web.
- [ ] Three TikTok/Reels creatives from the restock run and the Karen
      messages; a few hundred dollars; measure cost per install against
      90-day revenue per player.
- [ ] Android via `npx cap add android` once iOS numbers hold.

## Order of the next five actions

1. you: Settings → Pages → Source: GitHub Actions (public link goes live on the next push).
2. you: start the Apple Developer enrollment.
3. you: Fly.io token + the three server secrets (`docs/ci.md` §2); the next push deploys the backend.
4. you: when Apple approves, the iOS secrets (`docs/ci.md` §3) and run the iOS workflow once.
5. you: RevenueCat, AdMob, IAP records in App Store Connect, domain.
