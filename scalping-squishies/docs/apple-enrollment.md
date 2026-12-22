# Apple Developer enrollment (you, about 20 minutes plus Apple's wait)

Claude cannot do this step: it runs on your Apple ID, verifies your
government ID, accepts Apple's license agreement in your name and charges
the yearly fee. Everything after approval (API key, certs repo, secrets)
is covered in `docs/ci.md` and the game is ready for it.

## Decide first: Individual or Organization

| | Individual | Organization (LLC) |
| --- | --- | --- |
| Seller name on the App Store | your legal name | the LLC's legal name |
| Needs | Apple ID with 2FA, government photo ID, credit card | all of that plus a D-U-N-S number, the LLC's legal name and address, and you being an owner or officer who can sign |
| Typical approval | 1 to 2 days | 1 to 2 weeks (D-U-N-S lookup and a verification phone call) |
| Can switch later | yes, Apple converts Individual to Organization on request | n/a |

Recommendation: enroll as **Individual today** to start the clock, then
convert to the LLC later if you want "Oney Collectibles" shown as the
seller. Conversion does not change the bundle id or the app record. If
you would rather enroll the LLC straight away, first request or find the
D-U-N-S number (free) at https://developer.apple.com/enroll/duns-lookup/
and only then start step 2.

## Steps

1. Sign in at https://appleid.apple.com with the Apple ID you want to own
   the account. Turn on two-factor authentication if it is off (required).
   Use an Apple ID you will keep for years; the account cannot be moved to
   another Apple ID.
2. On an iPhone or iPad, install the **Apple Developer** app from the App
   Store, sign in, open the Account tab and tap **Enroll Now**. The app
   path is faster than the web form because it scans your ID and does the
   face check in one go. (Web alternative:
   https://developer.apple.com/programs/enroll/ — identity check may add
   a day.)
3. Pick the entity type from the table above and fill in your legal name
   exactly as on the ID (or the LLC's details). Accept the Apple Developer
   Program License Agreement.
4. Pay the fee: USD 99 per year (card or Apple Pay). Apple charges when
   the enrollment is approved, not at submission.
5. Wait for the "Welcome to the Apple Developer Program" email. For an
   Individual enrollment this is usually within 48 hours.

## After the email arrives, send Claude (or do yourself)

- The 10-character **Team ID** from
  https://developer.apple.com/account → Membership details. Goes in the
  repo secret `APPLE_TEAM_ID`.
- Create the App Store Connect API key (App Manager role) and the private
  certs repo, then add the secrets listed in `docs/ci.md`. Paste nothing
  secret into chat; add them under the repo's Settings → Secrets.
- Then the iOS lane in CI can run: `fastlane ios beta` builds, signs and
  uploads to TestFlight. Bundle id is `com.oneycollectibles.camptheline`.

## Things that commonly stall enrollment

- The name on the card, the Apple ID and the photo ID not matching.
- An Apple ID that is under 18 or in a managed (school/work) organization.
- An LLC whose D-U-N-S record shows a different address than the one you
  type; fix it at Dun & Bradstreet before submitting.
- A phone number that cannot receive Apple's verification call (voice
  only, not text) for Organization enrollments.
