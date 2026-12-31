// Game data: party members, items, skills (Tunes) and enemies. Add content here; the engine reads it generically.
export const ELEMENTS = { hum: 'Hum', spark: 'Spark', fizz: 'Fizz' };

export const CHARS = {
  wren: {
    name: 'Wren', weapon: 'yoyo',
    base: { hp: 36, sp: 12, atk: 7, def: 4, spd: 6, luck: 5 }, grow: { hp: 7, sp: 3, atk: 2.1, def: 1.2, spd: 1.1, luck: .8 },
    skills: [[1, 'hum'], [2, 'peptalk'], [4, 'feedback'], [6, 'secondwind']],
    look: { hair: 0x6a3a8a, shirt: 0xffc94a, pants: 0x3b4a7a, shoes: 0xd23b3b, style: 'short', pack: 0xd23b3b, scale: .92 },
  },
  odie: {
    name: 'Odie', weapon: 'wrench',
    base: { hp: 30, sp: 10, atk: 6, def: 5, spd: 4, luck: 7 }, grow: { hp: 6, sp: 2.6, atk: 1.8, def: 1.6, spd: .8, luck: 1.1 },
    skills: [[1, 'sparkler'], [2, 'ducttape'], [3, 'sodarocket'], [5, 'jumpstart']],
    look: { skin: 0xb07a50, hair: 0x1e1a22, shirt: 0x4fb39a, pants: 0x5a4a3a, shoes: 0x2a2a33, style: 'spiky', goggles: 0x8a5a2e, scale: .88 },
  },
};

export const ITEMS = {
  juice: { name: 'Juice Box', desc: 'Restores 30 HP. The straw is included, for once.', use: { hp: 30 }, price: 6 },
  pizza: { name: 'Cold Pizza', desc: 'Restores 80 HP. Better cold. This is not up for debate.', use: { hp: 80 }, price: 18 },
  mints: { name: 'Fizzy Mints', desc: 'Restores 15 SP. You can feel them in your thoughts.', use: { sp: 15 }, price: 14 },
  bandaid: { name: 'Heroic Band-Aid', desc: 'Gets a knocked-out friend back up with half their HP.', use: { revive: .5 }, price: 40 },
  alarm: { name: 'Pocket Alarm', desc: 'Wakes a sleeping friend. Rudely.', use: { cure: 'sleep' }, price: 8 },
  sandwich: { name: "Mom's Sandwich", desc: 'Restores all HP and SP. Crusts off.', use: { hp: 9999, sp: 9999 } },
  battery: { name: '9-Volt Battery', desc: 'Lick-tested. It works.', key: true, price: 5 },
  yoyo: { name: 'Yo-yo', slot: 'weapon', who: 'wren', bonus: { atk: 2 }, desc: 'Walks the dog. Bonks the gnome.' },
  trickyoyo: { name: 'Trick Yo-yo', slot: 'weapon', who: 'wren', bonus: { atk: 7, spd: 1 }, desc: 'Ball bearings. Lights up. Hurts more.' },
  wrench: { name: 'Pocket Wrench', slot: 'weapon', who: 'odie', bonus: { atk: 3 }, desc: 'Fits most bolts and some problems.' },
  bigwrench: { name: 'Big Wrench', slot: 'weapon', who: 'odie', bonus: { atk: 8 }, desc: 'Fits the rest of the problems.', price: 70 },
  hoodie: { name: 'Lucky Hoodie', slot: 'charm', bonus: { def: 3 }, desc: 'Smells like the last good day of summer.', price: 34 },
  helmet: { name: 'Bike Helmet', slot: 'charm', bonus: { def: 5 }, desc: 'Safety first. Dignity second.', price: 60 },
  bracelet: { name: 'Friendship Bracelet', slot: 'charm', bonus: { def: 2, luck: 4, sp: 6 }, desc: 'Someone made this for someone. Now it is yours.' },
};

export const SKILLS = {
  hum: { name: 'Hum', sp: 3, type: 'dmg', el: 'hum', power: 15, target: 'enemy', fx: 'tune', desc: 'The note stuck in your head. Hits one enemy.' },
  peptalk: { name: 'Pep Talk', sp: 4, type: 'heal', power: 30, target: 'ally', fx: 'heal', desc: 'Restores some HP to a friend.' },
  feedback: { name: 'Feedback', sp: 8, type: 'dmg', el: 'hum', power: 13, target: 'enemies', fx: 'tune', desc: 'An ugly screech. Hits every enemy.' },
  secondwind: { name: 'Second Wind', sp: 9, type: 'heal', power: 75, target: 'ally', fx: 'heal', desc: 'Restores a lot of HP to a friend.' },
  sparkler: { name: 'Sparkler', sp: 3, type: 'dmg', el: 'spark', power: 16, target: 'enemy', fx: 'spark', desc: 'Not a toy. Hits one enemy with sparks.' },
  ducttape: { name: 'Duct Tape', sp: 5, type: 'buff', stat: 'def', turns: 3, target: 'allies', fx: 'heal', desc: "Raises everyone's Defense for 3 turns." },
  sodarocket: { name: 'Soda Rocket', sp: 7, type: 'dmg', el: 'fizz', power: 14, target: 'enemies', fx: 'fizz', desc: 'Shaken, not stirred. Soaks every enemy.' },
  jumpstart: { name: 'Jump Start', sp: 10, type: 'revive', power: .5, target: 'ally', fx: 'spark', desc: 'Jumper cables for a knocked-out friend.' },
};

// Enemy moves: t = atk | all | sleep | drain | buff | heal | idle. w = weight. {n} = attacker, {t} = target.
export const ENEMIES = {
  gnome: {
    name: 'Lawn Gnomad', model: 'gnome', hp: 20, atk: 7, def: 2, spd: 4, xp: 8, money: 4, weak: ['spark'], scale: 1,
    intro: 'has wandered off its lawn',
    moves: [{ t: 'atk', w: 5, msg: '{n} headbutts {t} with its pointy hat!' }, { t: 'idle', w: 2, msg: '{n} stands perfectly still. Suspiciously still.' }, { t: 'atk', w: 2, mult: 1.3, msg: '{n} swings a tiny fishing rod at {t}!' }],
    drops: [['juice', .15]],
  },
  sock: {
    name: 'Static Cling', model: 'sock', hp: 16, atk: 6, def: 1, spd: 9, xp: 9, money: 3, weak: ['fizz'], resist: ['spark'], scale: 1,
    intro: 'crackles out of the dark',
    moves: [{ t: 'atk', w: 4, msg: '{n} clings to {t}!' }, { t: 'atk', w: 3, mult: 1.35, msg: '{n} zaps {t} with a static shock!' }, { t: 'idle', w: 1, msg: '{n} is looking for its other half.' }],
    drops: [['mints', .1]],
  },
  crow: {
    name: 'Crosswalk Crow', model: 'crow', hp: 28, atk: 9, def: 3, spd: 8, xp: 14, money: 7, weak: ['hum'], scale: 1,
    intro: 'jaywalks into view',
    moves: [{ t: 'atk', w: 5, msg: '{n} pecks {t}!' }, { t: 'buff', stat: 'atk', w: 2, msg: '{n} caws at the top of its lungs. It looks tougher!' }, { t: 'atk', w: 2, mult: 1.4, msg: '{n} dive-bombs {t}, cone first!' }],
    drops: [['juice', .2]],
  },
  mailbox: {
    name: 'Sleepwalking Mailbox', model: 'mailbox', hp: 40, atk: 9, def: 6, spd: 2, xp: 17, money: 10, weak: ['spark'], scale: 1.1,
    intro: 'shuffles toward you, flag raised',
    moves: [{ t: 'atk', w: 4, msg: '{n} chomps {t}!' }, { t: 'all', w: 3, mult: .6, msg: '{n} coughs up a blizzard of junk mail!' }, { t: 'idle', w: 2, msg: '{n} snores. A coupon falls out.' }],
    drops: [['pizza', .12], ['alarm', .15]],
  },
  phone: {
    name: 'Busy Signal', model: 'phone', hp: 30, atk: 10, def: 3, spd: 10, xp: 18, money: 8, weak: ['hum'], scale: 1,
    intro: 'is off the hook',
    moves: [{ t: 'atk', w: 4, msg: '{n} bonks {t} with itself!' }, { t: 'sleep', w: 2, chance: .55, msg: '{n} puts {t} on hold...' }, { t: 'drain', w: 2, amt: 4, msg: '{n} beeps. And beeps. And beeps. It is hard to think.' }],
    drops: [['mints', .15]],
  },
  boombox: {
    name: 'Mossy Boombox', model: 'boombox', hp: 95, atk: 12, def: 5, spd: 5, xp: 60, money: 45, weak: ['fizz'], scale: 1.5,
    intro: 'has been waiting in the woods since 1989',
    moves: [{ t: 'all', w: 4, mult: .75, msg: '{n} drops the bass!' }, { t: 'atk', w: 3, mult: 1.2, msg: '{n} ejects a cassette at {t}!' }, { t: 'heal', w: 2, amt: 18, msg: '{n} rewinds itself. It looks fresher.' }, { t: 'buff', stat: 'def', w: 1, msg: '{n} turns its volume knob up. Its casing hardens!' }],
    drops: [['mints', 1]],
  },
  deadair: {
    name: 'Dead Air', model: 'deadair', hp: 430, atk: 17, def: 7, spd: 7, xp: 160, money: 120, weak: [], boss: true, scale: 1.75,
    intro: 'answers on the first ring',
    moves: [{ t: 'atk', w: 4, mult: 1.1, msg: '{n} straightens its tie and strikes {t}!' }, { t: 'atk', w: 2, mult: 1.6, msg: '"You have been DISCONNECTED." {n} slams the receiver on {t}!' },
      { t: 'sleep', w: 2, chance: .6, msg: '{n} plays hold music at {t}. It is very smooth...' }, { t: 'all', w: 3, mult: .7, msg: '{n} lets out a wave of pure static!' }, { t: 'drain', w: 2, amt: 6, msg: '"Your silence is important to us." The quiet presses in.' }],
    drops: [['bandaid', 1]],
  },
};
