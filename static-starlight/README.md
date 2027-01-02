# Static & Starlight

An original turn-based RPG. Marrow Bend is a town so quiet you can hear the
streetlights think, and at 3:17 AM every phone in it rings. Wren is the only
kid who answers. Something called the Quiet is eating the noise out of the
world, one name and one song at a time, and eight dead radio towers need
waking up before it finishes.

Low-resolution 3D seen from above, hard pixels, banded lighting: the look of a
32-bit console game. Modern setting, odd neighbours, menu-driven battles.

**Daily build 001** ships Chapter 1, "The 3:17 Call": four areas of town,
Pinwheel Woods, Listening Hill, seven enemy types and the first boss. About
20 to 30 minutes. The full plan is below.

## Play

Serve the repository over HTTP and open `static-starlight/`:

```sh
npm run start         # then http://localhost:8080/static-starlight/
npm run test:ss       # headless playthrough of Chapter 1
```

No build step. Plain ES modules, three.js vendored in `vendor/`.

| Action            | Touch (iPhone)              | Keyboard          | Gamepad        |
|-------------------|-----------------------------|-------------------|----------------|
| Walk              | left stick, or drag anywhere | arrows / WASD     | stick / d-pad  |
| Run               | hold B, or push the stick far | hold X or Shift   | hold B         |
| Talk, confirm     | A (or tap the screen)        | Z, Space, Enter   | A              |
| Cancel            | B                           | X                 | B              |
| Items             | X                           | V                 | X              |
| Menu              | Y (or two-finger tap)       | Esc               | Y / Start      |
| Mute              | Sound in the menu           | M                 |                |

Works in portrait and landscape; the camera widens to fit.

## Battles

Everyone picks a command, then the round plays out in speed order.

- **Bash** – as the ring closes on the target, press confirm (or tap) to land
  it **on beat**: more damage, more Groove.
- **Timed guard** – when an enemy swings, a blue ring closes on your party.
  Press in time to take 40% less damage and gain Groove.
- **Tunes** – skills that cost SP. Each enemy has a weak spot (Hum, Spark or
  Fizz) worth half again the damage.
- **Groove** – a shared meter that fills from on-beat hits, weak spots and
  taking damage. Full meter unlocks **Encore**, one big group attack.
- **Guard**, **Items**, **Run** do what they say. On touch, a two-finger swipe
  down also runs, and holding a menu row shows its description without picking it.

Enemies walk around on the map; touch one to fight it. Blue mailboxes save,
and the game also saves whenever you change area.

## Adding to it

Everything is data plus small scripts, so a daily build is mostly new content.

| File            | What lives there                                              |
|-----------------|---------------------------------------------------------------|
| `src/maps.js`   | maps, NPCs, dialogue, chests, triggers, roaming enemy groups  |
| `src/data.js`   | party members, items, Tunes, enemies and their moves          |
| `src/gfx.js`    | renderer, character and enemy models, texture atlas           |
| `src/props.js`  | scenery and buildings                                         |
| `src/input.js`  | keyboard, gamepad, touch; the `GESTURES` list at the top      |
| `src/battle.js` | battle rules and screen                                       |
| `src/world.js`  | map building, movement, camera                                |
| `src/audio.js`  | sound effects and songs, all synthesised                      |

A new touch gesture is one entry in `GESTURES` (`name`, `test`, `fire`); the
How to Play screen lists them automatically.

## The road to 40 hours

Nine chapters, one radio tower each, plus side stories. Chapter 1 sets the
pattern; each later chapter is planned at four to five hours.

1. **The 3:17 Call** – Marrow Bend. *Shipped.*
2. **The Town Where It Rains Up** – Saltwick, a harbour town; third party member.
3. **Mall at the End of the Bus Line** – an endless shopping centre that forgot its exits.
4. **Static Fields** – farm country, a county fair, the first vehicle.
5. **The City That Hums** – the big city; fourth party member; the Quiet gets a face.
6. **Dial Tone Desert** – a motel, a missing father, the edge of the map.
7. **Under the Lake** – a drowned town still keeping its hours.
8. **Dead Channels** – the place the calls come from.
9. **Starlight** – the last tower.

Systems queued for the daily builds: a timed guard press on enemy hits, status
variety, more gestures (flick to flee, hold to charge), a quest log, a
bestiary, per-chapter music and a day and night cycle.
