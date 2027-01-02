# Marshmallow Quest

A 16-bit top-down rescue adventure in the spirit of *A Link to the Past*.
You are Puff, a marshmallow. Fire monsters carried your five buddies off to
Ember Keep. Get too close to fire and you toast; toast all the way and you melt.

Single self-contained HTML file, no build step. Open `index.html` over HTTP or
play the published page.

## Controls

| Action                 | Keyboard              | Touch / Gamepad       |
|------------------------|-----------------------|-----------------------|
| Move                   | Arrows or WASD        | Joystick / left stick |
| Sword, talk, confirm   | Z, J or Space         | A                     |
| Spear thrust           | X or K (tap)          | B                     |
| Spear throw            | X twice quickly       | B twice               |
| Frost sweep            | hold X, release       | hold B                |
| Vault a gap            | X while rolling       | B while rolling       |
| Roll                   | C or L                | ROLL / X              |
| Sprint (1.5x speed)    | hold Shift            | hold ROLL / X, L3, R3 |
| Item (frost jar, Mallo)| V or I                | ITEM / Y              |
| Ride a minecart        | face it, Z/J/Space    | A                     |
| Pause menu             | Enter                 | START                 |
| Pause: switch tab      | Left/Right            | flick stick, tap tab  |
| Menus                  | Arrows                | stick or d-pad; hold to repeat |
| Pause: resume          | X or Enter            | B or START            |
| Skip a speech          | hold X                | hold B                |
| Mute                   | M                     |                       |

## Mechanics

- **Toast recovers on its own.** Away from heat it cools slowly even with a
  fire on screen, faster when the screen is clear, and fastest indoors. A
  fresh hit pauses it for two seconds. Jars and water still cool at once.
- **Toast is a resource.** Above half toast you move slower but take less
  damage, and Embers ignore you. Above 80% you leave sticky goo that slows
  monsters. A well-toasted Puff can push through flame curtains. Campfires
  toast you on purpose.
- **Water and cold.** Shallow water resets toast and makes you soggy: fire
  can't toast you, but the sword swings slowly. Douse a flame while soggy and
  the steam cloud confuses monsters. Frost Jars freeze lava into walkable crust
  and snuff any flame, including blue ones the spear can't touch.
- **Sprint.** Hold Shift (or keep the roll button held, or click a stick) to
  run at one and a half times walking speed. Sprinting is free; it just
  cannot be combined with a spear charge or a frozen Puff.
- **Squish and stick.** Walk into a narrow gap to squeeze through it. Roll into
  a one-tile cliff to vault it. Roll into a fire bat to hitch a ride.
- **Buddies help.** Ask a rescued buddy in the village to come along. Fluff
  halves lava heat, Mallo stands on plates, Squish improves rolls, Dot saves you
  from melting once per area, Bibi draws monsters away. Boost off a buddy to
  reach the trophy-room shelf.
- **Economy.** Monsters and bushes drop sprinkles. The Baker sells a lamp and
  toppings, Granny sells Frost Jars and Mint Glaze, the Elder sharpens your
  sword. Rarer toppings are crafted at the Baker once you have beaten the boss
  they are named for.
- **Quest log.** The pause screen has two tabs: the world map with goal and
  side-quest markers, and a quest log listing the main quest, the Honey Donut
  and golden sprinkle errands, Seals, the grotto, the Peaks, buddies home and
  the gauntlet with their current step.
- **Cooled keep.** After the Pyre Lord falls, Ember Keep goes quiet: torches
  out, lava crusted over, no monsters, and the freed buddies wander the halls.
  Blocks pushed into a dead corner grind back to their start after a moment.
- **Toppings.** Three equipment slots: crust, glaze, sprinkle. Graham Crust
  (take less), Cracker Crust (roll sooner), Honey Glaze (cool faster), Mint
  Glaze (chill slower), Gold Sprinkles (more drops, found in the Peaks), Coal Crust (lava half as
  hot, from the Coal Hollow), Cane Sprinkles (faster sword, from the Candy
  Cane Forest), Fire
  Sprinkles (sword hurts flames more), Star Sprinkles (longer rolls),
  Marzipan Glaze (picked-up sprinkles count double, from the market),
  Fudge Crust (mud neither slows nor warms, from the swamp). Open the
  menu from the pause screen with C.
- **Marzipan Market.** The pale yellow donut on the village row, between
  the Baker and Granny. Marzipan Mae is open at night when the other shops
  are shut, and her shelves turn with the clock: a cheap Frost Jar in the
  morning, a honey glaze at noon, and after dark a Mystery Bag that holds
  one or two frost jars, or more sprinkles than you paid. Her good shelf is
  gated by badges rather than sprinkles: the Sugar Daisy hat at four, the
  Marzipan Top Hat at eight, the Marzipan Glaze at ten. Locked items show
  what they need and cost nothing to ask about.
- **Day and night.** Embers are faster at night, shops close, and the lamp
  lights dark caves and dark nights. Sleep at home to skip to morning.
- **Caramel Coast.** East of the woods: hot sand, palms and the sea. Tide
  pools are shallow at low tide (morning and dusk) and deep at high tide
  (midday and night); they are the only way to the wrecked Sugarplum and to
  Seal 6 on an islet. Crab Knights sidestep and pinch, Caramel Jellies drift
  in the shallows. In the wreck, push a crate across the flooded hold at low
  tide to open the cabin, then face the Kraken: it surfaces to spit blinding
  ink and submerges to slap tentacles up through the deck. Reward: the
  Captain's Compass, an on-screen arrow toward your goal in the overworld.
- **Sugar Lighthouse** (optional). An island south of the seal islet, reached
  by a second causeway at low tide. Its lamp went dark the night the Kraken
  woke, and Keeper Shelby is too old for the stairs. Three floors: push the
  crate onto the plate in the hall to open the stair door, cross the gallery
  planks over open air between gusts of sea wind (a fall drops you back on
  the strip), then light the lamp at the top. Reward: the Keeper's Glaze (a
  longer TOAST meter), the Lamplighter badge, a thankful keeper, and from
  then on the lighthouse sweeps a beam over the bay every night. Jellies
  shy away from the lit lamp, and on lit nights a chest surfaces on the
  island sand with a pearl worth 25 sprinkles.
- **Sugar Mines** (optional). A mine mouth in the rock below the Peaks'
  pine wall. Carts ride rails over the magma rivers: face a cart and press
  A to climb in, it rolls to the end of the line and Puff hops out on the
  far side, scorch-free. The rail forks under the north landing; throw the
  lever there and the next cart turns SOUTH to the foreman's locker. Reward:
  the Miner's Helmet (a hat with a head lamp and a longer meter), the Rail
  Rider badge, and a quest entry. Riding back is always possible. A second
  fork by the locker, thrown from the lever there, sends a northbound cart
  east and down a lava shaft into the **Coal Hollow**, where the Coal Golem
  waits: an armored heap of cinders that sword and spear clank off. Dodge
  its charge so it slams a wall, then strike while it is dazed (late in the
  fight the impact throws coals; in New Game+ the charge leaves a burning
  trail). Reward: the Coal Crust topping (lava and hot trails burn half as
  hot), the Coal Breaker badge and a quest entry. The ride back from the
  hollow always lands at the locker.
- **Licorice Rail Yard** (optional). A door in the west wall of the Sugar
  Mines' entry hall opens on a rail loop with three spurs. The Licorice
  Express runs the loop clockwise with nobody in the cab, and steel does
  nothing to it. Each spur ends in a buffer: throw its switch while the
  express is coming and the buffer stops it hard. A crash jams that switch
  for good, shakes sparks loose, and sends the train back the other way,
  faster. Three buffers finish it and open the chest on the island for the
  Conductor's Cap. Stoker Stan by the door explains the sums.
- **Candy Cane Forest** (optional). A path leaves Sugarfield to the
  southeast, past the cave road. The trees here are striped candy cane
  poles, solid as oaks. Peppermint Beetles wander, curl up and roll at you
  like barrels, bouncing off the canes; the sword only rings off a rolling
  one, so wait for the dizzy wobble after a roll. Licorice Vines sleep as a
  tuft of dark leaves until you walk close, rise, and grab: a grab toasts a
  little and holds you at half speed for a moment. Roll past them, or cut
  one while it rests in the open after a grab. Minty, a hermit in a
  clearing, explains both. The east trail ends at a wall of canes with one
  gap, guarded by vines; the chest inside holds the Cane Sprinkles topping
  (sword swings 15% faster). Cane Walker badge and a quest entry.
- **Gingerbread Manor** (optional). A gingerbread facade stands in the
  north wall of the Candy Cane Forest, above the clearing; the door is
  open. Inside: a foyer, a library to the west, a kitchen to the east and
  the great hall beyond a locked door. The bookcases are on wheels. Push the
  library bookcase onto the brass plate in its corner to open the hall; push
  the kitchen cookbook onto the plate by the stove to open the pantry, which
  holds three frost jars. Candles patrol the kitchen and a bat haunts the
  library. In the great hall the Gumdrop Butler keeps a polite distance and
  serves trays of three gumdrops that stick you in place for a moment; once
  he is half beaten he follows each tray with a dash down the carpet. Catch
  him between trays. Reward: the Butler's Bow Tie (a hat worn at the
  collar), the Served Cold badge and a quest entry. The slot card now counts
  every boss and mini-boss.
- **Postcards.** Eight villagers each miss a place: the Baker wants the
  Great Oven, Granny the Frosted Peaks, the Elder the Ember Keep, Mae the
  Caramel Coast, Nibs the Sky Bakery, Pim the Fudge Swamp, Stoker Stan the
  Sugar Mines and Minty the Gingerbread Manor. Once Puff has taken a
  picture they say so, and when the scrapbook holds a print of that place
  they ask for it outright. Handing it over pays sprinkles and a line; the
  print stays in the book with a SENT stamp. All eight earns a badge.
- **Meringue Loft.** A crust stair off the east cloud of the Sky Bakery
  climbs to a higher cloud: three platforms joined by planks in gusting
  wind, crumbs and gulls, and the nest of the GULL REGENT, a gull the size
  of a bakery cart with a crown of crust. It circles out of reach, dives
  two or three times, then lands to catch its breath, and only then can
  it be hit. Late in the fight it flings crumbs when it lands. Grounding
  it opens the nest chest with the Regent's Crown and earns a badge.
- **New Game+ remix.** A second run changes the land, and marks where.
  Fire flues grate the floors of the cave, grotto, mines, rail yard, oven,
  keep and dream, and gout flame on a cycle that burns Puff and anything
  standing on them. Brambles snag the woods, the forest and the swamp.
  Gusts shove Puff along the coast, the lighthouse, the tower and the sky
  bakery. Icicles hang over the peaks and the glacier and drop when Puff
  walks under them. Clearing New Game+ earns the Twice Baked badge.
- **The Dream Oven** (bonus). Once Puff has twenty badges and the keep is
  cool, the bed at home offers a dream as well as sleep. The dream is three
  rooms remembered wrong: the cave with lava on the ceiling, the glacier
  warm to the touch but still slippery, and the throne room bricked over
  like an oven, where the Pyre Lord waits as the dream has him, taller and
  humming. Putting him out earns the Dream Glaze, which lets toast fade on
  its own, and wakes Puff at home. Melting in the dream only wakes him.
- **Pim's Pantry.** A second counter in the back corner of the Marzipan
  Market, no badges needed. Pim sells snacks: eat one and its effect lasts
  about forty-five seconds, with its name and a little timer on the HUD.
  Pepper Drop quickens Puff, Mint Leaf keeps the cold out, Caramel Chew
  halves the toast from hits, Lucky Sugar makes monsters drop more
  sprinkles, Glowberry lights the dark and the fog, Hot Cocoa lets toast
  fade on its own. Three of the six sit on the shelf each day; the shelf
  turns at midnight and whenever Puff sleeps. Pim also takes toppings you
  own but are not wearing, six sprinkles each.
- **Record board.** Nine plaques hang on the east wall of the castle
  trophy room, one per boss. A plaque is blank until its boss is beaten;
  after that, face it and press A for a one-on-one rematch on the clock,
  fought on the trophy room plinths. Each plaque keeps your best time for
  that boss, per save, and a gold bar under it marks a time set. Win a
  rematch against all nine for the Second Helpings badge.
- **Weather.** The sky rolls at midnight, at noon and whenever Puff sleeps:
  clear, storm, fog or hail. Storms bring rain and puddles to the lowlands
  and a blizzard to the Peaks, and rain makes the swamp mud deeper. Fog
  settles on the coast, the woods and the swamp: the world fades to a
  clearing around Puff and around every light, and monsters only notice
  him up close. Hail falls on the Peaks and in the sky: watch the shadows
  and step aside, because a stone stings Puff and any ground monster under
  it. The weather stone at the village crossroads reads the sky now and
  what is chalked for the next change, and the pause STATS page lists the
  forecast.
- **Scrapbook.** Every photo saved in photo mode also leaves a small print
  in the scrapbook, opened from the pause menu's SYSTEM tab. Prints are
  kept per save slot, sorted by place, up to twenty-four; the oldest falls
  out first. Pick one with the pad, A views it as a polaroid with the place
  and the time of day, V tears it out, B closes the book.
- **Toffee Tower** (optional). A squat stone tower on the south ridge of the
  Frosted Peaks, its door facing the snow. Inside are five floors and no
  stairs: between floors a shaft of toffee drips runs up the wall, and Puff
  climbs it by walking onto the drips and pushing up. On the drips he is
  slow and his hands are full, so no sword or spear until he is off them.
  Pools of toffee on the floors are sticky: half speed, and anything that
  hits him there holds him in place instead of knocking him back. Toffee
  drips hang from the ceilings and let go when he passes under; a drop
  snares him for a moment. Knights, slimes, bats and a candle patrol the
  floors, with a campfire and a chest of frost jars halfway up. Sir Chewy,
  the Toffee Knight, holds the fifth floor: a sword swing that sticks you
  where you stand, a fan of toffee, and once half beaten every swing leaves
  a puddle. Reward: Sir Chewy's Plume (a hat), the Sticky Fingers badge, a
  quest entry, and a ninth course in the Boss Rush.
- **Boss Rush** (optional, after everything). Once every boss and mini-boss
  is beaten, the trophy room pedestal in Ember Keep offers a third choice
  beside the old gauntlet: all nine, back to back, on one clock. Magma
  Toad, Coal Golem, Bog Toad, Gumdrop Butler, Sir Chewy, Frost Marshal,
  Kraken, Oven Lord, Pyre Lord. A clock sits in the top left while it runs. Between
  courses the plinths breathe out a cold mist that takes a quarter of the
  toast off and clears any snare or chill. Nothing in the world changes:
  chests stay opened, flags stay set. The best time is kept beside the
  gauntlet best, shows on the slot card and the pause STATS, and earns the
  Eight Course Meal badge. The clear message lists a split per course. A
  melt ends the run.
- **Fudge Swamp** (optional). A path leaves the Caramel Coast at its
  south-west corner. The swamp is warm fudge mud cut by trails of firm
  ground: in the mud Puff moves at half speed and slowly toasts, so cross
  it in short hops between tufts, or wear the Fudge Crust. Cold pools make
  him soggy, which stops the toasting but slows the sword. Bog Lights are
  not fireflies: they drift just out of reach when you are close and creep
  nearer when you are far, and if you stand still in the mud near one it
  flares and burns. Rolling past them is safe. Old Fudge, a hermit on the
  west trail, explains all this with no patience at all. The Bog Toad
  sleeps on an island in the north-east pit, ringed by mud: he spits three
  mud blobs that stick you in place, hops at you, and once half beaten
  every landing splashes a ring of mud. Reward: the Fudge Crust topping
  (mud neither slows nor warms), the Bog Standard badge and a quest entry.
- **Frosted Peaks.** West past the pond: snow, pines, frozen lakes you slide
  across, and a COLD meter that replaces toast. Away from fire Puff stiffens;
  frozen stiff he moves at half speed and cannot roll. Campfires thaw him.
  Snow Slimes and Icicle Bats chill instead of toast. The Sugar Glacier
  dungeon has an ice-slide plate puzzle, Seal 5 in a nook, and the Frost
  Marshal: a charging ice knight who rains icicles. The sword hurts him; the
  spear barely does. Reward: the Mitten Charm.
- **Glaze Grotto.** An optional dungeon under the pond, sealed by a flame
  until you have the spear: a vent corridor, a block puzzle, a squeeze-crack
  side room, a plate for Mallo, and a lava island you cross on frost crust for
  the Sugar Boots (faster rolls). Five Frost Jars inside.
- **Six Marshmallow Seals** are hidden behind the mechanics above. Each
  lengthens the toast meter.
- **Cooling** is slow outdoors and stops entirely while any fire is on screen,
  so jars, water and houses matter. Each spear hit on the Pyre Lord vents
  steam that shields you from his heat for a moment.
- **How to play** page on the title and pause screens, plus one-time tips the
  first time each move becomes possible. Music adds percussion when a monster
  winds up nearby and a low drone as your toast climbs.
- **After the credits:** a boss-rematch gauntlet with a saved best time, the
  Boss Rush (below), and
  New Game+ with upgrades carried over and the village itself on fire. In
  New Game+ every region gets extra monsters and every third monster is an
  ELITE: a violet-tinted variant with one more hit point and a quicker step
  that always drops a sprinkle. Every boss takes two more hits and gains a
  move: the Magma Toad hops twice and leaves a hot patch, the Pyre Lord
  sprays a spiral of fire from the start, the Frost Marshal's charge ends
  in a frost nova, the Kraken drags you toward its pool while submerged,
  and the Oven Lord slams its door shut in a ring of cinders. Rolls leave
  two fading ghosts behind Puff. Title
  options: difficulty, speedrun timer, and jars-only cooling.

- **Feedback and comfort.** Enemies show health pips once hit and hits get
  heavier as they weaken. Sounds are panned and quieter with distance. The
  pause screen's Melt Report (V / ITEM) lists melts by area and top causes.
  On touch devices the title menu offers button size, a left-handed layout and
  swipe-to-roll on the stick.

- **Nights** bring Will-o'-Wisps over the pond and woods: harmless drifting
  lights that flare when touched and drop sprinkles. Enemies drop more
  sprinkles after dark.
- **Dungeons** lock the camera to the current room and scroll at doorways.
  Meter upgrades play a fanfare and stretch the bar. Signs read from any side.
  Quit to the title from the pause screen (A).

- **Polish.** A bobbing A bubble marks anything Puff can talk to, read, open
  or push. Knights, Candle Knights, snails and the toad face the way they move.
  The title offers Erase Save, and New Game warns before replacing a save.
  Phones scale to a whole number of device pixels per game pixel.

First-contact tips explain Embers and knights, the frost sweep shows a charge
ring, and the game pauses itself when the app goes to the background.

Dialog shows a portrait of the speaker with a mood, and every boss gets an
entrance: the camera pans to it, a name card drops, then it speaks (A skips).
Areas have ambient sound beds: crickets at night, drips in the cave, bubbling
in the grotto, wind on the Peaks, surf on the coast, a low rumble in the keep.
FLASH on the title (Auto/Reduced/Normal) honors reduced-motion preferences.
Credits skip after three seconds and New Game offers to skip a seen intro.

The SKY BAKERY floats above the Frosted Peaks. An updraft north of the
glacier lifts Puff once he has the Mitten Charm. Cloud platforms hold him,
open sky does not: step off a plank and he falls back to his last safe spot,
a little more toasted. Gusts blow across every plank and die down in a lull,
so cross on the lull. Sugar Gulls dive, Burnt Crumbs roll the clouds and
turn at every edge. The Cloud Glaze topping on the west cloud makes Puff
immune to wind. The Great Oven at the top holds the OVEN LORD: a stove the
size of a house that sprays cinders from its open door, charges and slams
so a burning line crawls across the floor, and shakes Burnt Crumbs loose.
In its second half the wall coils flare across random rows. Beating it
opens a chest with the OVEN MITT: lava and burning trails toast Puff half
as fast, and the toast meter grows. The pause map marks regions whose boss
still stands with a small flame.

TITLE DEMO. Leave the title alone for twelve seconds and the game plays
itself: a walk through the woods, spear work in Cinder Cave, a blizzard on
the Peaks, a plank crossing in the sky, and the second half of the Pyre
Lord fight, then back to the title. Any button ends it. It never touches
your save, and OPTIONS can turn it off. Arrival vistas now zoom in a
little as the camera glides out.

ARRIVALS. The first time you walk into a region the camera glides out to
show it off under a name card, then returns. Enter skips it. During the
throne room's second half the King shouts encouragement from his cage.
Slots can be named from the title (NAME SLOT, up to eight letters).

VICTORY. Freeing the King after the Pyre Lord falls plays a short
scripted scene: the King speaks, the five buddies rush in from the door
and gather at the throne while the camera pans up, Fluff and Squish get
a word in, and an EMBER KEEP card closes it before the credits roll.
Enter (START) skips any cutscene, and a hint says so. On the title, COPY
TO SLOT n appears whenever another slot is empty.

THE THRONE ROOM FINALE. The boss door seals the moment the Pyre Lord
rises. In his second half he sets the outer floor of the throne room
alight, so the arena shrinks to the inner carpet and the lava pits, two
Embers join him, and cinders fall from the ceiling: a dark mark appears
under Puff, a fireball lands a second later and scorches the floor. Beat
him and the floor cools and the door opens. Enemies that wind up an attack
show a pulsing ring at their feet.

Cliffs, water, woods and clouds have rounded outer corners: the corner
pixels show the terrain behind, with the edge colour tracing the curve.

Puff faces eight ways: moving on a diagonal shows a three-quarter view
with the face slid toward the near edge, or a sliver of eye when he walks
away. Attacks and interactions still use four directions. Every enemy
family has its own death: flames shrink into steam, ice shatters into
shards, gulls tumble and shed feathers, jellies go flat, crabs and snails
flip over, bosses ring out. Lightning flashes during rain (dimmed under
the FLASH option) with a thunder roll, and puddles linger and dry out for
a while after the rain stops.

WEATHER. Some days a storm rolls in (rolled at midnight, noon and when
you sleep). In Sugarfield and on the Caramel Coast it rains: puddles form
on open ground and leave Puff soggy and cool for a while, fire monsters
move slower and toast you less, and the world tints grey under the
rainfall. On the Frosted Peaks the same storm is a blizzard: snow drives
sideways and the cold creeps in faster. The pause screen shows Storm next
to Day or Night. The boss gauntlet now ends with the Oven Lord as a third
wave, and the Elder and Granny have lines about the sky and the oven.

SIDE ERRANDS. Each villager has one errand that pays out a hat. The Elder
lost his SPECTACLES in a bush patch in the north-west of Toasty Woods
(after you have the sword and Fluff) and gives his NIGHTCAP. The Baker
wants a DOZEN fire monsters doused once you carry the spear and hands over
a CHEF HAT. Granny's YARN lies by the campfire south of the glacier door
on the Frosted Peaks and earns the KNIT BONNET. Nibs adds his BEANIE
when you return the golden sprinkle, and Puff's portrait wears whatever
hat he has on. Errands show in the quest
log; hats go on from the GEAR tab or the badge wall and Puff wears them
in the world and in the ending parade.

The BADGE WALL in Puff's home tracks eighteen achievements (first buddy,
each boss, all seals, every region, 100 monsters doused, 250 sprinkles,
full toppings, a night's sleep, a no-melt clear, ten melts, the gauntlet,
New Game+, reaching the sky, the Oven Lord). Nine badges unlock the BADGE
RIBBON and eighteen the SPRINKLE CROWN, cosmetic hats Puff wears in the
world: press X (B on touch) on the badge page to put one on or take it
off. At eighteen a golden statue of Puff also appears in his home. Puff's
walk is a six-frame cycle now. Earning one shows a banner; face the wall to page through them.
Badges carry into New Game+. Saves carry a version and migrate forward.

Difficulty cycles Normal, Hard, Easy (70% heat, fire in view never slows
cooling, one
free save from melting per area). Villagers comment on your latest milestone.

A reads signs only when the coast is clear: with a monster close by or a boss
fight on, it always swings the sword.

THE PAUSE MENU has five tabs, switched with Left/Right (or a tap): MAP
(the region map with your current goal underneath), QUESTS (the log, up/down
to page), GEAR (toggle toppings and your hat with A, see your items), STATS
(buddies, seals, badges, sprinkles, melts, time, mode, clock, slot, buddy),
and SYSTEM (Resume, How to play, Melt report, Full screen, Assist mode,
Photo mode, Quit to title). B or START resumes from any tab. C still jumps
straight to GEAR.

PHOTO MODE (pause, SYSTEM, 'Photo mode') freezes the world and hides the
HUD. Hold a direction to pan the camera anywhere on the map (Shift pans
faster); tap left or right to pick a frame (none, polaroid, film,
postcard) and up or down a caption (none, the place, a quote, place with
time of day and play time). B brings the HUD back into the shot, A saves
the picture as a PNG at three times the game's pixel size (on claude.ai it
goes to your downloads through the page's save prompt, elsewhere through a
normal download), V hides Puff for a scenery shot, START leaves. The STATS
tab counts the pictures you have saved. The frame and caption choice is remembered.
Your first picture earns the Say Cheese badge.

ASSIST MODE (also an 'Assist mode' row on the pause System tab) holds four
toggles that can be mixed freely and are saved with the options: NO DAMAGE (monsters, fire, cold and falls cannot raise the
meter; knockback and the hurt flash still happen), ENDLESS ROLLS (no wait
between rolls), SLOW MONSTERS (every monster at 70% speed) and FAST COOLING
(toast cools three times as fast, cold creeps at half speed). An ASSIST tag
sits beside the meter while any of them is on and the melt report lists
them; badges, timers and saves are unaffected.

Progress saves to the browser automatically, into one of three SAVE SLOTS:
at every door, chest and bed, after a boss, and any time from PAUSE,
SYSTEM, Save game. A green SAVED shows at the top right whenever it does.
The title menu is short: Continue, New Game, New Game+, Save Slots,
Options, How to Play. SAVE SLOTS opens a page to cycle the slot, see
SLOT DETAILS (buddies, seals, bosses, badges, time, difficulty, melts),
copy, name or erase a slot; OPTIONS holds difficulty, timer, flash,
cooling, KEY BINDINGS, an ASSIST MODE sub-page and a SCREEN & DISPLAY
sub-page with the touch settings and four screen items: SCREEN
(CLASSIC 256 wide, WIDE 384, or 16:9 at 400 wide to match a widescreen
monitor), FULL SCREEN: ON/OFF
(on by default: the canvas fills the window with no frame or key strip, and
the first click or key press asks the browser for true full screen where it
allows one; also the F key, or the pause System tab; Esc returns to the
normal page), INSTALL AS APP (uses the browser's
install prompt when it offers one, otherwise explains the Chrome or Edge
menu steps; inside the claude.ai viewer it uses the Claude desktop app's
own Install as app when offered), and SAVE GAME FILE (downloads this
whole game as one HTML file to run offline; on claude.ai it goes through
the viewer's download prompt). On the keys page pick an
action, press the key you want, and it is bound on top of the defaults;
RESET KEYS clears custom bindings. B or BACK returns. Continue, New
Game, Erase and New Game+ all act on the chosen slot, and the pause
screen names it. A storm in the sky rains and keeps the gusts from ever
fully dying down.

## Source layout and build

The game ships as one file, `index.html`, but it is built from
`marshmallow-quest/src/`: `head.html` (markup and CSS), twelve numbered
JavaScript modules (`00-core.js` input, `01-audio.js`, `02-art.js`,
`03-tiles.js`, `04-maps.js`, `05-state.js`, `06-player.js`, `07-enemies.js`,
`08-mechanics.js`, `09-render.js`, `10-ui.js`, `11-scenes.js`) and
`tail.html`. Edit the modules, then:

```
npm run build:mq     # writes index.html
npm run check:mq     # fails if index.html is out of date
```

Maps live one file per region under `src/04-maps-NN-name.js` (core helpers
first, then overworld, houses, cave, grotto, coast, wreck, peaks, sky, oven,
glacier, castle), so a region can be edited without touching the others.

`npm run test:mq` builds first, so tests always run the fresh output.

Sprites are row strings in `src/02-art.js` (items, props) and
`src/07-enemies-00-sprites.js` (every monster and boss), one character per
pixel. The
sprite sheet tool turns them into editable text grids and back:

```
npm run sprites:mq -- list      # every sprite with frames and size
npm run sprites:mq -- export    # writes art/sprites/NAME.txt (frames split by a blank line)
npm run sprites:mq -- import    # rewrites changed frames in src/02-art.js
npm run sprites:mq -- sheet     # renders art/sheet.png, every sprite at 3x
npm run sprites:mq -- tiles     # renders art/tiles.png, every tile the painter knows (plain, animated, masked)
```

Edit a grid in `art/sprites/`, import, build. The title demo shows a caption
per vignette, the dialog skip hint has a hold progress bar, and cloud tiles
come in three puffs.

## Tests

`npm run test:mq` runs the headless Playwright suites in `tests/marshmallow/`
(main quest, every mechanic, the grotto, checkpoints, feedback and menus).
Each suite prints its checks as JSON; the runner fails on any reported error.
