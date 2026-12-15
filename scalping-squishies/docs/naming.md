# Name and trademark check (2026-12-08)

**Decision 2026-12-12: the game is now "Camp the Line"** (bundle id
`com.oneycollectibles.camptheline`, subtitle "Idle Flip Tycoon", tagline
"Restock. Flip. Get banned."). The repo folder, package name and workflow
file names keep `scalping-squishies` so CI paths and the daily task stay
valid. The family word is **Globs** (chosen 2026-12-15, backlog #69): "Every
Glob", Globlidays, Globoween, Dollar Glob Stop, Mini/Giant Glob, Glob
Heartz, Press-Glob, Mop-Top Glob, Glob Dealer. Item ids (`doh_*`) and the
family key `doh` are unchanged in code and saves.

Plain-English summary of a web search into whether the working title
"Scalping Squishies" and the in-game product names are safe to ship.
This is research, not legal advice. A trademark attorney should confirm
before the first store submission. Sources are linked at the end.

## Verdict on the title

**Change it before launch.** It is a trademark question, not copyright
(titles and brand names are trademarks; copyright covers art and code).

1. **SQUISHIES is a registered US word mark for video game software.**
   USPTO Reg. No. 5662213 (serial 87442573), Class 9 "game software;
   downloadable computer game software; video game software", registered
   22 Jan 2019, listed owner Bilal Chbib, and the registration is offered
   for sale on a trademark broker site. A game called "Scalping Squishies"
   is the same word in the same class, which is the exact situation App
   Store and Google Play takedown forms are built for. Whether the
   registration is still live (its first renewal window closed in 2025)
   has to be checked at the USPTO status page; a lapsed mark would lower
   the risk but the other points stand.
2. **"Squish" is heavily defended by Jazwares / Kelly Toys (Squishmallows).**
   They hold SQUISHMALLOW(S), SQUISHDOOS, SQUISHPILLOWS and more, litigated
   Build-A-Bear's "Skoosherz" over look-alike plush, and are in court over
   "HugMees". Fans call the plush "Squish". A game about scalping "Squishies"
   invites a letter even if it would eventually win.
3. **Retailer Showcase claims "Squishies®" as its own registered toy brand**
   in the US and Canada. No registry record was found for a plain word mark,
   but the claim exists and they sell the product category by that name.
4. Smaller marks pile up around the word: SLOW-RISE SQUISHIES (Osiris),
   SILLY SQUISHIES, ELMER'S SQUISHIES, BATH SQUISHIES, SQUEEZIES and
   SQUEEZIE (ALPI International, toys), TABA SQUISHY (pending).

## Verdict on the in-game items

**Update 2026-12-11:** the item renames below shipped (backlog #65). The
family word "Doh" was replaced by "Globs" on 2026-12-15 (backlog #69) after the title
decision.

The **"Doh" family copies real NeeDoh product names** from Schylling Inc.,
a 50-year-old company that is actively filing marks (NICE CUBE, Reg.
7638560, Jan 2025, plus new 2026 filings) and publicly fighting
counterfeits. In-game names that are real NeeDoh products, letter for
letter or one letter off: Gumdrop, Groovy Glob, Groovy Shroom, Gummie
Bear, Dream Drip (Dream Drop), Nice Kube (Nice Cube), Nice Kube Swirl,
Nice Ice Baby, Teenie Ice Baby, Nice Burg (Nice Berg), Super Nice Kube
(Super NeeDoh), Shaggy Doh (Shaggy NeeDoh), Ripplez (Ripples), Fuzz
Baller (Fuzz Ball), Groovy Cool Kat (Cool Cat), Cloud Pleaser. The family
name "Doh" itself points at NeeDoh. This is a bigger exposure than the
title: it is a whole catalog of a live brand's product names used as
goods inside a paid product, and the theme (scalping their stock) is
one they may not enjoy.

The **"Squish" family is mostly generic food shapes** (banana, cheese cube,
butter stick, dumpling, mochi, toast, avocado, taco) and is fine. Three
to rename: "Taba Pillow Squish" (TABA SQUISHY, pending mark), "Smusher"
/"Smusher 5-Pack"/"Con Chrome Smusher" (SMUSHERS SQUISHY filing, Apr 2026),
"Laffy Snack Nana" (Laffy Taffy, Ferrara).

Store parodies (WallyMart, Bullseye, FleaBay, Hallmarq, Five & Under)
are a lower, common risk: parody is a weaker defence in trademark than
in copyright, and the 2023 Jack Daniel's ruling narrowed it when the
parody names a product. They are background flavour, not the title or
the goods, so they can stay for a closed test; revisit before a paid
marketing push.

## Title candidates, checked

Checked against the App Store, Google Play, Steam, itch.io and USPTO
aggregator records by web search. "Clear" means no exact match turned
up; it is not a USPTO search. Domain availability could not be checked
from this environment.

| Rank | Title | Why | Found |
| --- | --- | --- | --- |
| 1 | **Camp the Line** | Already the game's tagline and the core verb (camp the restock line). Says what you do, no brand word. Store subtitle: "Camp the Line: Restock & Flip" | Clear |
| 2 | **Scalp Street** | The original codename (the branch is named for it). Punchy, two words, no brand word. "Scalp" may read harsh to some parents; Apple has no rule against it | Clear |
| 3 | **Line Camper** | Same idea as #1, noun form, fits an app icon | Clear |
| 4 | **Grail Grab** | Collector slang, suits the shelf/gacha side | Clear as a title; nearby software marks GRAIL THE GAME and GAMEDAY GRAILS |
| 5 | **Flip the Line** | Restock plus resale in three words | Clear; "Line Flip" exists as an unrelated arcade game |

Rejected: Restock Rush (live App Store game), Resale/Retail Royale
(Steam game "Retail Royale"), Squeeze Street (itch.io game; SQUEEZIE
marks), Drop Day (generic sneaker term, hard to own), anything with
Squish, Squishy, Squeezy or Doh.

Recommendation: **Camp the Line**, with "Scalp Street" as the fallback if
the user prefers an edgier name. Before deciding, run the free USPTO
search (tmsearch.uspto.gov) for the chosen name in Classes 9 and 41, and
check the .com and the App Store / Play handle.

## What a rename touches in the repo

Title string in `index.html`, `src/ui/Splash.tsx`, `capacitor.config.ts`,
`public/manifest.webmanifest`, `public/press/index.html`, `public/support.html`,
`public/privacy.html`, `docs/store-listing.md`, `docs/play-listing.md`,
`tools/og-image.mjs`, `tools/store-shots.mjs`, the report share text in
`src/engine/sim.ts` (`weeklyReportText`), the artifact and Pages titles,
and the folder name if wanted. Item renames live in
`src/engine/data/items.ts` and tests that reference item ids by name.

## Sources

- SQUISHIES Class 9 registration: https://trademark.justia.com/874/42/squishies-87442573.html and the broker listing https://www.communer.com/products/squishies/
- Squishmallows marks and disputes: https://trademarks.justia.com/873/19/squishmallow-87319831.html , https://www.investing.com/news/stock-market-news/berkshireowned-jazwares-must-face-trademark-lawsuit-over-squishmallows-hug-mees-4712853 , https://jurislawgroup.com/berkshire-owned-squishmallows-maker-settles-build-a-bear-trademark-dispute/
- Showcase "Squishies®" claim: https://shopatshowcaseusa.com/pages/squishies%C2%AE
- Other SQUISHIES-formative marks: https://trademarks.justia.com/879/35/slow-rise-87935170.html , https://trademarks.justia.com/871/78/silly-87178853.html , https://alter.com/trademarks/elmers-squishies-97319922 , https://uspto.report/TM/99262854
- SQUEEZIES / SQUEEZIE (ALPI): https://trademark.justia.com/877/72/squeezies-87772239.html , https://trademark.justia.com/990/30/squeezie-99030407.html
- NICE CUBE and NeeDoh (Schylling): https://trademarks.justia.com/999/08/nice-99908452.html , https://trademarks.justia.com/owners/schylling-inc-3546207 , https://en.wikipedia.org/wiki/NeeDoh , https://www.bigjigstoys.co.uk/blogs/posts/new-needoh-fidget-toys-you-need-right-now
- TABA SQUISHY: https://trademarks.justia.com/988/61/taba-98861893.html ; SMUSHERS SQUISHY: https://www.ipdefender.eu/smushers-squishy-trademark
- Parody in trademark law: https://www.law.com/newyorklawjournal/2019/10/08/parody-under-the-trademark-laws/ , https://dailyjournal.com/articles/378817-warzone-clash-when-does-a-video-game-title-cross-the-line-into-trademark-infringement
- Name collisions: https://apps.apple.com/us/app/restock-rush/id1645064972 , https://store.steampowered.com/app/1557990/Retail%20Royale , https://squeeky2k.itch.io/squeeze
