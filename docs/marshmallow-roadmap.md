# Marshmallow Quest roadmap

The daily expansion pass reads this file first, builds the next items, and
updates it. Keep entries short. Dates are when something shipped.

## Vision

A full-length 16-bit action adventure: five regions, five dungeons, five
bosses, a cast of marshmallow buddies with skills, equipment and side
quests, a reactive world (day, night, weather), and presentation that holds
up next to the SNES classics. Single HTML file, no build step, phone-first.

## Phases

### A. World (regions, dungeons, bosses)
- [x] Sugarfield overworld, Toasty Woods, Donut Village (Nov 6)
- [x] Cinder Cave + Magma Toad (Nov 8)
- [x] Ember Keep + Pyre Lord, three wings of puzzles (Nov 7-8)
- [x] Glaze Grotto, optional dungeon (Nov 9)
- [x] Frosted Peaks region: snow, ice sliding, cold meter that inverts the fire rule, Snow Slime and Icicle Bat, Sugar Glacier dungeon, Frost Marshal boss, Mitten Charm, Seal 5 (Nov 20)
- [x] Caramel Coast region: tide pools on the clock, Crab Knights, Caramel Jellies, the Sugarplum wreck, Kraken boss, Captain's Compass, Seal 6 (Nov 22)
- [x] Sky Bakery region: cloud platforms over open air (falling), crust planks, gusting wind rects with lulls, Sugar Gull and Burnt Crumb, Cloud Glaze topping, updraft entrance gated on the Mitten Charm (Nov 26)
- [x] Gauntlet third wave: the Oven Lord joins after the Pyre Lord; best times will be slower than before (Nov 28)
- [x] Elder and Granny lines about the sky and the oven (Nov 28)
- [x] The Great Oven: Oven Lord boss (bake fan, stomp trail, coil rows in phase 2) in a brick arena with coil walls, name card, Oven Mitt reward (Nov 27)
- [x] Throne room finale: sealed door, outer floor ignites in phase 2, ember reinforcements, falling cinders with a ground mark (Dec 1)
- [x] Victory cutscene after the King is freed, built on a general scripted cutscene system (Dec 2)
- [x] The King cheers from his cage in phase two (Dec 3)
- [x] Arrival scenes for all eight regions on first entry through a warp, via playScript() (Dec 3)
- [x] Arrival vistas zoom in 25% and back (Dec 4)
- [x] The Keep's arrival pans up the carpet to the boss door; arrivals take a pans list (Dec 5)
- [x] Sugar Lighthouse: optional three-floor tower on an island off the Caramel Coast (second low-tide causeway); crate-and-plate hall with Keeper Shelby, windy gallery over open air with three planks, lamp room with the beacon; Keeper's Glaze, Lamplighter badge (19), quest entry, arrival card, night beam over the bay, demo vignette, lamp mark on the pause map (Dec 14)
- [x] Candy Cane Forest: optional region southeast of Sugarfield with a new solid tile (N, candy cane pole) and a new enemy family: Peppermint Beetles (roll, armored while rolling, soft while dizzy) and Licorice Vines (hidden and harmless until close, grab and snare, rest in the open); Minty the hermit, the sweet spot chest with Cane Sprinkles, Cane Walker badge (22), quest entry, arrival card, pause map box, rain and bird ambience (Dec 18)
- [x] Postcards: POSTCARDS in 08-mechanics (npc id -> who, place, coins, wish, ask, thanks), keyed by the scrapbook's place string (areaName()); postSent/postCount/printsOf/sendPostcard (marks the print e.sent=id, pays coins, bumps G.stats.sent, saves); talk() appends the wish once after the first photo (flag postwish_<id>) and the ask whenever an unsent print of the place exists, then the say callback opens the Give it / Keep it ask; scrapbook grid stamps SENT and the view says who has it; quest 'post' under village, badge Wish You Were Here, Stats row 'n taken, m sent', G.post saved per slot; a tip on the first print (Jan 2)
- [x] Bug: the manor is an interior, so areaName() called it 'Village' in melt reports and prints; it now names itself (Jan 2)
- [x] Meringue Loft: 04-maps-47-loft.js, 32x20 over air, three clouds (1..6 x 9..14, 12..18 x 8..15, 22..30 x 2..16) joined by 'E' planks at row 11 under two gusty wind boxes; sky warp (37,12) <-> loft (1,12) with a sign on the sky's east cloud; kind 'regent' (mini, fly, hp 8, +3 Hard, +2 NG+) with states circle (orbits Puff at z 14, 130 frames, 90 in phase two) -> dive (x2, x3 in phase two, 3 px a frame, contact 0.1) -> perch (100 frames, 70 in phase two; six 'who' crumb shots in phase two); damageEnemy glances off it unless perched, with a tip; death grounds the gulls, sets regentDead, nest chest (29,3) gives capregent -> hat 'regent' drawn as a crust ring with three feathers; quest 'loft' under sky, badge Crown of Crust, ARRIVALS, checkpoint map, trigger reset, pause-map sky, sky ambience; shots gained a generic s.who cause (Jan 1)
- [x] NG+ hazards for the wreck (a deck gust), the manor (two flues) and the loft (a gust on the middle cloud) (Jan 1)
- [x] Stick menus (user report, Dec 31): axisDir() in 00-core gives the gamepad stick and the touch stick angular hysteresis (a held direction keeps its vote until the other axis beats it by 1.6x), release below 0.3, a 420 ms first repeat then 170 ms; the pause, title and choice menus no longer flip on a diagonal wobble (e2e58)
- [x] Save clarity (user report, Dec 31): a Save game row in PAUSE, SYSTEM with a green note naming the slot; every save in play shows SAVED at the HUD's top right for about two seconds and tips once about doors, chests, beds and the menu; the help screen and the quit prompt say the same (e2e58)
- [x] New Game+ hazards: NG_HAZARDS in 08-mechanics (per map, kinds flue/bramble/gust/icicle with x,y,w,h,dx,dy), G.hazards built in loadMap by mapHazards(name) only when G.ngplus; updateHazards() in the play tick (flue 240-frame cycle on from 170, burns Puff 0.1 and damageEnemy 0.5 on ground enemies at ignition; bramble snares 8 and scratches 0.04 every 45; gust moveEnt 0.6 a frame while inside; icicle hang/fall/shard/re-arm 200, chill 0.3 + hurt 0.06, falls when Puff is in its column within six tiles below); drawHazards(cx,cy) at the top of drawEnts; tip 'nghaz'; badge Twice Baked from G.flags.ngClear set in the win branch; 15 maps, 26 placements, all probed free (Dec 31)
- [x] Bug: a first visit to a map with NG+ extra enemies crashed, nearestFree read m.solidObj before refreshSolids built it; extras now use spawnTile (Dec 31)
- [x] Dream Lord halo brightened with an outer ring and a light (Dec 31)
- [x] The Dream Oven: 04-maps-46-dream.js, 20x60 with three camera rooms joined by one-tile gaps (cave remix rows 41..58 with the wake warp at (10,59) to home (8,2); glacier remix rows 21..38, ice everywhere but the spine; keep-as-oven rows 1..18 with the trigger on row 12 and a campfire); dreamReady() is badgeCount()>=20 && bossDead, and the bed ask grows a Dream option that calls startDream() (sleep bookkeeping, then a fade into the dream); fireTrigger('dream') spawns kind 'boss' with b.dream=true (violet halo in drawEnemy), the castle-only phase-two theatrics skip on their own; the boss death branch has an e.dream case before the castle one: dreamDead, Dream Glaze (TOPPINGS.dream, a slow toast drain in the play tick), a fade home at morning; melting in the dream falls through to lastHome because 'dream' is not a checkpoint map, with areaName 'the Dream Oven'; quest 'dream' (hidden while locked), badge Sweet Dreams, ARRIVALS, ambient hum (Dec 30)
- [x] Snacks survive a save and load (G.snack on the slot) (Dec 30)
- [x] Pim's Pantry: SNACKS/SNACK_IDS/SNACK_DUR in 04-maps-00-core (so the market map can build the shop list); Pim npc at market (3,7) with shop entries {snack:id} plus {id:'tradein'}; shopMenu filters snacks by pantryToday() (three of six, index (dayN*2+k)%6, so the shelf repeats every three days and every snack shows within three), prints no price for a free row, eats a snack on purchase (eatSnack: G.snack={id,t}, one at a time) and hands the trade-in row to tradeIn(), which lists owned unworn toppings at six sprinkles each; updateSnack() ticks in the play tick and posts a banner when it wears off; effects hook into the speed line (pepper), chill creep (mintleaf, like the mitten), hurtPlayer (caramel 0.5), drop roll (lucky +0.25), darkness and fog radius (glow), and a slow toast drain (cocoa); HUD label with a timer bar top-left when no gauntlet clock; dayN counts midnights and sleeps, saved per slot; Clock stats row names the day (Dec 29)
- [x] Record board plaques wear their boss's colour (PLAQUE_COL) so the two G plaques read apart; hail is heard on the roof inside the tower and the glacier (Dec 29)
- [x] Record board: nine non-solid 'plaque' objects at castle (37,4..12), one per RUSH_ORDER entry, with a sign at (35,4); BOSS_FLAG_OF maps a rush kind to its BOSS_FLAGS flag; a beaten boss's plaque asks for a rematch and startRematch(i) builds G.gauntlet {rush:true,rematch:i,i} so rushSpawn, the arena-aware boss code (marshal slimes, no throne ring) and rushKill are reused; rushKill goes straight to stage 3 for a rematch and finishRush hands off to finishRematch(), which keeps G.bestBoss[kind] (saved per slot, reset in resetWorld) and says the result; HUD clock names the boss; quest 'rematch' and badge Second Helpings (rematchCount()===9); the pedestal is refused during any gauntlet (Dec 28)
- [x] Four Seasons badge: seen_storm/seen_fog/seen_hail flags set in updateWeather when the weather expresses on the current map (Dec 28)
- [x] Weather pass: G.weather is one of clear|storm|fog|hail (pickWeather(): 28/14/12/46 percent), and the next roll is chosen ahead as G.nextWeather (saved) so the game can forecast it; fogHere() on coast, overworld, forest and swamp exteriors draws drawFog() (a pale blanket on the darkness buffer with a clearing around Puff and around lights) plus drifting 'fog' amb wisps, and updateEnemy treats a non-boss monster as calm beyond 56px; hailHere() on peaks and sky spawns G.hail stones {x,y,t,dur:40} every 20 frames (14 on Hard), half of them near Puff, drawn as a growing shadow and a falling pixel, and hailLand() chills Puff 0.2 with a nudge and does 0.5 to ground monsters that are not bosses or flyers; rain in the swamp deepens mud (0.4 instead of 0.55); the village weather stone object 'wstone' at (27,49) reads the sky now and the chalked forecast with the time of the next change; pause STATS gets Clock with the kind and a Forecast row (13 rows now, 11px spacing); ambient hail ticks and a fog horn; CAUSE_NAMES hail and chill() names hailstones (Dec 27)
- [x] Licorice Rail Yard: 04-maps-45-yard.js, 40x30 off the west wall of the Sugar Mines entry hall (mines m.t[24][2] opened, warp (2,24) to yard (37,20)); one clockwise rail loop (6..32, 6..22) with three spurs ending in 'buffer' objects (solid, drawn striped, squashed when jammed); levers ya/yb/yc with at/off/on as in the mines plus jamText; the train enemy (mkEnemy kind 'train': mini, hp 3, w18 h14, rides with ri/rj/di/dj/rt/tspeed using railNext so the levers steer it); damageEnemy returns early for e.train with a tip; trainCrash(e) when railNext finds nothing: hp--, jams the buffer's lever (jam_<id>) and throws it back, reverses, tspeed x1.3, two embers on fixed offsets, CRASH banner; third crash sets trainDead, chest yardchest gives capconductor (hat 'conductor'), badge 'Right of Way', quest 'yard', ARRIVALS, CAUSE_NAMES, audio yard branch; loadMap resets trig_train and the jams while the train is alive. Not in BOSS_FLAGS or RUSH_ORDER: there are no rails in the trophy room (Dec 26)
- [x] Scrapbook: savePhoto() also calls addScrap(big), which keeps a 96x72-fit PNG data URL with place, caption, time of day and an id in localStorage under marshmallow-quest-scrap-s<slot> (SCRAP_MAX 24, oldest dropped, and dropped further if storage refuses); scrapList() sorts by place in order of first appearance and caches Image objects keyed by slot; G.scrap overlay from the System row with grid, view, tear out via ask(), B or START closes (Dec 25)
- [x] Toffee Tower: optional five-floor dungeon off the Frosted Peaks (04-maps-34-tower.js, 16x63, one camera room per floor); new tiles h (drip shaft: onDrips() slows x0.6 and blocks A and B) and T (toffee: inTaffy() slows x0.5 and zeroes knockback in hurtPlayer); G.taffy puddles with the same effect, decayed beside goo; drip enemy (harmless, drops a sticky shot when Puff is within 150 px, every 100 frames); sticky shots snare 50; Sir Chewy mini-boss (recoloured KNIGHT, swing snares 40, toffee fan of 3 then 5, late swings leave puddles); plume hat, Sticky Fingers badge, quest, arrival, checkpoint, ninth rush course, BOSS_FLAGS 9 (Dec 24)
- [x] Boss Rush: the trophy room pedestal offers a third choice once rushReady() (every BOSS_FLAGS flag set): RUSH_ORDER runs toad, golem, bogtoad, butler, marshal, kraken, ovenlord, boss back to back in the trophy room on G.gauntlet={rush:true,i,t}; rushKill() advances it without touching world flags and cools Puff by 0.25 between courses; finishRush() keeps G.bestRush (localStorage 'marshmallow-quest-best-rush', also saved on the slot for the card); HUD clock top left; badge 'Eight Course Meal'; quest entry; pause STATS row; Frost Marshal's snow slimes spawn in the arena during any gauntlet (Dec 23)
- [x] Fudge Swamp: optional region south of the Caramel Coast; new floor tile m (mud: speed x0.55 via inMud(), 0.18 heat per frame as 'warm mud', skipped by the Fudge Crust, hops and rides), pools of s, Bog Lights (willo: harmless flyers that back away inside 44 px, creep in from 130 px, and flare for 36 frames when Puff stands in mud within 60 px, with a 0.1 burst inside 40 px; rolling is safe), the Bog Toad mini-boss (a recoloured Magma Toad: mud shots snare 60 frames, hops, a six-blob ring on every landing at half hp), Old Fudge, Fudge Crust topping, Bog Standard badge, quest, arrival, pause map box under the grotto (Dec 22)
- [x] Gingerbread Manor: optional mini-dungeon through a facade in the forest's north wall; new solid tile G (gingerbread wall), plate objects so one map can hold several plates (tryPush reads objAt(...,'plate').id+'Door', older maps keep their per-map ids), bookcase blocks (block look:'book'), a pantry with frost jars, the Gumdrop Butler mini-boss (keeps distance, circles, serves three gum shots that snare, dashes after a tray at half hp), the Butler's Bow Tie hat drawn at the collar, Served Cold badge, quest entry, arrival card, manor banner on re-entry (Dec 19)
- [x] Coal Hollow: second fork lever by the locker, a lava shaft line, the Coal Golem mini-boss (armored, vulnerable only while dazed after slamming a wall; coals at half hp, NG+ burning trail), Coal Crust topping, Coal Breaker badge (21), quest entry (Dec 17)
- [x] Sugar Mines: optional cart-rail dungeon under the Frosted Peaks; entry hall, a cart over the magma river, a junction with a fork lever that sends the next cart to the north landing or the foreman's locker; Miner's Helmet hat (head lamp, longer meter), Rail Rider badge (20), quest entry, arrival card (Dec 15)

### B. Systems
- [x] Toast as health, soggy, steam, squeeze, vault, bat ride, followers, spear moves, frost jars, currency and shops, day/night, NG+, gauntlet
- [x] Toppings: three equipment slots (crust, glaze, sprinkle) with stat charms bought, found and crafted at the Baker (Nov 20)
- [x] Quest log on the pause screen with main and side quests, markers on the map (Nov 21)
- [x] Badges wall in Puff's home: 16 badges, banner on earn, paged list, kept in NG+ (Nov 24)
- [x] Save slots (3) with a details page; slot 1 keeps the original key (Nov 30)
- [x] Copy a slot (Dec 2)
- [x] Name slots (Dec 3)
- [x] Easy mode (Nov 22)
- [x] Assist mode: NO DAMAGE, ENDLESS ROLLS, SLOW MONSTERS, FAST COOLING under OPTIONS > ASSIST MODE, saved with the options, ASSIST tag on the HUD, badges and saves untouched (Dec 16)
- [x] New Game+ curve: extra placements in every region (nudged onto free tiles) and every third monster an elite with +1 hp, +12% speed and a violet tint (Dec 11)
- [x] NG+ bosses: +2 hp and one extra move each (toad rehop, Pyre spiral, Marshal nova, Kraken undertow, Oven Lord blast); elites drop a sprinkle (Dec 12)
- [x] Marzipan Market: a fifth donut house (style 4) on the village row with Marzipan Mae; shopMenu grew openLate (no night closing), when: time-of-day specials via marketPhase() (morning <0.2, noon <0.4, evening, night when nightAmount>0.5), badges: a badge-gated shelf whose locked lines name the count and cost nothing, hat: items that set hat flags, and the Mystery Bag (12 sprinkles / two jars / one jar on Math.random); Sugar Daisy and Marzipan Top Hat hats; Marzipan Glaze topping doubles picked-up sprinkles (Dec 21)

### C. Presentation
- [x] Auto-tiled terrain, outlined sprites, fire glow, room camera, reactive music, spatial sfx
- [x] Character portraits in dialog, expressions (Nov 23)
- [x] Boss entrances (camera pan, name card) via bossIntro() (Nov 23); general cutscene step list via playScript() (Dec 2)
- [x] Ambient sound beds per area (Nov 23)
- [x] Weather: storm days roll at midnight, noon and sleep; rain with puddles, tint, sulking fire monsters in the lowlands; blizzard with faster cold on the Peaks (Nov 28)
- [x] Lightning with thunder, dimmed under FLASH; puddles linger 15 s and dry (Nov 29)
- [x] Storm in the sky: rain plus gusts that never fully lull (Nov 30)
- [x] Eight-direction Puff (three-quarter faces on diagonals) and death animations per enemy family: douse, shatter, feathers, deflate, flip, boss (Nov 29)
- [x] Attack telegraph: a pulsing ring under any enemy in its windup state (Dec 1)
- [x] Six-frame walk cycle with feet and bob table (Dec 8)
- [x] Roll ghosts: two fading copies trail the dodge (Dec 12)
- [x] Title attract mode: five scripted vignettes after 12 s idle, any input ends it, saves and dialog are muted, option to disable (Dec 4)
- [x] Sixth demo vignette on the Coast at low tide (Dec 5)
- [x] Caption per demo vignette (Dec 6)
- [x] Badge rewards: ribbon hat at 9, sprinkle crown at 18, golden statue at home at 18; hats saved (SAVE_VER 6) and kept in NG+ (Dec 8)
- [x] Three side errands with hat rewards (Elder's spectacles, Baker's pantry raid, Granny's yarn) via a SIDE table in talk(); hat on the ending parade (Dec 10)
- [x] Hats on Puff's portrait; Nibs' Beanie with the sprinkle reward (Dec 11)
- [x] Cloud tile variants with extra puffs (Dec 6)
- [x] Followers snap back to Puff if they drift over open sky (Dec 7)
- [x] Hold-B skip progress bar under the hint (Dec 6)
- [x] Photo mode from the pause System tab: frozen world, free camera pan (tap cycles, hold pans), four frames, four captions, HUD toggle, PNG at 3x through the downloads capability with an anchor fallback, SAVED / COULD NOT SAVE tags, remembered choices, Say Cheese badge (Dec 20)

### D. Structure and polish backlog (smaller items)
- [x] Key rebinding: KEY BINDINGS page under Options, custom codes override defaults, reset (Dec 7)
- [x] Sprinkle economy: monster coin chance 55/75% -> 60/80%, bush 40% -> 50% (Nov 24); watch for prices feeling cheap
- [x] Rounded outer corners for cliffs, water, woods and clouds via roundCorners() in drawMap (Dec 13)
- [x] 16:9 screen option: SCREEN cycles CLASSIC 256, WIDE 384, 16:9 400 (Dec 16)
- [x] Eighth demo vignette: the Sugar Mines cart ride out and back (Dec 16)
- [x] Assist mode from the pause menu: System tab row opens an ask() list that re-opens after each toggle (Dec 17)
- [x] Melt report lists the assists that are on (Dec 17)
- [ ] Carts park at their home on every load, so a cart left in the Coal Hollow is gone on re-entry. Looked at Dec 19 and left alone: a melt already sends Puff to the entrance and the carts home, which is consistent, and a saved cart spot would strand a player who saved on the far side and continued from home (the mines have no foot route back across the river). If it is ever done, restore saved spots only when Puff re-enters on the side the cart is on.
- [x] The Coal Golem sprite reads dark on the hollow floor: GPAL lightens the slate, brightens the cracks, and the golem carries a crack glow light except while dazed (Dec 19)
- [x] Slot card boss total was hard-coded at 5; BOSS_FLAGS now drives both the count and the total (Dec 19)
- [x] Manor ambience: a slow clock tick and the odd creak (Dec 19)
- [x] The System tab note ('Progress saves at every door.') sat at a fixed y and collided with the list once it grew past six rows; it now follows the list (Dec 20)
- [x] Photo mode: V (ITEM) hides Puff for scenery shots (Dec 21)
- [x] Pause STATS shows pictures taken (Dec 21)
- [x] Photo mode on touch: the hint reads 'TAP: PICK  HOLD: PAN  A: SAVE' when the body has the touch class (Dec 22)
- [ ] Economy watch: Marzipan Glaze doubles coin pick-ups (not drops), gated at ten badges and 16 sprinkles; if late-game sprinkles feel cheap, make it +1 on every other coin
- [x] Bog lights carry a sprinkle: a bog light doused by the spear while flaring always drops a coin (e.sureCoin), a calm one keeps the usual odds (Dec 23)
- [x] Boss Rush splits: rushKill records g.splits and the clear message lists a time per course; finishRush sets rushDone and the Elder has a line for it (Dec 24)
- [ ] Boss Rush follow-ups: a Hard rush variant with NG+ patterns for a second badge; a best-splits table on the pedestal
- [x] Walkers are slowed by toffee tiles too (onTaffyEnt, not flyers or Sir Chewy) (Dec 25)
- [x] Festive lights on the donut houses from Dec 20 to Jan 2, or whenever G.opts.festive is set (Dec 25)
- [ ] Tower follow-ups: a knight that chases Puff up a shaft arrives as if nothing happened, a climbing frame for Puff would sell the shafts; the tower's top floor has no window view, a parallax strip of sky behind the walls would
- [ ] Pause STATS is at twelve rows and now packs to 12 px spacing; a thirteenth row needs a second column or a page
- [x] Mae greets by the hour on later visits: NPCs take byHour:{morning,noon,evening,night} lines, prepended in talk() when there is no progress line (Dec 22)
- [ ] Swamp follow-ups: a boardwalk tile (planks over mud) for a late shortcut once the Bog Toad is down; bog lights could carry a sprinkle when doused in a flare; NG+ Bog Toad could leave a mud patch where he lands

### E. Tech
- [x] Headless Playwright suites in tests/marshmallow, npm run test:mq (Nov 19)
- [x] Split into marshmallow-quest/src (head, 12 modules, tail) with tools/build_mq.mjs; test runner builds first; check mode for CI (Dec 5)
- [x] One map file per region: src/04-maps-NN-name.js, core helpers in 04-maps-00-core.js (Dec 7)
- [x] Enemy sprites moved to src/07-enemies-00-sprites.js; the sprite tool reads both art files (Dec 13)
- [x] Sprite sheet tool: tools/sprites_mq.mjs exports every spr([ literal to art/sprites/NAME.txt, imports edited grids back, lists, and renders art/sheet.png (Dec 6)
- [x] SNOWSLIME rows inlined so its sheet exports (Dec 7)
- [x] Sheets for the tile painter: sprites_mq.mjs tiles renders every case of tile() plain, animated and fully masked into art/tiles.png (Dec 20)
- [x] Save migration versioning: SAVE_VER and migrateSave() fill new fields on old saves (Nov 24)

## Open bugs
- none known
- Fixed Dec 18: e2e16's gust check could fail under the full run: it pinned G.t to one value every loop, and step() increments it first, so the parity the spawner needs was down to luck; the check now alternates parity and pins the weather.
- Fixed Dec 13: walkers that spawned inside trees, rock, lava or water (six on the overworld alone) now step to the nearest open tile at load (spawnTile in loadMap). Chasers that pressed into trees or only crept along a wall now path around it: chase() runs A* over free tiles (findPath/pathWaypoint, refreshed every 30 frames) once the straight move gains less than 0.6 of its speed; a chaser on a detour keeps a 1.8x leash (leash()).
- Fixed Dec 13: the one-tile path stub south of the east road (30,29) led into the woods and stopped. It is now a squeeze gap (q at 30,31) into a nook with the jar that was already buried at 30,34, with a sign beside the stub.
- The runner now writes every suite's output to tests/marshmallow/.logs/ (gitignored), so a flaky suite can be named. Likely past cause: the title demo starting under automation; it is now off unless a test opts in (Dec 10)
- e2e19 flake found: a random lightning strike during its fade check; the test now pins Math.random for that window (Dec 8)
- Fixed Dec 2: the Magma Toad sign sat in the fight lane and A read it mid-fight. Signs now step aside while a boss fight is on or an enemy is within 72 px, and the sign moved to the corridor mouth.

## Notes for the next passes
- New region recipe: a 04-maps-NN file (newMap, rect, scatter, bushes, enemies, hard, ngplus, spawn, MAPS.name), a warp pair with the overworld, ARRIVALS entry, questList entry, pause map box in areas/vis (names up to 10 characters fit the 68 px boxes), rainHere if it should rain, an ambient branch in audio.ambient(), and e2e30's file count and map list.
- New enemy recipe: mkEnemy case, AI case in updateEnemies, CAUSE_NAMES, deathStyle family, sprite const (export sheets), draw case. e.harmless skips the contact-damage line, which is how a hidden vine stays safe to walk over. P.snared halves speed and decays with the other counters.
- Mini-boss recipe (used for the Coal Golem): mkEnemy case with mini:true and a kind flag (golem:true); loadMap skips the kind; a trigger object with a *Met flag in fireTrigger (cutscene first time, banner after) and a trig_ reset in loadMap while the boss lives; a death branch in damageEnemy before the toad fallback; CAUSE_NAMES, a badge, a quest entry, a sprite const in 07-enemies-00-sprites.js (run sprites:mq export so e2e29 passes) and a draw case. objAt ignores triggers, so a trigger rect may overlap a chest or sign.
- Enemy 'blocked' checks compare progress to speed (0.6x), never moveEnt's return: moveEnt reports true when only one axis moved, so a charger sliding along a wall never reads as stopped.
- Triggers fire from the walking update, one frame after a hop or ride ends; a test that rides into a trigger steps once more before asserting.
- Assists: ASSISTS lists {id,label,text}; assist(id) reads G.opts.assist, assistOn() any, setAssist(id,on). nodmg zeroes amt inside hurtPlayer/chill (so knockback and P.hurt still fire) and skips the aura heat, the cold creep and the fall toast; rolls zeroes P.rollCd in startRoll; slow scales e.speed from e.baseSpeed every frame in updateEnemies (so a toggle applies at once); cool multiplies the idle cooling rate by 3 and halves the cold creep. Sub-pages under OPTIONS: 'screen', 'keys' and 'assist' all return to 'opts' from BACK, and the box title switches on the page.
- Screen: G.opts.wide is false, true or 'cinema'; wideW(v) maps it to 256/384/400 and setWide(v) applies it. fit() snaps to whole device pixels, so even 16:9 leaves a thin band on most monitors.
- Demo vignettes that board a cart must clear enemies off the landing platform in setup(), or a knockback leaves Puff off the rail line when the drive taps A again.
- Rails: rail(m, pts) stamps straight segments into m.rail (a Set of 'i,j'); railNext(i,j,di,dj) picks the next direction (a lever's on-direction when G.flags['lever_'+id] is set, else straight, else the lever's off-direction, else the first open branch, never backward). Carts ride with boardCart()/updateRide()/endRide(): the cart rolls away from Puff, o.px/o.py hold its pixel spot while moving (null when parked), heat is zero while riding, and loadMap parks every cart back on ox/oy and clears P.ride. Lever flags persist across loads. reach.cjs flags rail-only platforms as UNREACHABLE by design; the e2e41 rides prove them.
- Night chests: chest.night hides the chest (chestHidden) until the beacon is lit and nightAmount() > 0.5; refreshSolids skips hidden chests and interact ignores them, drawChest shows a sparkle for a hidden one at night.
- Lighthouse: objects 'lighthouse' (solid 2x2, drawn 64 px tall over the sea) and 'beacon' (solid, lit by G.flags.beaconLit via lightBeacon(), a playScript with a card and a say step). NPCs take `unless:` (hidden while a flag is set) beside `req:`; the keeper is two NPCs on one tile. drawBeam() returns whether it drew (night only) so tests can check it. Plate doors are named per map in tryPush (lighthouseDoor).
- Editing tests while the baseline runs muddles it as surely as editing src: the badge-count suites failed against the old build. Run the baseline to the end before touching either, or discard it and trust the post-change run.
- Granny and the shopkeepers open their own ask() after a talk, so a suite checking that no postcard ask appeared must look at the choice's title, not at G.choice alone.
- A message blocks the play tick ahead of the hitstop countdown, so a kill that opens a say() leaves its four hitstop frames pending after the message closes; a suite that checks a trigger or an enemy right after must zero G.hitstop or those frames swallow the steps and the check passes or fails for the wrong reason.
- A killing or damaging hit leaves G.hitstop pending for a few frames, so any check right after it needs a run(8) warm-up; knockback P.kb also persists across a loadMap and must be zeroed in a suite's go() helper. chill(amt,from) names the cause from from.kind with 'snow slime' as its fallback, so a new cold source passes null to be named 'icicle'. The grotto already has 'vent' objects, hence 'flue' for the NG+ grates.
- A fade with a callback runs the callback on its first step (G.fade starts at 1), so a suite only needs to step the fade out afterwards. badgeCount() counts real badge ids, so suites must award BADGES.slice(0,n) ids, not made-up keys. questList() drops locked entries, so 'locked' is tested as absence. Interior toast cooling (0.004 a frame) swamps any slow drain; measure slow effects outdoors with P.lastHurt cleared.
- A pending G.choice (an open shop menu) stops the play tick, so a suite that opens a menu to read its rows must clear G.choice before stepping time. Map modules build before mechanics, so a table a map needs (SNACKS) lives in 04-maps-00-core, not 08-mechanics.
- Suites that finish a boss must step past G.hitstop (5 frames for the Pyre Lord, 4 for minis) before reading the result, checkBadges() awards one badge per call so loop it when several become true at once, and a melt leaves G.fade pending, which freezes the world until it is stepped out or cleared.
- Weather effects should express per region, not per kind: fog and hail read as clear anywhere they have no expression, so a roll is never wasted and nothing has to know about every map. The darkness buffer (buf/bctx) doubles as a fog layer for free. In suites, chill() bails while P.hurt is set, so reset P.hurt before measuring anything that follows a sting; a stubbed Math.random=0.5 drops every hailstone in one column, so restore the real one before a screenshot.
- A boss that rides the player's rail code: railNext(i,j,di,dj) already honours levers, so the train only needs a tile cursor and a fraction, and the levers steer it for free. Tests must hold keys.* to walk through a door (pressed.* is only the edge), skip the arrival title card (G.cut) before stepping into a trigger, and skip the boss intro cut afterwards; and anything that scatters with Math.random spawns nothing under the suite's Math.random=0.5, so use fixed offsets.
- Scrapbook storage: a 96x72 PNG data URL of a game frame is 3 to 8 KB, so 24 prints per slot stay well under 1 MB across three slots. Prints need an id (a counter) because two photos taken in the same frame share a timestamp and often the same bytes.
- Yard follow-ups: a cart the player can ride on the yard loop while the train is dead (a safe way to the island's far coins); a second train on the inner loop in NG+; the buffers could be rebuilt by a mini quest for Stoker Stan.
- Weather follow-ups: fog could hide the tide line on the coast and make the lighthouse beam matter in the day; hail should bounce off the Toffee Tower's roof with a sound when you are inside; a storm-chaser badge for seeing all four kinds.
- Record board follow-ups: a ghost of your best run (Puff's path replayed faintly) during a rematch; a Hard-only 'no-hit' star on a plaque; rematch splits on the slot card.
- Pantry follow-ups: a seventh snack that only appears on hail days; a Pim quest to bring three jars from three regions; snack effects on the follower.
- Dream follow-ups: a second dream (the coast and the swamp) at twenty-six badges; dream-only enemy recolours; the Dream Lord could borrow one move from each boss Puff has beaten.
- NG+ follow-ups: hazards for the wreck and the manor (the two regions without one); a Hard rush variant with hazards on; an NG+ line from each buddy about what changed; flues could be doused by the spear for a short rest.
- Loft follow-ups: the Gull Regent is not in the Boss Rush or on the record board (BOSS_FLAGS and RUSH_ORDER stay at nine; adding it touches five suites and the 'Nine in a row' copy); a gull egg the regent drops that hatches a crumb; wind that strengthens while it circles.
- Postcard follow-ups: a second round of wishes once all eight are sent (night prints, prints with a buddy in them); the Elder's postcard could hang in the trophy room; a postcard rack in the scrapbook listing who still wants what.
- Next major candidates: a fishing minigame at the coast and the swamp; a village festival day with stalls and a race; a Hard Boss Rush with the Gull Regent as a tenth stage.
- Recolours: recolor(img,fn) in the sprites file makes a new canvas from an existing sprite with a per-pixel colour function; BOGTOAD and WILLO are built that way from TOAD and WISP, so they have no sheets of their own and e2e29 does not expect any. A test can prove a recolour by counting pixels of the old colour.
- Climb shafts: a vertical corridor of h tiles between two camera rooms is enough for a top-down climb; the feel comes from the speed cut and the input lock, not from new movement code. Rooms must tile the map exactly or the camera jumps at the seam; the tower's rooms are 12 rows each so the shaft belongs to the floor below it.
- Tower object: a map object drawn by its own function (drawTower) over solid tiles, with the warp on a single p tile at its north face; nothing else needs to know the object type (refreshSolids ignores it, the tiles under it are already solid).
- Floor effects: inMud() is the pattern for a tile that changes how Puff moves and heats without being solid: a predicate in 06-player read by the speed line and by the heat block in updateEnemies, with the topping as the escape hatch.
- Shops: shop items take id, name, price and any of once, needs (flag), top (topping id), hat (hat id), badges (count), when (marketPhase list), craft (label only); the NPC takes openLate to skip the night closing. Tests drive a shop with shopMenu(npc) and answer with the G.choice callback.
- Photo mode: G.photo holds {frame,cap,hud,cx,cy,hint,saved,flash,clean}; step() hands input to updatePhoto() before cutscenes and messages, render() stops after drawPhotoOverlay(). A tap on a direction (pressedT within 140 ms) cycles; a hold pans. savePhoto() calls renderPhotoClean() (overlay off) then photoCanvas() composes the frame around the live canvas and scales 3x; the save goes through capDownloads.save when the page has the downloads capability, else an anchor download. Tests stub capDownloads and HTMLAnchorElement.prototype.click.
- Plate objects: a map with more than one plate gives each 'o' tile a {type:'plate',id} object; the door it opens is a pdoor with the same id (flag id+'Door'). A plate object is not solid and has no draw case (the tile draws itself); objAt without a type will return it, which is harmless.
- Hats can sit anywhere on Puff: drawHat is called after the body, so a collar piece (the bow tie at y+9..y+13) works the same as a head piece.
- Full screen: requestFullscreen needs a real click or key (gamepad input does not count) and an embedding iframe must allow it, so fill mode is the guaranteed part; fullOn() is the state, G.opts.full the saved wish, G.fsAsked stops repeat prompts. The pause System row and the Screen page both call toggleFullscreen().
- Screen: W is a live binding (let). setWide() resizes the canvas and buffers; uiShift(fn) draws a 256-wide screen centred on a wider canvas (temporarily sets W=256, translates, and shifts the tap zones it registered). Backgrounds and HUD bars use the real W; menus, pause tabs and the HUD body draw through uiShift.
- Corners: ROUND lists the tile kinds; roundCorners() clips the diagonal (or edge) neighbour's tile into a five-pixel notch at each open outer corner and traces the edge colour. Tiles stay cached; the bite is painted per frame in drawMap.
- NG+ boss moves are gated on G.ngplus inside each boss case; tests toggle G.ngplus around mkEnemy/step to compare normal and NG+ behaviour.
- NG+: loadMap maps the enemy list and marks every third entry elite; mkEnemy applies the elite bonus only to regular kinds. Extras in m.ngplus are nudged with nearestFree(), so placements need only be close to open floor.
- Errands: SIDE[id] = {npc, hat, needs(), start, hint, found, done, thanks, ready()?, onStart()?}; states in G.q[id]: 1 started, 2 item in hand, 3 rewarded; qitem objects (type 'qitem', q: id) are only picked up at state 1. Reward text fires once from G.q[id+'Reward'].
- Pause: PAUSE_TABS drives the tab strip; each tab draws between y 22 and the footer; gearRows()/systemRows() return {label, act} lists that both the keyboard cursor and tap zones use.
- Hats: G.hat with HATS thresholds on badgeCount(); drawHat() after drawMallow for the player only; cycleHat() from the badge page with B.
- Keys: keyAction(code) consults G.opts.keys before KEYMAP; G.rebind holds the action waiting for a key. Map files: a region's whole builder block lives in its own file; order is by the NN in the file name.
- Sprites: art/sprites/*.txt are generated from 02-art.js and must be re-exported after editing rows in code (the suite checks they match). To change art, edit the sheet and run sprites:mq import.
- EDIT src/, NOT index.html. The daily pass patches the module that owns a feature, runs npm run build:mq (or test:mq, which builds), and commits both src and index.html. Patch anchors still work the same way inside the modules.
- Sliding state must reset on map change (fixed Nov 20); any new movement state needs the same reset in loadMap.
- Peaks enemies use `cold` instead of `heat`; `chill()` is the cold counterpart of `hurtPlayer()`.
- Tide objects sit on shallow tiles and become solid at high tide; refreshSolids runs on every tide change and Puff is hopped out if caught.
- Bosses that must respawn on re-entry use a trigger with a `*Met` flag (taunt once) and are skipped in loadMap.
- Counters live in G.stats via bump(k); badge conditions read them through stat(k). checkBadges() awards one badge per call so banners never pile up.
- New save fields: add a default in migrateSave() and bump SAVE_VER.
- Attract: G.demoOn flips say/ask/saveGame/checkBadges/tip into no-ops; demoStep() drives keys from VIGNETTES[i].drive(t) and ends on real input (G.lastInput, set by the three input handlers). endDemo() resets the world and returns to the title.
- G.zoom scales the scene around the viewport centre in drawScene; script steps of type zoom tween it and endScript resets it.
- Arrivals fire only from the warp handler on a first visit (tests that call loadMap directly never see one); a test that walks through a warp on a first visit should endScript() or press Enter.
- Cutscenes: playScript(steps, after) runs steps in order (say, actor, walk, pan, wait, card, sfx, shake, fn); walk steps with bg:true start a tween and continue. While a say step is open the normal dialog handler runs, so A advances; START ends the script. Actors are drawn by drawActors() between entities and ambience.
- Throne ring: throneRing(on) swaps the outer tiles of the throne room (stored with their originals in MAPS.castle.ring); loadMap restores it, the kill restores it, the gauntlet never uses it. Solids refresh when G.flags.bossFight flips.
- Meteors live in G.meteors ({x,y,t}); updateMeteors() lands them into patches, drawMeteors() draws the mark and the falling fireball.
- Title menu pages live in G.menuPage ('main'|'slots'|'opts'); menuItems() returns the current page; tests look items up with a page-aware helper.
- Saves: saveKey() resolves the current slot from G.opts.slot; tests that read SAVE_KEY directly still work because slot 1 maps to it. Menu items that appear and vanish shift G.menu, so re-find the item after a change.
- Facing: P.dir stays four-way for gameplay; P.dir8 and P.dir8For hold the diagonal for drawing, and faceDir() ignores it when P.dir changed or an attack is out. drawMallow takes dirs 0..7.
- Death animations route through deathStyle(e); a new enemy kind needs a family there or it falls back to douse.
- Weather lives in G.weather ('clear'|'storm'|'fog'|'hail') with the next roll in G.nextWeather, both saved. rainHere()/blizzardHere() gate every effect by map; puddles are seeded per map from a fixed seed and only exist while it rains.
- Boss Rush: the mini death chain in damageEnemy checks G.gauntlet.rush first, so a boss killed in a rush never runs its world branch (flags, chest lines, music, saveGame). The kraken fights on dry floor: it still submerges and its tentacles still use tileFree, so it works anywhere with open tiles. Any boss whose AI hard-codes map tiles (the marshal's slime spawns) needs a G.gauntlet branch; the Oven Lord's floor lines and the toad's patches already read the live map.
- Gauntlet stages: 1 toad, 2 Pyre Lord, 4 Oven Lord, 3 = cleared. The boss death branches check G.gauntlet first.
- Bosses with a mini flag use the mini damage path; add a bossN flag, a death branch in damageEnemy, a trigger with a *Met flag, a loadMap skip, and a health bar line.
- Sky: tiles in FALL (just 'A') drop Puff via P.falling and return him to P.safe, which only updates outside wind rects. Wind lives in m.wind rects; windStrength() is a sine gust with a per-rect phase. Warps gate on items with needsItem.
- In Puff's home, tile (8,1) faces the bed when looking down; tests must face up (dir 1) to hit the wall.

## Log
- Jan 2: postcards for eight villagers with the Wish You Were Here badge, manor naming fix (e2e60)
- Jan 1: the Meringue Loft with the Gull Regent and the Regent's Crown, NG+ hazards for wreck, manor and loft (e2e59)
- Dec 31 (user report): stick menu hysteresis and save visibility (e2e58)
- Dec 31: New Game+ hazards in fifteen regions with markers and the Twice Baked badge, NG+ first-visit crash fixed, Dream Lord halo (e2e57)
- Dec 30: the Dream Oven bonus dungeon with the Dream Lord and Dream Glaze, snack saved on the slot (e2e56)
- Dec 29: Pim's Pantry with six timed snacks on a three-day shelf and a topping trade-in, day counter, plaque colours, roof hail (e2e55)
- Dec 28: record board with per-boss rematches and best times, Second Helpings and Four Seasons badges, rush quest wording (e2e54)
- Dec 27: weather pass: fog (calm monsters, overlay), hail (stones that sting), deeper swamp mud in rain, forecast with nextWeather, village weather stone, STATS rows (e2e53)
- Dec 26: Licorice Rail Yard with the Licorice Express, three spur switches and buffers, Conductor's Cap (e2e52); NG+ bog toad landings leave mud puddles; Scrapbook row shows its count; the mines and yard sit under the Peaks on the pause map
- Dec 25: Scrapbook of saved photos by place in the System tab (e2e51); walkers slowed by toffee; festive lights on the village houses
- Dec 24: Toffee Tower dungeon with drip shafts, toffee floors, drips and Sir Chewy (e2e50); rush splits and the Elder's rush line; tower folded into the rush, slot card and pause map
- Dec 23: Boss Rush at the trophy room pedestal with best time, badge, quest, HUD clock and slot card (e2e49); bog lights drop a sprinkle when doused mid-flare; marshal slimes land in the arena; pause STATS spacing
- Dec 22: Fudge Swamp region with mud, pools, bog lights and the Bog Toad, Fudge Crust (e2e48); Mae greets by the hour; touch photo hint; map and badge counts updated
- Dec 21: Marzipan Market with Mae, time-of-day specials, badge shelf, two hats and the Marzipan Glaze (e2e47); photo mode hides Puff on V; STATS counts pictures
- Dec 20: photo mode with frames, captions, pan and PNG save (e2e46); tile painter sheet (sprites_mq tiles); System tab note follows the list
- Dec 19: Gingerbread Manor mini-dungeon with bookcase plates, the pantry and the Gumdrop Butler, bow tie hat (e2e45); golem palette and glow; slot card boss total; manor ambience; cart-spot save looked at and declined (strand risk)
- Dec 18: Candy Cane Forest region with beetles and vines, candy cane tile, Cane Sprinkles (e2e44); e2e16 gust check made deterministic; map and badge counts updated
- Dec 17: Coal Hollow with the Coal Golem mini-boss, second fork and lava shaft, Coal Crust topping (e2e43); assist toggles from the pause menu; melt report assist line; objAt ignores triggers; the hard-mode overworld slime moved off the rock
- Dec 16: assist mode with four toggles (e2e42); 16:9 screen option; Sugar Mines demo vignette; sub-page titles
- Dec 15: Sugar Mines optional dungeon with minecart rails and a fork lever (e2e41); coast night pearl chest; jellies flee the lit lighthouse; the cart draws over Puff's feet while riding; a Peaks slime that spawned on the new mine rock moved to open snow
- Dec 14: Sugar Lighthouse optional dungeon (e2e40); coast NG+ ember moved off the water; vignette seven; pause map lamp mark
- Dec 13 (feedback): full screen is on by default as a 'fill' mode (body.fill: no strip, no frame, canvas fills the window) upgraded to true full screen on the first click or key; a gamepad stick drives menus with repeat (stickDir) (e2e39)
- Dec 13 (feedback): sprint on Shift / held roll / stick click, enemy path finding around scenery, spawn nudging off solid tiles, the overworld path stub became a squeeze nook (e2e38); e2e16 gust check pins Math.random
- Dec 13 (feedback): widescreen 384 option, full screen option and F key, install-as-app with a data-URL manifest and prompt capture, save game file download (all under OPTIONS > SCREEN & DISPLAY, with the touch settings, so no title page overflows)
- Dec 13: rounded terrain corners, enemy sprites beside the enemy code
- Dec 12: NG+ boss moves and hp, elite sprinkle drops, roll ghosts
- Dec 11: New Game+ elites and per-region extras, portrait hats, Nibs' beanie
- Dec 10 (covers the Dec 9 firing too): side errands with hat rewards, hat on the parade, runner logs, demo off under automation
- Dec 9 (feedback): pause menu rebuilt as five tabs (Map, Quests, Gear, Stats, System) with one footer line; toppings and hats move into Gear, help and quit into System, B resumes
- Dec 8: badge rewards (ribbon, crown, statue), six-frame walk, lightning flake pinned
- Dec 7: map modules per region, key rebinding, follower sky fix, snow slime sheet
- Dec 6: sprite sheet tool (export, import, list, contact sheet), demo captions, cloud variants, skip progress bar
- Dec 5 (feedback): toast now recovers on its own at three rates (fire in view / clear / indoors) with a 2 s pause after a hit; it used to stop entirely with any fire on screen
- Dec 5: source split into modules with a concat build, coast demo vignette, Keep arrival pans
- Dec 4: title attract mode with five vignettes and an option, arrival zoom
- Dec 3 (fix): title menu split into main, Save Slots and Options pages after feedback that it was busy
- Dec 3: arrival scenes for every region, King's mid-fight lines, named slots
- Dec 2 (fix): A no longer reads signs during combat; toad sign moved out of the arena
- Dec 2: scripted cutscene system and the victory scene, cutscene skip hint, copy slot
- Dec 1: throne room finale (sealed door, burning ring, reinforcements, falling cinders), attack telegraph rings
- Nov 30: three save slots with a details page, slot on the pause line, storm in the sky
- Nov 29: eight-direction Puff, per-family death animations, lightning and thunder, lingering puddles
- Nov 28: weather (rain, puddles, blizzard), Oven Lord gauntlet wave, Elder and Granny lines, Storm label
- Nov 27: Oven Lord boss and the Great Oven arena, Oven Mitt, Baker's Dozen badge, boss flame markers on the pause map, Baker line
- Nov 26: Sky Bakery region with wind, falling, two enemies, Cloud Glaze, oven door placeholder; Head in the Clouds badge; plank footsteps (the Nov 25 firing arrived late and was folded into this pass)
- Nov 24: badge wall with 16 badges, kill/coin/sleep counters, save versioning + migration, sprinkle drop nudge, skip hint off the dialog border
- Nov 23: dialog portraits with moods; boss entrance cutscenes for all four bosses; ambient beds; FLASH option and reduced-motion handling; credits skip, remembered intro
- Nov 22: Caramel Coast + Sugarplum wreck + Kraken, tide system, compass, Seal 6; Easy mode; villager progress lines; vent timing
- Nov 21: quest log with map markers; light budget (16 lights, merged, small ones skip darkness holes); cooled keep after the boss; cornered-block auto reset
- Nov 20 (pass 2): Toppings system with seven toppings, shops and crafting; first-contact tips; charge ring; auto-pause and haptics
- Nov 20: Frosted Peaks + Sugar Glacier + Frost Marshal, cold meter, ice sliding, Mitten Charm, Seal 5; roadmap created; daily pass now builds
- Nov 19: tests in repo, interaction prompt, enemy facing, erase save, pixel snap, spaced touch buttons
