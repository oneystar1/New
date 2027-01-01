// Chapter 1 maps and their scripts. A map is rows of tile characters plus lists of buildings, NPCs, chests,
// warps, triggers and roaming enemies. Scripts are async functions that receive the game API `g`.
// Tile legend: see the table at the top of world.js.

// ---------- small map-painting helpers (outdoor maps are painted in code so rows always line up)
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const rect = (g, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < g[j].length) g[j][i] = ch; };
const put = (g, ch, ...pts) => pts.forEach(([x, y]) => { g[y][x] = ch; });
function carve(g, pts, width, ch) {
  const o = Math.floor(width / 2);
  for (let k = 0; k < pts.length - 1; k++) {
    let [x, y] = pts[k]; const [x1, y1] = pts[k + 1];
    for (;;) { rect(g, x - o, y - o, width, width, ch); if (x === x1 && y === y1) break; x += Math.sign(x1 - x); y += Math.sign(y1 - y); }
  }
}
function scatter(g, seed, n, ch, x, y, w, h, on = '.') {
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < n; i++) { const xx = x + (r() * w | 0), yy = y + (r() * h | 0); if (g[yy][xx] === on) g[yy][xx] = ch; }
}
const rows = g => g.map(r => r.join(''));
const outdoorLight = f => (f.ch1done ? 'day' : 'night');
const outdoorMusic = f => (f.ch1done ? 'day' : 'night');

// ---------- looks
const LOOK = {
  mom: { hair: 0x6a3a8a, shirt: 0x5a9ad8, pants: 0x5a9ad8, dress: true, apron: 0xf4f4f4, style: 'bun', scale: 1.05 },
  abernathy: { hair: 0xd8d8d8, shirt: 0x8a9a5a, pants: 0x6a5a4a, style: 'bald', beard: true, glasses: true, scale: 1.05 },
  dot: { skin: 0xd8a070, hair: 0x2a1a12, shirt: 0xf7a8c8, pants: 0xf7a8c8, shoes: 0xf4f4f4, style: 'bun', scale: .72 },
  plum: { skin: 0xe8b890, hair: 0x3a2a20, shirt: 0x3a4a8a, pants: 0x2a3358, style: 'cap', cap: 0x2a3358, tie: 0x111122, scale: 1.1 },
  okafor: { skin: 0x8a5a3a, hair: 0xe8e8e8, shirt: 0x9c5fd0, pants: 0x9c5fd0, dress: true, style: 'bun', glasses: true, scale: .98 },
  gus: { skin: 0xf0c8a0, hair: 0xd06030, shirt: 0xd23b3b, pants: 0x3a3a48, apron: 0x4f9a4a, style: 'cap', cap: 0xd23b3b, scale: 1.05 },
  shopper: { skin: 0xc89a70, hair: 0x3a3a48, shirt: 0xe8e0d0, pants: 0x6a7a5a, style: 'long', scale: 1.02 },
  bea: { skin: 0xd8a070, hair: 0x7a4a2a, shirt: 0x6a8a4a, pants: 0x5a4a3a, style: 'cap', cap: 0x4a6a3a, scarf: 0xd23b3b, pack: 0x8a5a2e, scale: 1.05 },
  odie: { skin: 0xb07a50, hair: 0x1e1a22, shirt: 0x4fb39a, pants: 0x5a4a3a, style: 'spiky', goggles: 0x8a5a2e, scale: .88 },
};

// ---------- HOME
const home = {
  name: "Wren's House", light: 'indoor', floor: 'wood', music: f => (f.ch1done ? 'day' : 'night'),
  rows: [
    'WWWWWWWWWWWWW',
    'Wbk_W_f_xxx_W',
    'W___W_______W',
    'W_cc__oo____W',
    'W_cc________W',
    'WWWWW_uu__p_W',
    '    W_______W',
    '    WWWWddWWW',
  ],
  npcs: [{ x: 9, y: 2, dir: 'up', look: LOOK.mom, talk: async g => {
    const f = g.f;
    if (!f.call) { await g.say('Mom', 'Zzz... crusts off... zzz... no, the OTHER mayonnaise...'); await g.say(null, 'Mom is sleep-making sandwiches again. Best not to interrupt a professional.'); return; }
    if (!f.mom) {
      await g.say('Mom', 'Mm? Wren? Why are you up? Why am I up? Why are there eleven sandwiches?');
      await g.say('Wren', 'The phone rang. Did you hear it?');
      await g.say('Mom', 'The what, sweetie?');
      await g.say('Wren', 'The phone. On the wall. The landline.');
      await g.say('Mom', "Honey, we don't have a... hm. There IS a phone there. How long has that been there?");
      await g.say(null, 'She has forgotten the phone. It has hung on that wall since before you were born.');
      await g.say('Mom', "You have that look. Your father had that look right before he drove off to find the edge of the map.");
      await g.say('Mom', 'Take a sandwich. Take twenty dollars. Be back before breakfast. And whatever is going on out there, do not let it make you rude.');
      f.mom = 1; g.money(20); await g.give('sandwich'); await g.say(null, 'Got $20.'); return;
    }
    if (f.ch1done) await g.say('Mom', "The phone rang this morning and I HEARD it. Wrong number. I have never been so happy to talk to a stranger about carpet cleaning.");
    else await g.say('Mom', 'Back before breakfast. Breakfast is whenever you get back. That is the loophole.');
  } }],
  interact: {
    '10,5': async g => {
      const f = g.f;
      if (f.call) { await g.say(null, f.ch1done ? 'A dial tone. The most beautiful sound in Marrow Bend.' : 'Silence. Not even a dial tone.'); return; }
      await g.say(null, 'You pick up the phone. It is warm, like it has been talking all night.');
      g.sfx('static');
      await g.say('???', 'kkkssshhh... —ren. Wren. Good. You picked up.');
      await g.say('???', 'Everyone else who answered tonight has already forgotten that it rang.');
      await g.say('???', 'Something is eating the noise out of your town. We call it the Quiet. It starts small. Names. Songs. The colour of grass.');
      await g.say('???', 'Find the one who builds. Climb to where the town used to listen. Wake the tower before the sun comes up.');
      await g.say('Wren', 'Who IS this?');
      await g.say('???', 'You, sort of. Later. It is a long story and this call is extremely long distance.');
      await g.say('???', 'One more thing. Hum.');
      await g.say('Wren', '...Hum?');
      await g.say('???', 'Any note. The one stuck in your head. It is stuck there for a reason.');
      g.sfx('hum'); await g.wait(1.1);
      await g.say(null, 'Wren hums. The window rattles. The fridge magnets rearrange themselves into a small, alarmed face.');
      g.sfx('level'); await g.say(null, 'Wren can use the Tune: HUM! (Pick "Tunes" in battle.)');
      await g.say('???', 'That will do. Good luck, me. Try not to—');
      await g.say(null, 'Click. A dial tone. Then not even that.');
      f.call = 1;
    },
  },
  inspect: {
    b: async g => { if (await g.ask(null, 'Lie down for a bit?', ['Rest', 'Not now']) === 0) { await g.fade(1); g.healAll(); g.sfx('heal'); await g.wait(.6); await g.fade(0); await g.say(null, 'HP and SP fully restored. The ceiling stars are still glowing.'); } },
    f: async g => { if (!g.f.fridge) { g.f.fridge = 1; await g.say(null, 'Behind eleven sandwiches: one slice of pizza with your name on it. Literally. In marker.'); await g.give('pizza'); } else await g.say(null, 'Sandwiches. All the way down.'); },
    k: async g => g.say(null, pickLine(['"Radio Repair for the Stubborn", "Birds Who Lie", and a yearbook with one page missing.', 'A shelf of cassette tapes, all labelled DO NOT TAPE OVER in your handwriting.'])),
    u: async g => g.say(null, 'The couch has a Mom-shaped dent and a remote-shaped mystery.'),
    o: async g => g.say(null, 'Homework. It can wait. It has waited this long.'),
    x: async g => g.say(null, 'Eleven sandwiches, cooling on the counter like tiny loaves of worry.'),
  },
  warps: [{ x: 8, y: 7, w: 2, dir: 'down', to: 'town', tx: 6, ty: 7, face: 'down', cond: async g => { if (g.f.call) return true; await g.say('Wren', 'That phone is not going to answer itself.'); return false; } }],
};
let lineN = 0; const pickLine = a => a[lineN++ % a.length];

// ---------- TOWN
// Officer Plum guards the road east. He lets you through as soon as Odie is with you.
const plumTalk = async g => {
  const f = g.f;
  if (f.gate) return g.say('Officer Plum', f.ch1done ? 'Whatever you two did up there, the paperwork is going to be incredible.' : 'Stay on the path. If a mailbox looks at you funny, you did not hear it from me.');
  if (!f.odie) {
    f.plumWarn = 1;
    await g.say('Officer Plum', ["Road's closed, kid. Something in Pinwheel Woods has been chewing on the mailboxes. Or the mailboxes have been chewing on something. Reports vary.", 'No kids past this line on their own. Come back with a friend and I will move the barricade.']);
    return g.say('Officer Plum', f.odieAsk ? 'That Odie kid in the garage would do. Sort out whatever he needs first.' : "Try the garage back west, the green roof with the lights on. That Odie kid never sleeps.");
  }
  await g.say('Officer Plum', ["Two kids? Well. That's accompanied. Says so right here in the handbook I have just forgotten the name of.", 'Go on. Stay on the path.']);
  f.gate = 1; g.sfx('door'); g.refresh();
  await g.say(null, 'Officer Plum drags the barricade aside. The road east is open.');
};
const town = (() => {
  const g = grid(36, 26, '.');
  rect(g, 0, 0, 36, 2, 'T'); rect(g, 0, 24, 36, 2, 'T'); rect(g, 0, 0, 1, 26, 'T'); rect(g, 35, 0, 1, 26, 'T');
  rect(g, 29, 2, 6, 6, 'T'); rect(g, 31, 12, 4, 12, 'T');
  rect(g, 0, 9, 36, 2, '='); rect(g, 1, 8, 34, 1, '-'); rect(g, 1, 11, 34, 1, '-'); rect(g, 0, 9, 1, 2, 'T');
  put(g, ':', [6, 7], [14, 7], [23, 7], [7, 17]); rect(g, 12, 12, 1, 7, ':'); rect(g, 7, 18, 6, 1, ':');
  rect(g, 20, 12, 1, 3, ':'); rect(g, 20, 14, 10, 1, ':'); rect(g, 22, 15, 5, 3, '~');
  rect(g, 10, 3, 1, 4, 'F'); rect(g, 18, 3, 1, 4, 'F'); put(g, 'F', [32, 8], [32, 11]);
  put(g, 'L', [10, 8], [19, 8], [28, 8], [15, 11], [25, 11]); put(g, 'M', [8, 7]); put(g, 'S', [2, 8], [13, 17]); put(g, 'n', [24, 13]);
  put(g, 't', [3, 7], [11, 3], [19, 6], [27, 7], [14, 13], [14, 15], [28, 18]); put(g, 'R', [21, 18], [27, 15]);
  scatter(g, 7, 26, ',', 1, 2, 28, 6); scatter(g, 11, 40, ',', 1, 12, 30, 12); scatter(g, 5, 22, 'T', 13, 19, 18, 5); scatter(g, 3, 8, 'T', 1, 19, 5, 5);
  return {
    name: 'Marrow Bend', light: outdoorLight, music: outdoorMusic, rows: rows(g),
    buildings: [
      { x: 4, y: 3, w: 5, h: 4, wall: 0xe8d8b0, roof: 0xb5473c, door: 6, lit: true },
      { x: 12, y: 3, w: 5, h: 4, wall: 0xb8c8d8, roof: 0x4a5d8a, door: 14 },
      { x: 21, y: 3, w: 6, h: 4, wall: 0xc9b79c, roof: 0x6b7a54, door: 23, garage: true, lit: true },
      { x: 4, y: 14, w: 7, h: 3, style: 'mart', wall: 0xe8e4d8, door: 7, doorCol: 0x7ac8e8 },
    ],
    chests: [{ x: 17, y: 5, id: 't1', item: 'juice', n: 2 }, { x: 29, y: 17, id: 't2', item: 'mints' }],
    npcs: [
      { x: 11, y: 7, look: LOOK.abernathy, talk: async g => g.say('Mr. Abernathy', g.f.ch1done ? 'Green! It was green all along! ...I think I preferred the mystery.' : ["I have been watering this lawn since midnight. Cannot for the life of me recall what colour it is meant to turn.", "I will know it when I see it."]) },
      { x: 20, y: 7, look: LOOK.dot, talk: async g => g.say('Dot', g.f.ch1done ? 'I woke up and I was already outside! Best morning ever.' : ["I'm not sleepwalking.", "I'm sleep-STANDING. It's more advanced."]) },
      { x: 26, y: 13, dir: 'down', look: LOOK.okafor, talk: async g => {
        if (g.f.ch1done) return g.say('Ms. Okafor', 'The radio is playing our song. Harold would have complained about the reception. Thank you, dear.');
        await g.say('Ms. Okafor', ['I come here to feed the ducks. There have not been ducks in years. The bread and I have an understanding.', 'That tower up on Listening Hill used to play music all night long. My Harold proposed during the weather report.', "Funny. I can't remember the last time I heard it. I can't remember deciding to stop listening, either."]);
      } },
      { x: 31, y: 9, dir: 'left', look: LOOK.plum, talk: plumTalk },
      { x: 32, y: 9, look: { model: 'barricade' }, when: f => !f.gate },
      { x: 32, y: 10, look: { model: 'barricade' }, when: f => !f.gate },
    ],
    interact: {
      '2,8': async g => g.say(null, 'MARROW BEND. "A nice place to [the rest of the sign has faded]."'),
      '13,17': async g => g.say(null, 'CORNER MART. Open 25 hours. Ask about our mystery hour.'),
      '24,13': async g => g.say(null, 'A bench with a little plaque: "For Harold, who always knew the forecast."'),
    },
    // walking up to the barricade starts the conversation, so nobody has to find the right spot to press A
    triggers: [{ x: 29, y: 8, w: 3, h: 4, when: f => !f.gate && (f.odie || !f.plumWarn), run: plumTalk }],
    warps: [
      { x: 6, y: 7, dir: 'up', to: 'home', tx: 8, ty: 6, face: 'up' },
      { x: 14, y: 7, dir: 'up', to: 'town', tx: 14, ty: 7, cond: async g => { await g.say(null, g.f.ch1done ? 'Nobody home. A note says: "Gone to hear the radio."' : "It is 3 AM. Even the door is asleep."); return false; } },
      { x: 23, y: 7, dir: 'up', to: 'garage', tx: 4, ty: 5, face: 'up' },
      { x: 7, y: 17, dir: 'up', to: 'mart', tx: 5, ty: 5, face: 'up' },
      { x: 35, y: 9, h: 2, to: 'woods', tx: 1, ty: 14, face: 'right' },
    ],
  };
})();

// ---------- ODIE'S GARAGE
const garage = {
  name: "Odie's Garage", light: 'indoor', floor: 'wood', music: f => (f.ch1done ? 'day' : 'night'),
  rows: ['WWWWWWWWW', 'Wek___keW', 'W_______W', 'W__cc___W', 'W__cc___W', 'W_______W', 'WWWWddWWW'],
  npcs: [
    { x: 5, y: 2, look: LOOK.odie, when: f => !f.odie, talk: async g => {
      const f = g.f;
      if (!f.odieAsk) {
        await g.say('Odie', ["DON'T TOUCH ANYTH— oh. Wren. Hi.", 'Did your phone ring? Mine rang. I did not answer it. I recorded it.', 'Played it back. Four seconds of somebody saying my name backwards, then a fax noise.', 'I am building a thing to trace where the call came from. All it needs is a nine-volt battery.', 'Corner Mart sells them. I would go myself, but I am not allowed in the Corner Mart. There was an incident. With the slushie machine.']);
        f.odieAsk = 1;
      }
      if (!g.has('battery')) { await g.say('Odie', 'Nine volts. The rectangular kind. Corner Mart, south side of the road.'); return; }
      await g.say('Odie', 'Is that a nine-volt? Did you lick it to check? ...Respect.');
      g.take('battery'); g.sfx('spark'); await g.wait(.5);
      await g.say('Odie', ['Okay okay okay. The tracer says the call came from... up. Listening Hill. The old radio tower.', 'That thing has been dead since before we were born.', 'I am coming with you. I have a wrench, a box of sparklers, and exactly zero permission.']);
      g.join('odie', 2); g.sfx('level');
      await g.say(null, 'Odie joined the party!');
      f.odie = 1; g.refresh();
    } },
    { x: 2, y: 4, look: { model: 'radio', scale: 1 }, talk: async g => g.say(null, g.f.ch1done ? 'The radio is playing something with a saxophone in it. Nobody is complaining.' : 'A radio, taken apart and put back together wrong on purpose. It hisses at you.') },
  ],
  inspect: {
    e: async g => g.say(null, 'Half a toaster, most of a walkie-talkie, and a label maker that has labelled itself "MINE".'),
    k: async g => g.say(null, '"So You Have Voided The Warranty", volumes one through nine.'),
  },
  warps: [{ x: 4, y: 6, w: 2, dir: 'down', to: 'town', tx: 23, ty: 7, face: 'down' }],
};

// ---------- CORNER MART
const shopTalk = async g => {
  await g.say('Gus', g.f.ch1done ? 'Welcome to Corner Mart! We found the mystery hour. It was behind the freezer.' : 'Welcome to Corner Mart, open 25 hours. We found an extra one. Nobody knows where it goes.');
  const stock = ['juice', 'pizza', 'mints', 'alarm', 'bandaid', 'hoodie', 'helmet'];
  if (g.f.odieAsk && !g.f.odie && !g.has('battery')) {
    if (g.s.money < 5) { await g.say('Gus', 'A nine-volt? For the kid with the slushie incident? ...You look broke. On the house. Tell nobody.'); await g.give('battery'); }
    else stock.unshift('battery');
  }
  if (g.f.odie) stock.push('bigwrench');
  await g.shop(stock);
  await g.say('Gus', 'Come back any hour. We have spares.');
};
const mart = {
  name: 'Corner Mart', light: 'indoor', floor: 'tile', music: f => (f.ch1done ? 'day' : 'night'),
  rows: ['WWWWWWWWWWW', 'WkkqkkqkkqW', 'WqqqqqqqqqW', 'WkkqkkqrxqW', 'WqqqqqqqqqW', 'WqqqqqqqqqW', 'WWWWWddWWWW'],
  npcs: [
    { x: 7, y: 2, dir: 'down', still: true, look: LOOK.gus, talk: shopTalk },
    { x: 2, y: 4, dir: 'up', look: LOOK.shopper, talk: async g => g.say('Shopper', ['I came in for one thing.', 'That was in March.']) },
  ],
  interact: { '7,3': shopTalk, '8,3': shopTalk },
  inspect: { k: async g => g.say(null, pickLine(['Canned soup, canned beans, canned laughter.', 'Cereal boxes. Every mascot is looking slightly to the left of you.', 'Batteries, band-aids, and birthday cards for nephews.'])) },
  warps: [{ x: 5, y: 6, w: 2, dir: 'down', to: 'town', tx: 7, ty: 17, face: 'down' }],
};

// ---------- PINWHEEL WOODS
const woods = (() => {
  const g = grid(40, 30, 'P');
  const path = [[0, 14], [8, 14], [8, 7], [17, 7], [17, 21], [27, 21], [27, 11], [35, 11], [35, 0]];
  carve(g, path, 3, '.'); rect(g, 10, 2, 6, 4, '.'); rect(g, 19, 23, 8, 5, '.'); rect(g, 22, 13, 4, 5, '.'); rect(g, 31, 15, 6, 5, '.'); rect(g, 29, 17, 2, 1, '.');
  carve(g, path, 1, ':');
  rect(g, 21, 25, 4, 2, '~'); put(g, 'M', [23, 14]); put(g, 'S', [2, 13]); put(g, 'R', [11, 5], [20, 27], [36, 19], [31, 19]); put(g, 't', [15, 2], [25, 17], [32, 15]);
  scatter(g, 21, 70, ',', 0, 0, 40, 30);
  return {
    name: 'Pinwheel Woods', light: outdoorLight, music: 'woods', rows: rows(g),
    chests: [{ x: 12, y: 3, id: 'w1', item: 'pizza' }, { x: 26, y: 26, id: 'w2', item: 'mints', n: 2 }, { x: 35, y: 16, id: 'w3', item: 'trickyoyo' }, { x: 10, y: 4, id: 'w4', item: 'bandaid' }],
    npcs: [{ x: 24, y: 15, look: LOOK.bea, talk: async g => {
      await g.say('Ranger Bea', g.f.ch1done ? 'The gnomes are back on their lawns. I counted. Twice. Cocoa?' : ['The gnomes did not use to move. I count them every morning. That is not strange, that is the job.', 'You two look like you have been arguing with a mailbox. Cocoa?']);
      if (await g.ask('Ranger Bea', 'It is the good kind. With the tiny marshmallows.', ['Yes please', 'No thanks']) === 0) { g.healAll(); g.sfx('heal'); await g.say(null, 'Warm all the way down. HP and SP fully restored.'); }
    } }],
    interact: { '2,13': async g => g.say(null, 'PINWHEEL WOODS. Please do not feed the lawn ornaments.') },
    roamers: [
      { x: 6, y: 14, group: ['gnome'] }, { x: 12, y: 7, group: ['gnome', 'gnome'] }, { x: 17, y: 12, group: ['sock'] }, { x: 17, y: 18, group: ['crow'] },
      { x: 22, y: 21, group: ['sock', 'gnome'] }, { x: 27, y: 16, group: ['mailbox'] }, { x: 31, y: 11, group: ['crow', 'sock'] }, { x: 35, y: 5, group: ['mailbox', 'gnome'] },
      { x: 13, y: 4, group: ['sock', 'sock'] }, { x: 34, y: 18, group: ['boombox'], once: 'boombox', scale: 1.05, speed: 1.6 },
    ],
    warps: [{ x: 0, y: 13, h: 3, to: 'town', tx: 33, ty: 9, face: 'left' }, { x: 34, y: 0, w: 3, to: 'hill', tx: 11, ty: 23, face: 'up' }],
  };
})();

// ---------- LISTENING HILL
const hill = (() => {
  const g = grid(24, 26, '.');
  rect(g, 0, 0, 24, 1, '#'); rect(g, 0, 0, 1, 26, '#'); rect(g, 23, 0, 1, 26, '#'); rect(g, 0, 25, 24, 1, '#'); rect(g, 11, 25, 2, 1, ':');
  rect(g, 1, 18, 17, 1, '#'); rect(g, 6, 12, 17, 1, '#');
  carve(g, [[11, 24], [11, 21], [20, 21], [20, 15], [3, 15], [3, 9], [11, 9], [11, 6]], 1, ':');
  rect(g, 11, 3, 2, 2, 'A'); put(g, 'A', [13, 4]); put(g, 'M', [5, 16]); put(g, 'S', [13, 23]);
  scatter(g, 4, 14, 'P', 1, 19, 22, 6); scatter(g, 9, 8, 'P', 1, 13, 22, 5); scatter(g, 2, 6, 'R', 1, 1, 22, 11); scatter(g, 8, 30, ',', 1, 1, 22, 24);
  put(g, '.', [2, 21], [3, 21], [3, 22], [2, 23], [3, 23], [4, 22], [20, 10], [21, 11], [20, 11], [11, 22], [12, 22], [11, 20], [12, 21], [10, 7], [11, 7], [12, 7], [10, 6], [12, 6], [11, 8], [10, 5], [11, 5], [12, 5], [13, 5]);
  return {
    name: 'Listening Hill', light: f => (f.ch1done ? 'dawn' : 'night'), music: f => (f.ch1done ? 'day' : 'night'), rows: rows(g),
    props: [{ p: 'tower', x: 12, y: 4 }],
    chests: [{ x: 2, y: 22, id: 'h1', item: 'pizza' }, { x: 21, y: 10, id: 'h2', item: 'bracelet' }],
    npcs: [{ x: 11, y: 6, look: { model: 'deadair', scale: 1.5 }, when: f => !f.ch1done }],
    interact: {
      '13,23': async g => g.say(null, 'LISTENING HILL. WMRB 88.1, "The Voice of the Bend". Off the air since [someone has scratched out the date].'),
      '11,4': async g => g.say(null, g.f.ch1done ? 'The tower hums. You can feel it in your teeth, in a nice way.' : 'The tower hums without making a sound.'),
      '12,4': async g => g.say(null, g.f.ch1done ? 'The tower hums. You can feel it in your teeth, in a nice way.' : 'The tower hums without making a sound.'),
    },
    roamers: [{ x: 6, y: 21, group: ['phone', 'phone'] }, { x: 14, y: 15, group: ['crow', 'mailbox'] }, { x: 19, y: 20, group: ['phone', 'sock'] }, { x: 16, y: 9, group: ['phone', 'crow', 'phone'] }],
    triggers: [{ x: 1, y: 7, w: 22, h: 2, when: f => !f.ch1done, run: async g => {
      const f = g.f;
      if (!f.metBoss) {
        await g.say(null, 'The tower hums without making a sound. At its foot stands a suit with nobody in it.');
        await g.say('???', '...');
        await g.say('Dead Air', 'You have reached a number that has been disconnected.');
        await g.say('Odie', 'It is talking through the receiver. Wren. The PHONE is the head.');
        await g.say('Dead Air', 'This town is on hold. Please remain quiet. Your silence is important to us.');
        await g.say('Wren', '(The note in my head is getting louder.)');
        f.metBoss = 1;
      } else await g.say('Dead Air', 'Thank you for continuing to hold.');
      if (await g.battle(['phone', 'deadair', 'phone'], { boss: true }) !== 'win') return;
      f.ch1done = 1; g.music(null);
      await g.say(null, ['The receiver drops. The suit folds itself neatly and is just a suit.', 'Wren puts a hand on the cold tower and hums.']);
      g.sfx('hum'); await g.wait(1.2); await g.fade(1, .8); g.healAll(); g.refresh(); g.sfx('ring'); await g.fade(0, 1.2);
      await g.say(null, 'Somewhere below, four thousand phones ring at once. And this time, everybody remembers.');
      await g.say('Radio', '—ood morning, Marrow Bend! This is WMRB eighty-eight point one, and we are back on the air after... huh. After a while.');
      await g.say('Odie', 'We did it! We... what did we do?');
      await g.say('Wren', 'Turned the town back on. I think.');
      await g.say('???', ['One tower lit. Seven to go. Nice work, me.', 'The Quiet knows your name now. Head east, to Saltwick. It is raining there. Upward.']);
      await g.say('Odie', 'Did the tower just give us homework?');
      g.sfx('win');
      await g.banner('CHAPTER 1 COMPLETE', 'The 3:17 Call. Chapter 2, "The Town Where It Rains Up", arrives in a future daily build. Your save carries over. Marrow Bend is awake now: go and say good morning.');
      g.save();
    } }],
    warps: [{ x: 11, y: 25, w: 2, to: 'woods', tx: 35, ty: 1, face: 'down' }],
  };
})();

export const MAPS = { home, town, garage, mart, woods, hill };

// The current objective, shown on screen so nobody gets lost.
export function goal(g, map) {
  const f = g.f;
  if (!f.call) return 'Answer the phone in the living room.';
  if (!f.mom) return 'Talk to Mom in the kitchen.';
  if (!f.odie) {
    if (g.has('battery')) return "Bring the battery to Odie's garage.";
    if (f.odieAsk) return 'Buy a 9-volt battery at the Corner Mart, south of the road.';
    return map === 'home' ? 'Go outside (door at the bottom of the living room).' : map === 'garage' ? 'Talk to Odie.' : 'You need a friend to get past the officer. Enter the green-roofed garage east of your house (small door, left side).';
  }
  if (!f.gate) return 'Walk east along the road to Officer Plum. He will let you both through.';
  if (!f.ch1done) return map === 'hill' ? 'Climb to the radio tower at the top.' : map === 'woods' ? 'Cross the woods. Listening Hill is to the north-east.' : 'Head east into Pinwheel Woods.';
  return 'Chapter 1 complete. Say good morning to the town.';
}

// Sanity check: every row of a map must be the same width.
for (const [id, m] of Object.entries(MAPS)) m.rows.forEach((r, i) => { if (r.length !== m.rows[0].length) console.error(`map ${id}: row ${i} is ${r.length} wide, expected ${m.rows[0].length}`); });
