# CI, deploys and store automation

Three GitHub Actions workflows live in `.github/workflows/` at the repo root.
Everything is gated on secrets: a workflow whose secrets are missing stops
with a message naming them, it never half-deploys.

| Workflow | Trigger | Does |
| --- | --- | --- |
| `scalping-squishies-ci.yml` | push / PR touching `scalping-squishies/` | typecheck, engine and server tests, balance guardrails, preflight report, build, two headless smoke passes (main flow; season splash and trade board), framed listing screenshots, deploy `dist/` to GitHub Pages |
| `scalping-squishies-server.yml` | push touching `server/` or `fly.toml` | server tests, then `server/deploy.sh` to Fly.io when `FLY_API_TOKEN` is set |
| `scalping-squishies-ios.yml` | manual run, or a tag `ss-ios-v*` | builds the Capacitor shell on a macOS runner, signs with fastlane match, uploads to TestFlight |
| `scalping-squishies-android.yml` | manual run, or a tag `ss-android-v*` | builds a signed release bundle on Linux, uploads it as an artifact, and to the Play internal track when a service account is set |

## 1. Public web build (GitHub Pages)

Done on 2026-12-08: Pages is enabled (**Settings → Pages → Build and
deployment → Source: GitHub Actions**) and `claude/scalp-street-idle-game`
is an allowed deployment branch of the `github-pages` environment
(**Settings → Environments → github-pages → Deployment branches**). Every
green run on this branch now publishes `dist/` to
`https://oneystar1.github.io/New/`. If Pages is ever switched off, the
deploy job skips with a warning instead of failing.

Optional repository **variables** (Settings → Secrets and variables →
Actions → Variables):

| Variable | Used for |
| --- | --- |
| `SS_API_URL` | Backend base URL, e.g. `https://camp-the-line-api.fly.dev`. Empty = offline game, local saves only. |
| `SS_SUPPORT_EMAIL` | Fills the contact line on `privacy.html` / `support.html` and the in-game Send feedback button. |
| `SS_SITE_URL` | Where Settings links to for privacy/support. Defaults to the Pages URL. |

The CI job also runs `npm run smoke:a11y`, a headless sweep for touch
targets under 28px, controls without a name, images without alt text and
heading jumps. A regression fails the job with the offending element listed.

## 2. Backend (Fly.io)

One-time on your side: create a Fly account, `fly auth token` (or
Dashboard → Tokens), and add these repository **secrets**:

| Secret | Value |
| --- | --- |
| `FLY_API_TOKEN` | the token |
| `SS_SECRET` | `openssl rand -hex 32`; signs login tokens. The deploy script generates one if you skip this. |
| `SS_RC_WEBHOOK_SECRET` | any long random string; paste the same into RevenueCat's webhook Authorization as `Bearer <value>`. Send purchase, renewal, cancellation and expiration events; refunds revoke grants. |
| `SS_STRIPE_WEBHOOK_SECRET` | the `whsec_…` signing secret of a Stripe webhook endpoint pointed at `/v1/webhooks/stripe` (events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `charge.refunded`, `customer.subscription.deleted`). Unset keeps the route off (404). |
| `SS_ADMIN_TOKEN` | any long random string; unlocks `GET /v1/admin/stats` for the dashboard |

`server/deploy.sh` creates the app and a 1 GB volume on first run, sets
secrets, deploys. Health: `https://camp-the-line-api.fly.dev/v1/health`.
Then set `SS_API_URL` (variable, above) so builds talk to it. Fly keeps
daily volume snapshots for 5 days; `tools/backup-db.sh` pulls an off-site copy.

Dashboard: `SS_API_URL=... SS_ADMIN_TOKEN=... npm run dashboard` prints
the soft-launch gates (D1, D7, rewarded/DAU, starter conversion) with
pass/fail and sample-size warnings.

## 3. iOS builds without a Mac

Requires an Apple Developer account. Then:

1. **App Store Connect API key**: Users and Access → Integrations → App
   Store Connect API → Generate. Role **App Manager** (match needs to
   create certificates). Download the `.p8` once.
2. **Certificates repo**: create a *private* GitHub repo, e.g.
   `oneystar1/ss-certs`, empty. fastlane match stores the encrypted
   signing certificate and profile there so CI can sign. Create a
   fine-grained personal access token with read/write Contents on that
   repo only.
3. Add repository **secrets**:

| Secret | Value |
| --- | --- |
| `ASC_KEY_ID` | key id from step 1 |
| `ASC_ISSUER_ID` | issuer id from the same page |
| `ASC_KEY_CONTENT` | `base64 -i AuthKey_XXXX.p8 \| tr -d '\n'` |
| `APPLE_TEAM_ID` | 10-character team id (Membership page) |
| `MATCH_GIT_URL` | `https://github.com/oneystar1/ss-certs.git` |
| `MATCH_PASSWORD` | a new passphrase; encrypts the certs repo |
| `MATCH_GIT_BASIC_AUTHORIZATION` | `echo -n "oneystar1:<token>" \| base64` |
| `ADMOB_APP_ID` | AdMob → Apps → App ID (`ca-app-pub-…~…`). Optional; defaults to Google's sample id with test ads. |
| `ADMOB_REWARDED_UNIT`, `ADMOB_INTERSTITIAL_UNIT` | ad unit ids. Optional until release. |
| `RC_IOS_KEY` | RevenueCat public iOS SDK key. Optional; empty disables purchases. |

4. Actions → **Camp the Line iOS** → Run workflow. The first run
   registers the bundle id, creates the App Store Connect app record,
   creates the distribution certificate and profile, builds, and uploads
   build 1 to TestFlight (about 25 minutes). Later runs reuse everything.
   Pushing a tag like `ss-ios-v0.1.0` does the same.

What the workflow does to the generated Xcode project each time: icons and
launch screen from `assets/` via `@capacitor/assets`, the privacy manifest
(`ios-assets/PrivacyInfo.xcprivacy`, added to the App target by the beta
lane; it declares AdMob tracking, the collected data types from the
privacy label, and the UserDefaults / file-timestamp reason codes), and
`tools/ios-plist.sh` adds `GADApplicationIdentifier`,
`NSUserTrackingUsageDescription`, `ITSAppUsesNonExemptEncryption=false`
and the SKAdNetwork list. The beta lane also locks the App target to iPhone only and portrait only
(`TARGETED_DEVICE_FAMILY=1`), so no iPad screenshots are needed. It sets the marketing version to
`VITE_APP_VERSION` (0.1.N, N = workflow run number, the same number the
app shows in Settings) and uses the commit message as the TestFlight
"what to test" note. The `ios/` folder is never committed.

Still manual in App Store Connect: in-app purchase products (ids in
`src/engine/data/shop.ts`), the age rating questionnaire, screenshots and
listing text, the privacy "nutrition label" (answers are in
`public/privacy.html`), and the paid-apps agreement + banking/tax forms.

TestFlight "What to test" comes from the **What's New** section of
`docs/store-listing.md` (generated by `npm run store:metadata` in the
workflow). Set the repository variable `SS_ASC_UPLOAD_LISTING=true` to
also push the listing text and App Review notes to App Store Connect after
each build (`fastlane ios metadata`); leave it unset for routine builds.

## 4. Local equivalents

```sh
npm run icons                 # regenerate public/icons and assets/ from public/icon.svg
npm run build && npm run smoke
npm run test:server
SS_ADMIN_TOKEN=x npm run server   # then: SS_API_URL=http://localhost:8787 SS_ADMIN_TOKEN=x npm run dashboard
```

## 5. Release preflight

`npm run preflight` checks what App Review and the first launch trip
over: icon assets, privacy and support pages, the support email
variable, every product id in `shop.ts` documented for App Store Connect,
the server's consumable rule, bundle id consistency across Capacitor,
fastlane and docs, seasonal windows that do not overlap, pass themes,
and leftover TODOs. CI prints it on every push (report only); run
`npm run preflight -- --strict` before a store build to make it a gate.

## 6. App Store Connect product check

`npm run asc:products` lists the in-app purchases the game sells and, when
`ASC_KEY_ID`, `ASC_ISSUER_ID` and `ASC_KEY_CONTENT` are in the environment
(the same secrets the iOS workflow uses), compares them with the products
in App Store Connect: missing ids, wrong types (consumable vs
non-consumable vs subscription) and products not yet approved. Without
the key it only prints the expected table. `--strict` exits 1 on any gap;
run it before each store submission.

## 7. Android builds

Same shape as iOS, no Mac and no Fastlane. One-time on your side:

1. Make an upload keystore once, anywhere with Java:
   `keytool -genkeypair -v -keystore release.keystore -alias camptheline -keyalg RSA -keysize 2048 -validity 10000`
2. Add repository **secrets**:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -i release.keystore \| tr -d '\n'` |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | what you typed into keytool |
| `PLAY_SERVICE_ACCOUNT_JSON` | optional: a Play Console service account with release access; enables the upload step. Release notes come from `docs/play-listing.md` (via `npm run store:metadata`). Set the repository **variable** `SS_PLAY_UPLOAD_LISTING=true` to also push the listing title and descriptions with `fastlane supply`; leave it unset for routine builds. |
| `ADMOB_ANDROID_APP_ID`, `ADMOB_ANDROID_REWARDED_UNIT`, `ADMOB_ANDROID_INTERSTITIAL_UNIT` | optional until release; Google's test ids otherwise |
| `RC_ANDROID_KEY` | RevenueCat public Android SDK key; optional |

3. Actions → **Camp the Line Android** → Run workflow. The bundle
   lands in the `android-release-bundle` artifact; with the service
   account it also goes to the Play internal testing track. Create the
   app in Play Console once (package `com.oneycollectibles.camptheline`)
   and the in-app products with the same ids as iOS before the first
   store upload.

`tools/android-manifest.sh` sets the AdMob app id in the generated
manifest; the version code is the GitHub run number.

## 8. Media

`npm run preview:video` records a 28-second 1080×1920 H.264 App Preview
(`docs/store/app-preview.mp4`) by driving the game in headless Chromium:
launch splash, taps, buying a run, camping the line into dawn, the
doors, the haul, the Shelf. `npm run shots:feature` renders the Play
feature graphic. Both need a built `dist/` and ffmpeg.

The Pages site also serves `press/` (landing page and press kit) and
`admin.html` (live-ops dials). Both are static files under `public/`.

## 9. Live-ops dials

With the backend deployed and `SS_ADMIN_TOKEN` set:

```sh
curl -X PUT "$SS_API_URL/v1/admin/config" -H "authorization: Bearer $SS_ADMIN_TOKEN" \
  -H "content-type: application/json" \
  -d '{"profitMult":1.5,"eventEveryMinutesMult":0.5,"adsEnabled":true,"interstitialsEnabled":false,"message":"Double-speed weekend is on"}'
```

Keys and bounds are in `server/index.mjs` (`CONFIG_KEYS`); unknown keys
are dropped and numbers are clamped. Clients pick the change up on their
next launch and whenever they return to the foreground (at most every
10 minutes). `GET /v1/config` is public.

From a phone, open `<site>/admin.html` (for example
`https://oneystar1.github.io/New/admin.html?api=https://<app>.fly.dev`):
it loads the live dials, lets you move them with sliders, flips the ad
switches, edits the header message, and saves with the admin token typed
into a password field that is never stored. The API address is remembered
in that browser only. The page is a static file, so it works on Pages
with no backend of its own; a wrong token shows the server's 404. The
stats panel on the same page reads `/v1/admin/stats` with the same token,
with a 7/14/30-day range.

`npm run preview:captions` overlays timed captions and a one-second end
card on the App Preview (`docs/store/app-preview-captioned.mp4`).

## Web purchases (no app store)

The web build can sell the same products through Stripe Payment Links.
Nothing is granted in the browser; the paid session reaches the backend
as a signed webhook and becomes a grant the client claims, like a
cross-device restore.

1. In Stripe, create one Payment Link per product you want on the web
   (`ss_noads`, `ss_starter`, Clout packs, `ss_vip` as a weekly
   subscription). On each link set **metadata** `product_id` to the exact
   product id. Leave "Don't show confirmation page" off; the player comes
   back to the game tab on their own.
2. Add a webhook endpoint `https://<api>/v1/webhooks/stripe` with the five
   events above and set its signing secret on Fly as
   `SS_STRIPE_WEBHOOK_SECRET`.
3. Add the repository **variable** `SS_WEB_CHECKOUT_LINKS`, a JSON object
   of product id to link, e.g.
   `{"ss_noads":"https://buy.stripe.com/…","ss_vip":"https://buy.stripe.com/…"}`.
   The Pages build reads it as `VITE_WEB_CHECKOUT_LINKS`; products without
   a link stay on the simulated flow. Requires `SS_API_URL` to be set too.

The client opens the link with the device id as `client_reference_id`,
shows "Finish checkout in the new tab", and polls the grant endpoint for
three minutes. Renewals of the weekly VIP extend the entitlement by
invoice; a day of grace covers webhook delays. A full refund or a deleted
subscription revokes the grant; the player sees "refunded purchase was
removed" on their next grant check. Partial refunds change nothing.
