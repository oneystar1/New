# Camp the Line: game design document

**Elevator pitch.** You are a fidget-toy scalper. Camp the drops, hoard the
jumbo bananas, flip the dough cubes, get found out, move to a new city, do
it again bigger. An idle tycoon with a collection binder and a dynamic resale market.

**Tone.** Affectionate satire. The game never pretends scalping is noble;
every manager, upgrade and event is a joke at the player's expense ("Banned
From The Parking Lot" is an achievement). All brands and characters are
parodies.

## Core loop

```
tap shelf  ─┐                                     ┌─> collect items (shelf bonus)
            ├─> cash ─> buy store units ─> income ─┤
pulls ──────┘             │                       └─> buy managers / upgrades
                          │
                          └─> $100M earned ─> Relocate (prestige) ─> Street Cred ─> +2%/pt forever
```

1. **Hunt (active).** Tapping the shelf earns `1 + 1% of income/sec`,
   scaled by tap upgrades and Street Cred. Sixty taps fill the Hunt meter
   and grant a free mystery pull from the best unlocked store. This is the
   first-session hook before any store is automated.
2. **Routes (generators).** Ten stores. Each unit adds base profit per
   cycle; cost grows geometrically per unit (1.07 to 1.15). Unit milestones
   (25, 50, 100, 200, 300...) double a store's profit. Without a runner a store needs
   a tap to send each run; recruiting a runner (the idle "manager")
   automates it and makes the store count toward offline income.
3. **Upgrades.** Three per store (x2 profit each, gated on unit counts),
   global cash upgrades (shipping supplies, storage unit, label printer,
   cargo van, LLC, warehouse), tap upgrades, family specialisations.
4. **Shelf (collection).** 87 items in four variants (348 slots) across two families (Dohs: stretchy
   dough cubes and globs, Squishies: slow-rise and jumbo squeezies such as
   the viral bananas, cheese cubes, butter sticks, dumplings, mochi,
   Smoosh sets) and six rarity tiers. Each unique item adds a permanent profit bonus (0.5% common to
   20% grail). Duplicates "flip" for a rarity-scaled number of seconds of
   income, so the gacha always pays even on repeats.
5. **Market.** Two hype meters (squish, doh) multiply profit. Events push
   them: Drop Day x3, Viral Video (doh x2, faster), Squishmas Drop (squishy
   x2, faster), Restock Flood x0.5, Limit Crackdown (half speed). Events
   fire every 6-12 minutes of play, last 90-180 seconds, and leave hype
   above or below 1 afterwards, decaying back over time.
6. **Relocate (prestige).** Available after $100M earned in a run. Cred =
   `(earned / 1e6) ^ 0.45`. Each Cred point = +2% profit forever. Resets
   cash, stores, cash upgrades. Keeps shelf, Clout upgrades, Cred upgrades,
   pass, achievements. The Reputation shop spends Cred on x2/x3/x5 profit,
   +50% speed, grail odds, seed money.

## The sketchy side: Deals, Heat, counterfeits

The research kept surfacing the same resale-culture beats: Facebook
Marketplace lowballs, "Is this available?" and never replying, meetups in
police station lots, Friends & Family scams, "hi dear" cheque overpayment
scams, fake-courier Zelle invoices, community groups policing "retail only",
Karens reporting listings, employees holding stock, empty-box returns,
counterfeit cubes with the wrong font, bot farms with the same shipping
address, live-stream sellers double-selling. All of it is in the game.

**Deals feed.** Buyers only ask about what you are flipping: the common item
of every store you run, plus shelf duplicates. With no runs and no dupes the
inbox stays empty. While the player is active, a buyer message arrives roughly
every 30 seconds (faster with channels), up to three open at once, each
expiring after 3 minutes. A new message raises a tappable toast that jumps
to the Messages tab, and the tab shows an unread count. Offers are sized in seconds of current income so
they matter at every stage:

| Kind | Weight | Worth | Accept | Counter | Decline |
| --- | --- | --- | --- | --- | --- |
| Fair buyer | 28 | 12-24s income | paid | 50% paid x1.35, 50% ghosted | nothing |
| Lowball | 26 | 3-6s | paid (counts toward "Lowballed") | 50% paid x2.2, 50% ghosted | nothing |
| "Is this available?" | 14 | 12-24s | 70% no-show, 30% paid | same as fair | nothing |
| Scam | 11 | 50-100s (too good) | lose that much cash (0 with Goods & Services) | they vanish | blocked, +scams dodged |
| Trade | 6 | an item | random pull with +0.2 luck | same | nothing |
| Karen | 8 | nothing | clap back: +10 pass XP, +6 Heat | same | block |
| Sneaker bro | 8 | 20-40s | 60% paid, 40% "the chart dipped" | 60% paid x1.2 | nothing |

Every offer is phrased as a quantity at a unit price (payout = qty x unit).
Unit prices sit where the fiction says: lowballers 55% to 90% of retail,
fair buyers and ghosts 90% to 115% of your ask, sneaker bros 120% to
170%, scammers 3x to 6x (the tell). The income-sized payout is carried by
the quantity, so late-game you are a volume dealer, not a person selling
one Kube for $12 million.

Channels: FleaBay (+10% value), Mercarry (+15% rate), WhatNow Live (+15%
rate), Hype Mode (+10% value), StockyX (+10% value), Scam Radar (flags scams), Goods &
Services Only (scams cost nothing and stop appearing), UV Tag Light (no
counterfeits), PR Apology Template (Heat cools 2x).

**Heat.** 0 to 100. Sketchy tactics add 15 to 35 each, clapping back +6,
flipping a fake +8, the Drop Bot Farm adds 0.0001 per unit per second. It
cools 0.02 per second. At 100: Called Out, profit x0.4 for three minutes,
Heat resets to 45. An apology video (30 Clout) clears it. Relocate resets it.

**Counterfeits.** Pulls from WallyMart (6%), Claw Arcade (5%), Bot Farm
(12%), Convention (8%) and Factory (5%) can be fakes. Fakes sit in a pile on
the Deals tab: toss for an achievement, or flip for 20 seconds of income and
+8 Heat.

## Restock runs: the line, the moms, the kids

Every store you own a unit of gets a restock every 10 minutes. A run has
three phases:

1. **Camp or skip.** The shelf has 10 to 17 units (plus any group-chat
   intel); 4 to 7 rivals are already in line (minus line gear: Folding
   Chair skips 2, Overnight Tent 3). Rivals: Kube Mom (takes 2 to 4), kid
   (1), other reseller (2 to 3), grandpa (1), employee holding stock (2),
   sneaker bro (3 to 4). Show up at opening and 2 latecomers beat you to
   it; camp and the line phase plays out.
2. **Camp.** 45 seconds, shown as a clock from 6:05am to 7:00am over an
   animated parking-lot scene (night turns to dawn, the line stands and
   fidgets, rain and snow fall, the door light comes on). Your spot is a
   live number and what is left on the shelf is recomputed from it. Every
   7 to 10 seconds an event pauses the clock. One-offs fire at most once per camp: you have to pee (ask
   your named neighbor to hold your spot 70/30, just go -2 spots, hold it
   -3s on the doors clock), a coffee run (buy a round: 30s of income, -5
   heat, moms take one fewer each; solo cup: 3s of income; prices are
   shown on the buttons), an employee hands out numbered tickets (4-second
   timed tap: +3 spots and your place is **locked**, nothing but selling it
   can move you back; miss it and lose one), the guy behind you offers
   cash for your spot (60s of income, +5 spots back, clears the ticket),
   rain (stay: +3 spots; car: -2). Gear-gated one-offs only appear with
   the gear you had when the run started: Grandpa needs your chair (-4
   heat and you nap standing from then on, or +2 heat), mall security
   wants the tents down (lose 1 in the shuffle, or argue +4 heat 50/50).
   Repeatable: the "my kid has to pee" cutter (let her -3 heat, refuse +2
   heat with a 40% she gets in anyway), three sneaker bros arriving (let
   them in -3 spots, send them back +2 heat with a 40% they wedge in), the
   kid asleep ahead of you (let him sleep -3 heat, step around him +1 spot
   +2 heat). With a ticket in hand the buttons say so instead of
   promising a spot loss that will not happen. Between events your phone
   works, each once per camp: answer one Marketplace message inline,
   scroll the group for intel (+4 stock on the next run here), or nap (-6
   heat; 35% to lose 2 spots in a chair, 60% standing, 0% with a ticket).
3. **Doors.** 12 seconds (minus any held-bladder penalty). Three taps of GRAB secure one unit, up to your
   carry (4, +3 minivan, +6 "cousins"). Every ~3 to 5 seconds an encounter
   pauses the clock: kid reaches for the last one (spare: -1 unit, -4 heat;
   snatch: +1 unit, +10 heat), mom blocks the aisle (argue +6 heat 50/50,
   compliment her minivan 70% pass, crawl under +3 heat), admin films you,
   Dalton offers to split the shelf (take half, run ends), manager enforces
   the limit (comply: 2 more max; "buying for my cousins": 60% works, 40%
   banned).
4. **Checkout.** Each unit is a real pull from that store (counterfeit odds
   apply), plus cash worth 30 seconds of that store's income per unit. Heat from the
   run is applied. A ban locks the store for 10 minutes: no cycles, no
   restocks, a BANNED badge on the Routes tab.

## Facebook pricing dial

| Setting | Offer value | Feed |
| --- | --- | --- |
| Retail | 0.6x | 60% fair buyers, no Karens, group-approved |
| Fair | 1x | the default mix |
| Scalper | 1.6x | more lowballs, twice the Karens |
| Insane | 2.8x | mostly ghosts and Karens, +0.03 heat/sec |

## Collection depth: variants, sets, chase

The first bot run filled a 72-item binder in 3.5 hours. The fix is depth,
not raw count:

- **Variants.** Every item exists as Standard (70%), Glitter (15%), Glow
  (10%) and Mini (5%), rolled on every pull; luck shifts odds toward the
  rarer ones. 87 items become 348 binder slots. Variant slots add 40% to
  80% of the item's shelf bonus. Variant duplicates flip for 1.5x to 3x.
- **Sets.** Completing a store page in one variant pays +5% (Standard),
  +8% (Glitter), +10% (Glow) or +6% (Mini) profit forever; completing every
  Standard Squishy or Doh pays +15%. 42 sets in all, listed on the Shelf
  tab's Sets view.
- **Chase.** A seventh tier above Grail: five items at roughly 1 in 3,000
  (Five & Under) to 1 in 250 (Factory). Shelf bonus +50% each, duplicates
  flip for a day of income, and a 100-Clout achievement.
- **Gaps filled.** Bullseye went from 3 items to 10 (the endcap food
  squishies), grails from 4 to 8, every store page has at least 6 items.

## Cities, rankings, tutorial, feel

**Relocate picks a city.** When you prestige you are offered two of eleven
cities (never the one you are in). Each carries a perk for the whole run:
Fresno (stores 15% faster), Tampa (offers +25%), Las Vegas (+0.4 pull luck),
Scranton (heat cools 2x), Austin (profit x1.3), Jersey City (offers 30%
more often), Boise (skip 3 in line), Phoenix (carry +4), Orlando (profit
x1.25), Seattle (bot farm 2x), New Orleans (convention 2x). Dayton is the
starting city with no perk.

**Local rankings.** Eleven rivals with fixed net worths from $500 (Little
Timmy) to $1e18 (The Manufacturer). Passing one on lifetime earnings pays
3 to 150 Clout. The ladder is visible on the Hustle tab.

**Tutorial.** Nine steps (tap, buy a unit, hire a manager, camp a restock,
answer a message, buy an upgrade, open a pull, claim a mission, relocate).
Each completes from state and pays Clout. The card hides after step 8 so
the prestige step does not nag.

**Con Weekend.** Saturday and Sunday local time: restock stock x1.5 and a
banner on the Hunt tab. This is the first real-time live event; a backend
would add leaderboards on top.

**Juice.** `src/ui/sfx.ts` synthesizes every sound with the Web Audio API
(no files, works offline, portable to Capacitor). `src/ui/fxbus.ts` lets
the store fire confetti, screen shake and color flashes without importing
React. Pulls scale their celebration to the best rarity in the batch.

## Play-test log

The economy bot (`npm run balance`) plays stores, deals and restocks
greedily. Before the first rebalance the Deals feed and restock cash were
95% of all income and every store unlocked in 16 minutes. After sizing
offers at 3 to 24 seconds of income, restock cash at 30 seconds of the
store's income per unit, and trimming channel and city multipliers to 10
to 30%, a 6-hour perfect run splits 51% stores, 29% deals, 16% restocks,
3% taps, reaches the Factory at 1h 12m and can first prestige at 17m. A
human plays slower, so real numbers land later. The randomized browser
soak (`npm run soak`) runs 150 seconds of random actions with no errors.

## The fiction of automatic cash

Idle income is an abstraction, so the game names it. A store "unit" is a
**run**: one buy-and-flip loop (camp the store, buy the limit, list it,
sell it). Adding runs flips more per trip; milestones double the quantity
per run; a manager repeats the runs while you are away. Every Routes card
shows the math behind its number ("each run flips 4 × Chill Kube: buy at
$6, sell at $41 each") and its progress bar reads buying → listing →
selling. Hype is labelled market price. Taps are curbside flips. The
engine is unchanged; only the presentation makes the money legible. A
real inventory economy (cash only on sale, stock you can be stuck with)
is parked as a possible mid-life "Warehouse" mode.

## Economy tuning

Store table (cost x16 per store, profit/cost ratio falls 38% per store,
cycle doubles). Verified with `npm run balance` (greedy bot, 8h):

| Store | First unit | Profit/cycle | Cycle | Reached by bot |
| --- | --- | --- | --- | --- |
| Dollar Dohjo | $4 | $1 | 1s | 0s |
| Five & Under | $64 | $10 | 3s | 35s |
| Bullseye | $1.0K | $98 | 6s | 1m 24s |
| WallyMart | $16K | $976 | 12s | 4m |
| Hallmarq Cards | $262K | $9.7K | 24s | 11m |
| Wholesale Club | $4.2M | $96K | 48s | 39m |
| Claw Arcade | $67M | $953K | 96s | 1h 23m |
| Drop Bot Farm | $1.07B | $9.5M | 192s | 2h 50m |
| Convention Floor | $17B | $94M | 384s | 3h 54m |
| Factory Back Door | $275B | $930M | 768s | 4h 58m |

A human plays slower than the bot, so the last store is a day-two or
day-three unlock on the first run and a same-session unlock after a few
prestiges. First prestige opens around 30 to 60 minutes for a human.

Offline: managed income x0.5 (base) for up to 2h (base). Clout upgrades
raise the cap to 26h and the rate to 0.75; VIP adds 4h. Returning shows an
offline modal with a "watch to double" offer.

## Currencies

| Currency | Earned by | Spent on |
| --- | --- | --- |
| Cash ($) | stores, taps, flips, rewards | units, managers, cash upgrades |
| Clout (💠, premium) | achievements, missions, daily login, rewarded ads, IAP | pulls, time skips, boosts, perks, piggy bank |
| Street Cred (⭐) | Relocate | Reputation upgrades (spending does not reduce the passive multiplier) |

## Retention systems

- **Daily login** with a 7-day cycling reward track (income, Clout, pulls,
  boost) and a streak counter.
- **Daily missions** (3 per day from a pool of 9) feeding Clout and pass XP.
- **Hustle Pass** (30 tiers, free and premium tracks, seasonal).
- **Achievements** (35) that pay Clout.
- **Piggy bank** collecting 2% of all earnings.
- **Market events** that reward checking in.
- Red-dot badges on tabs when something is claimable.

## Screens

Bottom tab bar, portrait, 520px max width centred on desktop:

1. **Hunt** - tap shelf, hunt meter, daily login, missions.
2. **Routes** - store list with buy x1/x10/x100/max, progress bars,
   managers.
3. **Deals** - Heat meter and apology button, drama ticker, buyer messages
   with Accept / Counter / Decline, counterfeit pile, selling channels.
4. **Shelf** - mystery pulls (Clout or free video), rarity odds, 4-column
   binder with rarity borders, item detail sheet with duplicate flipping.
5. **Hustle** - Relocate card, cash gear, sketchy tactics, Clout perks, Reputation,
   achievements, settings (save export/import, reset).
6. **Shop** - starter pack, VIP, free rewarded boosts with cooldowns,
   piggy bank, Hustle Pass track, Clout sinks, Clout packs, remove ads.

## Content roadmap

- Season 2 pass with a new exclusive item and three new squishes.
- Weekend "Con Weekend" live event with a leaderboard (needs a backend).
- Trade board: swap duplicates with other players (needs accounts).
- Cosmetics: shelf backgrounds, tap effects (pure monetization, no power).
- Art pass v2: hand-tuned paths for the hero items, idle wobble animations
  on the shelf pile, and themed backgrounds per city. (v1, the procedural
  vector sprite system, shipped: see `src/art/`.)

## Seasons (calendar live events)

Four seasons recur every year by UTC date, with no server needed:
Globlidays (Nov 20 to Jan 5, 🍬 Candy Canes), Squishy Hearts (Feb 1 to 16,
🍫 Chocolates), Sellout Summer (Jul 1 to 21, 🍡 Popsicle Sticks), Globoween
(Oct 10 to Nov 2, 🌽 Candy Corn). Each brings six exclusive items (2 common,
1 uncommon, 1 rare, 1 ultra, 1 limited run) with their own sprites and a
seasonal set bonus (+12% / +8% / +9% / +10% profit, permanent). The longest
gap between seasons is now about 4.5 months (Feb 17 to Jun 30). Seasonal items never count toward store pages or family sets,
so a missed season cannot lock a permanent set.

While a season is on: 15% of every pull comes from the season pool
(weighted toward commons); tokens drop from restock units (2 each), pulls
(1), accepted deals (1), the daily login (5) and three daily season
missions (10 to 25 each); the event shop sells each seasonal item once at
15 / 30 / 60 / 120 / 250 tokens, so a full set is about 490 tokens, roughly
two weeks of normal play. Leftover tokens become Clout at 20:1 when the
season ends. The camp line gets seasonal flavor lines half the time.

Testing: `?season=dohlidays` in the URL or `VITE_FORCE_SEASON` forces a
season on (`none` forces off). The tick keeps `s.season.id` in sync with
the calendar, so everything else only checks that field.

## Forced ads and notifications

Two interstitial placements, both skipped for Remove Ads, VIP and the
starter pack's ad-free week, and never closer than 20 minutes apart:
after a Relocate, and after a restock haul screen once the player has
three restocks behind them. Local notifications (iOS) are scheduled on
backgrounding: offline cap reached, next restock ready, the next
season's start (within 45 days, at 9am UTC on the day), and a 48-hour
warning when a live season's set is unfinished.

**Season splash.** The first time a season is live for a save (after the
launch splash and the tutorial choice, never over another overlay) a
one-time card shows the six exclusives as silhouettes with their token
prices, how tokens are earned, the set bonus and the end date. Dismissing
it lands on the Hunt tab. Tracked per season in `seasonSplashSeen`.

**Camp ambience.** The camp phase plays a synthesized wind bed (filtered
brown noise with a slow LFO) that softens and brightens as the sky does,
a car door every so often, sparrows once the sky lightens, and a two-note
door chime when the doors open. It follows the sound-effects setting and
stops with the phase. No audio assets.

**Streak shield and comeback crate.** The daily streak forgives one
missed day per seven: claiming two days after the last claim keeps the
streak and spends the shield, which recharges a week later (the daily
card shows its state). Opening the game after two or more full days
away, on a save with at least two minutes of play, queues a welcome-back
crate: 60 minutes of income plus 1 + days/2 pulls (max 5), shown before
the offline-earnings card and claimed with one tap.

**Doors scene.** The parking-lot scene stays on screen during the doors
phase in a cropped strip: the sign reads OPEN, the line funnels into the
doorway, a shelf counter by the door shows what is left, and your cart
count rides above your figure.

**Balance guardrails.** CI runs the greedy balance bot for a simulated
8 hours on every push and fails if income shares drift outside wide
bounds (stores 35 to 80%, deals 8 to 45%, restocks 3 to 35%, taps under
15%), if the first Relocate is not reachable within 6 hours, or if the
bot gets Called Out more than three times. The table lands in the job
summary.

**Trade board (Shelf → 🔄).** Three offers roll at midnight from the
duplicates on the shelf: a collector (Nana Pat, Group Admin Brenda,
Dalton, the retired guy, the_other_reseller) asks for 2 copies of a dupe
for a piece you do not own at the same rarity, or 3 copies for one tier
up. You always keep one copy, seasonal items are never on the board, and
when every standard at that tier is owned the offer is a missing variant
slot instead. Accepting swaps the copies, counts as a trade for stats,
and shows the piece like a pull.

**Hustle Pass seasons.** Seasons run two calendar months from the
November 2026 epoch and rotate forever through six themes (Kube Fever,
Nana Rush, Glow Up, Bot Summer, Factory Season, Smoosh Season), each
with its own tier-30 premium exclusive. The season number keeps
counting while the themes repeat. On rotation the track resets to tier 0
with nothing claimed; premium is per season (`ss_pass` for season 1, the
consumable `ss_pass_s<N>` after), and a restored purchase for another
season is remembered without unlocking the current one. The Shop shows
the live season's name, blurb, end date and product only.

**Wanted post (trade board).** Open any core piece you do not own and
post it as wanted (one post at a time). On each daily roll, if you hold
a dupe within one tier of it, a collector comes for that exact piece
with 50% odds, certain by the third day, at one copy more than the
usual price. The post clears when you get the piece by any route.

**Comeback crate scaling.** The crate grows with progress: 60 minutes of
income plus an hour per relocation (capped at four hours), and up to two
extra pulls for relocated players. The card lists what changed while
you were away: a live season, restock lines ready, trade offers waiting.

**Pass recap.** When a Hustle Pass season rotates on a save that touched
it, a one-time card shows the tier reached and rewards claimed, names
the new season's final premium item, and opens the Shop.

**Weekly collector digest (iOS).** On backgrounding, saves with ten
minutes of play schedule one notification a week out, replaced on every
backgrounding so it never stacks: trade offers waiting, a standing wanted
post, days left in a live season, streak shield state, dupes to flip.
The comeback card's "what changed" lines are buttons that claim the
crate and open the relevant tab.

**Achievements for the newer systems.** Even Swap (first trade),
Collector's Collector (25 trades), Saw Your Post (a wanted post
fulfilled), Life Happens (the streak shield saved a streak), Thirty
Mornings (30-day streak), Limited Time Only (a seasonal set completed).
Trade board collectors show their portraits.

**Leaderboard rivals in the line.** On Con Weekend, when the backend is
reachable, the top five leaderboard handles (not yours) feed the camp:
one reseller or sneaker bro in the line wears a real handle, and six in
ten opening lines mention one. Pulled with the cloud save on boot.

**Page hints.** Each store page in Shelf → Sets says how many standards
are missing, by rarity, with the pull odds at that store, how many of
them are on today's trade board, and whether the store still needs its
first run.

**Con Weekend goal card.** With the backend reachable, the Con Weekend
banner on the Hunt tab names the next leaderboard row above you and the
units gap to pass them ("beat DeadstockDrew · 7 more units this weekend
passes DeadstockDrew for #3"), computed from the board snapshot pulled
with the cloud save.

**More sound.** From the synth system: a register drawer and coin at
checkout after a restock, a soft thud on a declined offer, two clicks on
a counter, a buzz on a scam chargeback, the cargo van pulling away on
Relocate, and urgent beeps when the ticket hand-out starts.

**Player-type simulations.** `npm run players` runs three bots through
a simulated week in sessions with offline earnings between them: casual
(2 × 4 min a day), collector (4 × 8 min, spends Clout on pulls, trades),
whale (collector plus starter pack, VIP, Clout packs). The report lists
the first wall (20+ greedy checks with nothing affordable), minutes
stuck, first Relocate, pass tier, seasonal set progress, shelf slots,
trades, restocks, and whether a free collector finishes the set. CI
prints it on every push.

**Remote config.** On boot with a backend configured the client fetches
`/v1/config`: profit, speed, offer-rate and market-event cadence
multipliers (each 0.25 to 4), two switches (rewarded ads, interstitials)
and a message shown once as a toast. Defaults are neutral so the game is
identical offline. The server stores one whitelisted, bounded JSON blob
written through `PUT /v1/admin/config` with the admin token. With ads
off, rewarded placements become instant claims and interstitials stop.

**Pass XP outside missions.** Each restock unit grabbed is 4 pass XP and
each trade board swap is 15, so a two-session-a-day player sees the
track move without finishing missions.


## Live-ops message and refresh (Dec 1)

- The remote `message` is a header banner ("From the Camp the Line
  team") with a dismiss button, not a one-shot toast. Dismissing stores the
  exact text in the save (`remoteMessageSeen`), so the banner stays hidden
  across launches until the text changes. Blank or whitespace hides it.
- Remote config is fetched on boot and again whenever the app returns to the
  foreground, with a 10-minute minimum gap (`REMOTE_REFRESH_MS`), so an ad
  kill switch or a weekend multiplier reaches players inside a session.
- `public/admin.html` is the phone-friendly editor for the dials (see
  `docs/ci.md` section 9).


## Streak milestones (Dec 2)

- On top of the 7-day daily reward loop, the login streak pays a bonus at
  7 days (3 free pulls), 14 (60 Clout), 30 (5 pulls) and then every 30 days
  (`STREAK_MILESTONES`, `STREAK_REPEAT_EVERY`). The streak shield still
  protects the count. The Hunt daily card shows "N days to <milestone>" so
  the next bonus is always visible; `stats.streakMilestones` counts them.
- Header banners (team message, market event, season, boosts) collapse into
  one strip that rotates every 5 seconds with dots when more than two are
  live, so the Hunt shelf stays on screen on small phones.
- `public/press/` is the public landing page and press kit (trailer,
  screenshots, fact sheet, asset downloads). Store badges are placeholders
  until the listings exist (backlog #44).


## Daily pulls reveal and live-ops stats (Dec 3)

- `claimDaily` returns every pull it granted (the day-3 and day-6 free
  pulls plus any milestone bonus) and the store opens the usual reveal
  overlay for them, so a login reward never lands silently on the shelf.
- The admin page has a "Last 7 days" panel backed by `/v1/admin/stats`:
  players, installs, D1/D7, starter-pack conversion, a per-day table
  (installs, DAU, rewarded ads per DAU, restocks, purchases), grants and
  platforms. Same token field as the dials; nothing is stored.
- The press page trailer is served as WebM first with the H.264 file as
  fallback.


## Scalper's Report (Dec 3, second round)

- The save keeps a per-day log (`log[date]`: restocks, units grabbed, best
  haul, haul cash, flips, flip cash) for the last 8 days. Restock runs,
  accepted and countered deals, duplicate sales and fake flips feed it.
- `weeklyReport(s, now)` sums today and the six days before and picks a
  verdict: quiet week, full-time scalper (10+ restocks and 10+ flips),
  professional camper (10+ restocks), marketplace shark (15+ flips), steady
  hustle (5+ active days), else weekend warrior.
- The Hustle tab shows it at the top with a Share button: Web Share where
  available, otherwise the text and the site link go to the clipboard.
- Admin stats panel: 7/14/30-day range and a DAU sparkline. The press page
  Open Graph tags carry absolute URLs from `VITE_SITE_URL`.


## Report image, pulls and Clout in the log, live press line (Dec 4)

- `src/ui/reportImage.ts` draws the weekly report as a 1080x1080 PNG
  (canvas only, system fonts). Share sends it as a file where the share
  sheet accepts files, otherwise shares the text; on desktop it downloads
  the PNG and copies the text.
- The day log also records pulls and Clout gained. The tick compares the
  pull counter and the Clout balance with `logMark` and credits increases
  to today; spending Clout never subtracts. Active days count pulls too.
- The press page carries the pass calendar and seasonal event dates as JSON
  (`{{LIVE_JSON}}`, filled by the build) and computes the "Now:" line in the
  browser, so it stays current between builds.


## Monday report and day dots (Dec 5)

- On the first open of a Monday (local time), players with at least ten
  minutes of play see the Scalper's Report as an overlay (after offline
  earnings and comeback crate, before the season splash) with Share and a
  "New week, let's go" dismiss. `reportShownWeek` in the save limits it to
  once per week; `weeklyReportDue` and `markReportShown` are the engine
  side.
- `WeeklyReport` carries `activeDots` and `dayLetters` (oldest to today),
  shown as seven lettered circles on the Hustle card, the overlay and the
  share image.
- The press page ends with a six-question FAQ.


## Week-over-week report (Dec 6)

- The day log keeps 15 days so `weeklyReport` can total the week before
  (`prev`, days 7 to 13 back, null when nothing was logged then). The Hustle
  card, the Monday overlay and the share image show an up or down arrow per
  tile against last week; equal shows "=" on the card.
- `src/ui/ReportTiles.tsx` is the one component for the tiles and day dots.
- Overlays dim a little more and blur the page behind them.
- `public/robots.txt` and `public/sitemap.xml` ship with the Pages site; the
  admin page is disallowed from indexing.


## Personal best and social card (Dec 7)

- `personalBest(report)` names the tile that beat last week by the biggest
  margin, at least 1.5x (`PERSONAL_BEST_RATIO`), as "Personal best: 11
  pulls, up 267% on last week." It shows under the verdict on the Hustle
  card, the Monday overlay and the share image, and is appended to the
  share text.
- Share image arrows moved next to the tile label.
- `npm run og` renders `public/press/og.png` (1200x630), now the press page
  Open Graph image.

## Dec 10 additions

- **Personal-best Clout.** The first time in a week the Scalper's Report
  carries a "Personal best" line (a tile up 50% or more on last week), the
  player gets +5 Clout with a toast, whether the report opened itself on
  Monday or from the Hustle card. Tracked by `bestAwardWeek`; one award per
  week (`claimPersonalBest`, `PERSONAL_BEST_CLOUT`).
- **Report image fit.** The verdict is drawn at 52px when it fits one line,
  else 44px; the best line now sits a fixed 48px under the verdict's last
  line instead of a fixed y, so two-line verdicts no longer crowd it into
  the tiles (`fitVerdict`, `bestLineY` in reportImage.ts).
- Store listing screenshots regenerated from the current build
  (`npm run shots:store`).

## Dec 11 additions

- **Streak-at-risk banner.** From 6pm local time, if the daily login has
  not been claimed and the streak is 2 days or more, the header shows a red
  "N-day streak at risk" banner; tapping it opens the Hunt tab. It joins
  the rotating strip when more than two banners are live
  (`streakAtRisk`, `STREAK_RISK_HOUR`).
- **Item renames (trademark pass).** 29 display names that matched real
  NeeDoh, Taba, Smushers or Laffy Taffy products were replaced with
  invented ones (Chill Kube, Frost Kube, Wobble Glob, Jelly Drop, Smoosh
  Set, Pillow Puff Squish, Snack Attack Nana and so on). Item ids, stats,
  stores and set membership are unchanged, so saves migrate untouched.
  Full list and reasoning in docs/naming.md.
- Smoke captures skip the tour after its own screenshot, so the listing
  images no longer carry the step card.

## Dec 12: the game is now Camp the Line

- Title changed from "Scalping Squishies" to **Camp the Line** after the
  trademark check in docs/naming.md (SQUISHIES is a registered video-game
  word mark; "Squish" is defended by the Squishmallows owner). Subtitle
  "Idle Flip Tycoon", tagline "Restock. Flip. Get banned."
- Touched: splash, page title and description, web manifest, header
  notice, feedback mail subject ("Camp the Line feedback"), weekly report
  share text and image, press kit, privacy and support pages, admin page,
  Capacitor appName and appId (`com.oneycollectibles.camptheline`),
  fastlane app id / SKU / ipa name, Android packageName in the workflow,
  Fly app name (`camp-the-line-api`), workflow display names, all docs.
- Regenerated: app icons and splash images, social card (og.png), feature
  graphic, app preview video and the press-kit trailer (mp4 and webm),
  store screenshots.
- Kept on purpose: the repo folder `scalping-squishies`, the npm package
  name and the workflow file names, so CI path filters, the daily task and
  the published artifact keep working.

## Dec 12 additions

- **Streak reminder notification.** When the app goes to the background
  with a 2+ day streak unclaimed, a local notification "N-day streak at
  risk" is scheduled for 8pm local time (`streakReminderAt`,
  `STREAK_REMINDER_HOUR`). Native: Capacitor LocalNotifications, id 7,
  cancelled and rescheduled with the other return notifications. Web: a
  Notification while the tab is alive, only where permission was already
  granted; the game never prompts for it.
- Streak banner is a keyboard-reachable button. Splash tagline and page
  description now read "Restock the drops. Flip the dohs. Get banned."
- Preflight fails if "Scalping Squishies" reappears in player-facing files.

## Dec 13 additions

- **Reminders switch** (Hustle → Settings). New `settings.reminders`
  (default on, migrates in). The row shows the permission state: Turn on
  (asks the OS/browser once, from the tap), On/Off, Blocked (points to
  device settings) or Unavailable. Off cancels every pending local
  notification (`enabled` on `scheduleReturnNotifications`). Web players
  can now opt in to the 8pm streak reminder.
- Privacy policy and support FAQ describe the local notifications and how
  to stop them.

## Dec 14 additions

- **Almost there** (Shelf, All and family views). A card above the grid
  lists up to two unfinished sets that have at least one piece, fewest
  missing first, bigger bonus on ties (`nearestSets`). Tapping it opens the
  Sets view. Hidden until a set is started.
- The tutorial bubble adds bottom padding to the page while expanded, so
  the last card scrolls clear of it.
- Service worker cache is `camp-the-line-v2`; the old `scalp-street-v1`
  cache is dropped on activation.

## Dec 15 additions

- Family word "Doh" replaced by **Globs** (user decision). Every Glob,
  Globlidays, Globoween, Dollar Glob Stop, Mini Glob, Giant Glob, Glob
  Heartz, Press-Glob, Mop-Top Glob, Glob Dealer, "Flip the globs" tagline.
  Ids (`doh_*`, family key `doh`, season ids) are unchanged, so saves and
  tests keep working. Preflight guards against the word coming back.
  OG card, feature graphic, store shots, app preview and press trailer
  regenerated.
- **Set complete celebration.** The store compares finished set ids once a
  second against the last check; any new one gets a toast ("Set complete:
  Dollar Glob Stop · standard! +5% profit on every flip", tap opens the
  Shelf), the achievement sting and confetti (bigger for a family set). The
  first check after a load, import, cloud adopt or reset only records, so an
  existing save never re-celebrates.
- An all-counterfeit pull batch no longer opens an empty reveal overlay.
- `public/404.html` is the Pages site's not-found page.

## Dec 16 additions

- `requestTab(tab, view?)` can carry a Shelf sub-view; ShelfTab consumes
  `shelfViewRequest` once and switches its filter. The set-complete toast
  uses it to land on Sets.
- Shelf filter buttons carry aria-labels, aria-pressed and tooltips.
- iOS builds set CFBundleShortVersionString from `VITE_APP_VERSION` so
  TestFlight, the Android build and the in-app Settings line agree.

## Dec 17 additions

- Season missions carry per-season names (`SEASON_MISSION_NAMES`): Squishy
  Hearts ("Crush Season", "Secret Admirer", "Box of Chocolates"...) and
  Globoween ("Trick or Tap", "Graveyard Shift"...). Globlidays keeps the
  pool names. Ids, targets and rewards are shared, so saves carry over.
- Web install: `src/platform/install.ts` captures `beforeinstallprompt`;
  Settings shows an Install row with a button (Chrome, Edge, Android) or
  Safari's Share-sheet steps (iOS). Hidden in the native apps and once the
  page runs standalone.
- Emoji-only buttons on Hunt, Shop and Boost have spoken labels.

## Dec 18 additions

- **Collection milestones** (`SHELF_MILESTONES`, `shelfCompletion`): 10, 25,
  50, 75 and 100 percent of every item in every variant pay 10, 25, 60,
  120 and 300 Clout once each, as achievements (Shelf Starter, Quarter
  Binder, Half the Hobby, Serious Collector, Completionist). Season items
  are not counted. The Shelf header shows the percent and slots to go.
- Confetti and screen shake are skipped under prefers-reduced-motion.
- Crash reporting: `src/net/crash.ts` turns uncaught errors, unhandled
  rejections and render crashes into `client_error` events (5 per session,
  de-duplicated by name and message). `ErrorBoundary` wraps the app with a
  reload card. `/v1/admin/stats` returns `clientErrors` (total, users, top
  messages) and `npm run dashboard` prints them.

## Dec 19 additions

- Shelf header: a thin gold progress bar spans the current milestone band
  (for example 10 to 25 percent). Crossing a milestone fires a dedicated
  toast with confetti that opens the Shelf.
- Toasts can carry an `action` (tap runs it) via `toastAction`; used for
  the web update prompt.
- Service worker v3: same-origin only, API paths skipped, `/assets/`
  cache-first, everything else network-first with the cached shell as the
  offline fallback for navigations. A new worker activating in an open tab
  shows "New version ready. Tap to reload."

## Dec 20 additions

- Daily mission pool grows to 19 with `trades`, `dupes` and `sets`
  counters (board trades, Shelf duplicate flips, any set completion) plus
  a 500-tap mission. Rolls stay three per day.
- `setCompletionLines`: three or more sets finishing in the same second
  become one summary toast with the combined bonus.
- Store builds are iPhone-only and portrait-only (Android portrait too).
  App Store Connect therefore needs only the 6.7-inch screenshots already
  in `docs/store/`.

## Dec 21 additions

- `eligibleMissions(s, ctx)` filters the daily pool by what the player can
  move today (open trades, duplicates on the shelf, a set within three
  pieces, ads available). Fewer than three eligible falls back to the
  whole pool. `rollMissions` takes an optional context.
- Overlays carry dialog semantics; the toast stack is a live region.
- The game page has Open Graph and Twitter card tags pointing at the
  press OG image, and a canonical link.

## Dec 22 additions

- Fourth season, Sellout Summer (Jul 1 to 21, Popsicle Sticks, +9% set
  bonus): six items (`ss_*`) with sprites, three line-flavor beats and a
  themed name for all eight season missions. Test with
  `?season=summersellout`. A test now walks the whole year and asserts no
  two season windows overlap and every season names all eight missions.
- Linked toasts are keyboard-operable: focusable (`tabIndex=0`), Enter or
  Space activates, Escape dismisses, visible focus ring.
- Missions refresh at midnight while the app stays open (once-a-second check
  in `frame`, toast "New daily missions are in." linking to Hunt). Before,
  only a reload rolled the new day.
- The daily mission roll asks the live provider whether a rewarded ad can
  show (`provider.ads.isReady`) and skips ad missions at the daily rewarded
  cap, so native players without a loaded ad are never given an ad mission
  they cannot finish. Closes backlog #100.

## Dec 23 additions

- `seasonWeather(seasonId)` picks the camp scene's ambient weather: snow in
  Globlidays, heat shimmer plus a lawn sprinkler in Sellout Summer, nothing
  otherwise. The rain encounter always overrides it.
- Tab bar is an ARIA tablist with roving focus (`nextTab`): arrows move and
  wrap, Home/End jump. Escape closes the top overlay with its default
  action (offline: Collect; comeback: open the crate; pulls, recap, report,
  season splash: dismiss). Restock and relocate overlays are untouched.
- Web purchases: `withWebCheckout` wraps the web provider; products with a
  checkout link open it with the device id as `client_reference_id` and
  resolve `pending`. The store toasts, polls `cloudClaimGrants` every 5 s
  for 3 minutes, and `restorePurchases` also claims cloud grants. The
  server verifies Stripe signatures (5-minute window), grants one per
  session or invoice, maps subscription customers to users so `invoice.paid`
  renewals extend VIP with a day of grace. Nothing is granted client-side.

## Dec 24 additions

- Pity timer on pulls: `stats.pullsSinceRare` counts pulls below Rare; at
  15 the next pull rolls with a Rare floor (`rollRarity(..., minTier)`), and
  a page whose own weights stop below Rare still yields a Rare. The Shelf
  pull card shows "Guaranteed Rare or better in N pulls" with a meter.
  Counterfeits do not rewind the counter.
- Escape in gameplay overlays: haul screen → Back to the car, done phase →
  Check out, relocate sheet → Not yet. Live camp and doors phases ignore
  Escape so a run is never skipped by accident.
- Refund reversal: grants carry a processor `ref` (payment intent or
  subscription id) and a `revoked_at`. Full refunds and deleted
  subscriptions revoke; revoked grants leave the entitlement list and,
  once claimed, are reported to the client, which runs `revokeProduct`
  (perks end now, Clout clawed back to zero, pulls and income stay) once
  per grant id.

## Dec 25 additions

- Lucky Hour: `luckyHourFor(dayKey)` hashes the local calendar date into an
  hour between 10:00 and 21:00, so every player on the same day shares it.
  `luckyHour(now)` returns the active window or tomorrow's once it has
  passed. `computeModifiers` adds +0.5 pull luck during the hour. The Shelf
  pull card names the time, the frame loop toasts at start (confetti) and
  end, and native builds get a local nudge ten minutes before.
- `PullView.pity` marks a pull the pity timer forced; the haul screen says
  "Pity timer paid out".
- RevenueCat refunds: grants from the webhook carry the original
  transaction id as `ref`. CANCELLATION with `cancel_reason` CUSTOMER_SUPPORT
  and EXPIRATION revoke grants that still have time left; other
  cancellations keep access to the paid-through date.

## Dec 26 additions

- Lucky Hour surfaces: a header banner counts down during the hour before
  and shows time left while on (tap goes to the Shelf); web gets a
  Notification ten minutes ahead where permission was already granted;
  mission `q_lucky3` "Golden Hour" counts pulls during the hour
  (`luckyPulls`) and is only rolled while today's hour is ahead or on
  (`MissionContext.now`).
- Header strip semantics: the rotating strip is a labelled group (no live
  region, so screen readers are not interrupted every 5 seconds); streak
  and Lucky Hour banners are keyboard buttons.
- `applyGrants(s, claimed, entitlements, revoked, now)` is the pure core of
  the cloud grant sync. Subscription grants mark the transaction but leave
  the expiry to the entitlement list, so a renewal claimed alongside the
  original never stacks weeks.

## Dec 27 additions

- The weekly Scalper's Report counts pulls made during Lucky Hour
  (`DayLog.luckyPulls`, summed into `WeeklyReport.luckyPulls`) and shows a
  line under the tiles when any landed. Older logs without the field read
  as zero.
- The header strip (three or more live banners) pauses while the pointer
  or keyboard focus is on it and has previous/next buttons; `stripIndex`
  is the pure picker.
- Store listing text lives in `docs/store-listing.md`; `npm run
  store:metadata` writes it to `fastlane/metadata` for `fastlane ios
  metadata`, which uploads listing text to App Store Connect without a
  build. Preflight fails when the doc breaks an Apple limit or the
  generated folder is stale.

## Dec 28 additions

- Login calendar: the Hunt tab's daily card shows the 7-day reward cycle
  as a row. `dailyCalendar(s, now)` marks each day claimed, today or
  upcoming from the streak and the shield rule, so a broken streak shows
  the cycle restarting at day 1. Day 7 (25 Clout) is highlighted.
- The weekly report's Lucky Hour line carries a week-over-week arrow and
  can be the personal-best tile (`prev.luckyPulls`).
- `npm run store:metadata` now also writes Play Console listing text from
  `docs/play-listing.md` into the fastlane supply layout (title, short and
  full description, default changelog) with Google's limits enforced.

## Dec 29 additions

- Login calendar days are buttons. Tapping one toasts the reward and when
  it lands ("Day 3: 1 free pull, in 2 days."); the check mark animates in
  when today's claim lands. Store action `previewDailyReward(day)`.
- Touch targets: `.btn.sm` has a 34px minimum height and the header strip
  arrows are 32px wide. A Playwright sweep of every tab for controls under
  28px, unnamed controls, images without alt and heading jumps found only
  the two shop buttons; the sweep script is a backlog item to keep in CI.
- Android workflow: the Play upload now sends release notes generated from
  `docs/play-listing.md`, and an opt-in step uploads the listing text with
  fastlane supply when the `SS_PLAY_UPLOAD_LISTING` variable is true.

## Dec 30 additions

- Under the login calendar, once today is claimed: "Come back tomorrow
  for <icon> <reward>." from `nextDailyReward(s, now)`, which wraps to day
  1 after day 7.
- `tests/smoke-a11y.mjs` (CI step "Accessibility and touch-target sweep")
  fails the build on controls under 28px, controls without an accessible
  name, images without alt text, or heading-level jumps, across the header,
  all six tabs and the four main overlays.
- App Review notes (how to reach ads, sandbox purchases, pull odds, the
  restock run; no login; parody disclaimer) are a section of the store
  listing doc and generate into deliver's review_information folder.

## Dec 31 additions

- From 6pm, while a streak of two or more days is unclaimed, the login
  calendar shows "Claim before midnight to keep your N-day streak" with the
  shield state (ready: one missed day is forgiven; recharging: a miss
  restarts at day 1). `streakRiskLine(s, now)`.
- The accessibility sweep now measures colour contrast for text under 14px
  (composited backgrounds, gradients skipped) and fails under 4.5:1. The
  shop's price badges are dark-on-red (6.5:1) instead of white-on-red.
- iOS workflow: TestFlight notes come from the listing doc, and the listing
  text plus App Review notes can be pushed with an opt-in variable, the
  same shape as the Android workflow.

## Jan 1 additions

- The evening streak line offers "Remind me at 8pm" when reminders are
  off. One tap asks for notification permission and switches reminders on
  with the same rules as Settings; after 8pm the button reads "Remind me
  tomorrow".
- The accessibility sweep checks every text node's contrast: 4.5:1, or
  3:1 for large text (24px+, or bold 18.66px+).
- Web install: the manifest carries six narrow screenshots and three
  shortcuts. `?tab=<id>` opens the game on that tab (`CONFIG.startTab`),
  which the shortcuts and any deep link can use.

## Jan 2 additions

- "Not tonight" beside the one-tap streak reminder hides the nudge for the
  rest of the day (`reminderNudgeSnoozedOn`); it returns the next risky
  evening.
- Between seasons the Hunt tab's season slot shows a dashed teaser card:
  the next season's icon, name, days until it starts, its blurb and what it
  brings, plus a reminders hint. Globlidays ends Jan 5, Squishy Hearts
  starts Feb 1, so this is what players see in between.
- Web install on desktop: three 1280x720 wide screenshots composed from the
  smoke captures (headline left, phone frame right), generated by `npm run
  shots:wide` and listed in the manifest.
