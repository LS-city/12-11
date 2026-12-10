/* 12/11 — 16-bit edition. Game data: items, skills, crew, foes, chapters (story unchanged from the original). */
'use strict';
const ITEMS = {
  chips: { name: 'CHIPS', price: 4, healPct: 0.3 },
  burrito: { name: 'BURRITO', price: 10, healPct: 0.65 },
  gumbo: { name: 'GUMBO', price: 18, healPct: 1 },
  drink: { name: 'ENERGY DRINK', price: 6, hazePct: 0.4 },
  tea: { name: 'SWEET TEA', price: 11, hazePct: 0.85 },
  drops: { name: 'EYE DROPS', price: 8, cure: true },
  brew: { name: 'COLD BREW', price: 20, revive: 0.4 },
  // ---- Da Shop stock ----
  gummies: { name: 'GUMMIES', price: 9, cat: 'EDIBLES', icon: 'gummy', healPct: 0.45, desc: 'Sour gummy bears. Heals 45% CHILL.' },
  brownie: { name: 'BROWNIE', price: 16, cat: 'EDIBLES', icon: 'brownie', healPct: 1, desc: "Grandma's recipe. Heals ALL of one crew member's CHILL." },
  cookie: { name: 'COSMIC COOKIE', price: 24, cat: 'EDIBLES', icon: 'cookie', party: 0.5, desc: 'Big enough to share. Heals the WHOLE crew 50%.' },
  papers: { name: 'PAPERS', price: 4, cat: 'WRAPS', icon: 'papers', craft: true, desc: 'Rolling papers. ROLL IT UP for a JOINT. Two make a CROSS JOINT.' },
  cone: { name: 'PRE-ROLL CONE', price: 6, cat: 'WRAPS', icon: 'cone', craft: true, desc: 'Already shaped. An easier JOINT roll with no spreading.' },
  hemp: { name: 'HEMP WRAP', price: 8, cat: 'WRAPS', icon: 'wrap', craft: true, desc: 'Thick and slow. ROLL IT UP for a BLUNT, an ultimate.' },
  spoon: { name: 'SPOON PIPE', price: 25, cat: 'PIPES', icon: 'spoon', key: true, desc: 'Glass spoon pipe. Lets you PACK IT for a PACKED BOWL.' },
  bong: { name: 'GLASS BONG', price: 60, cat: 'PIPES', icon: 'bong', key: true, desc: 'Two feet of glass. PACK IT for a PACKED BONG, an ultimate.' },
  screens: { name: 'PIPE SCREENS', price: 3, cat: 'PIPES', icon: 'screen', craft: true, desc: 'Every pack uses one screen.' },
  mango: { name: 'MANGO JUICE', price: 8, cat: 'E-JUICE', icon: 'juice', hazePct: 0.5, desc: 'Mango e-juice. Restores 50% HAZE.' },
  mint: { name: 'MINT ICE', price: 14, cat: 'E-JUICE', icon: 'juice2', hazePct: 1, cureDry: true, desc: 'Ice cold. Full HAZE and cures COTTONMOUTH.' },
  chaser: { name: 'CLOUD CHASER', price: 30, cat: 'E-JUICE', icon: 'chaser', ult: 'hurricane', desc: 'Competition juice. Powers the HAZE HURRICANE ultimate.' },
  grinder: { name: 'GOLD GRINDER', price: 90, cat: 'SPECIALS', icon: 'grinder', key: true, perk: 'hit', desc: '24 karat. Whole crew +2 HIT, and grinding is easier.' },
  lighter: { name: 'LUCKY LIGHTER', price: 50, cat: 'SPECIALS', icon: 'lighter', key: true, perk: 'luck', desc: 'Never fails. Crew +3 LUCK and bigger sweet spots.' },
  bomb: { name: 'SMOKE BOMB', price: 14, cat: 'SPECIALS', icon: 'bomb', bomb: true, desc: 'Battle only. Dazes every enemy for a turn.' },
  munchie: { name: 'MUNCHIE BOX', price: 45, cat: 'SPECIALS', icon: 'box', party: 1, cureAll: true, desc: 'Snacks for days. Full CHILL for the whole crew and cures all.' },
  // ---- crafted in the mini-games ----
  joint: { name: 'JOINT', cat: 'CRAFTED', icon: 'joint', hazePct: 0.6, hotAdd: 30, desc: '+60% HAZE. In a fight, +30 HOTBOX.' },
  bowl: { name: 'PACKED BOWL', cat: 'CRAFTED', icon: 'bowl', hazePct: 0.6, hotAdd: 30, cureDry: true, desc: '+60% HAZE and cures COTTONMOUTH. In a fight, +30 HOTBOX.' },
  blunt: { name: 'BLUNT', cat: 'CRAFTED', icon: 'blunt', ult: 'blunt', desc: 'Powers the BLUNT FORCE ultimate.' },
  cross: { name: 'CROSS JOINT', cat: 'CRAFTED', icon: 'cross', ult: 'cross', desc: 'Powers the MIGHTY CROSS JOINT ultimate.' },
  packed: { name: 'PACKED BONG', cat: 'CRAFTED', icon: 'bongp', ult: 'bongrip', desc: 'Powers the GODLY BONG RIP ultimate.' }
};
const ITEM_ORDER = ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew', 'gummies', 'brownie', 'cookie', 'munchie', 'mango', 'mint', 'bomb', 'joint', 'bowl', 'blunt', 'cross', 'packed', 'chaser', 'papers', 'cone', 'hemp', 'screens'];
const SHOP_CATS = ['EDIBLES', 'WRAPS', 'PIPES', 'E-JUICE', 'SPECIALS'];
const catItems = c => Object.keys(ITEMS).filter(k => ITEMS[k].cat === c);
const SKILLS = {
  ring: { name: 'SMOKE RING', cost: 3, tgt: 'enemy', strain: 'HYBRID', power: 1, stun: 0.35, text: 'blows a SMOKE RING!' },
  screen: { name: 'SMOKE SCREEN', cost: 4, tgt: 'party', fx: 'screen', text: 'throws up a SMOKE SCREEN!' },
  burst: { name: 'CLOUD BURST', cost: 6, tgt: 'all', strain: 'INDICA', power: 0.9, text: 'lets out a CLOUD BURST!' },
  pass: { name: 'PUFF PUFF PASS', cost: 3, tgt: 'ally', fx: 'pass', text: 'passes it to' },
  dragon: { name: 'DRAGON EXHALE', full: 'DRAGON EXHALE', hot: true, anim: 'dragon', tgt: 'all', power: 2.4, text: 'unleashes DRAGON EXHALE!' },
  wave: { name: 'HAZE WAVE', cost: 5, tgt: 'all', strain: 'INDICA', power: 0.5, stun: 0.3, text: 'sends out a HAZE WAVE!' },
  getaway: { name: 'GETAWAY', cost: 3, tgt: 'none', fx: 'flee', text: 'floors it!' },
  kitchen: { name: 'KITCHEN SMOKE', cost: 5, tgt: 'party', fx: 'heal', pct: 0.35, text: 'cooks up KITCHEN SMOKE!' },
  revive: { name: 'GUMBO REVIVE', cost: 7, tgt: 'ko', pct: 0.5, text: 'serves up GUMBO REVIVE!' },
  jam: { name: 'JAM SIGNAL', cost: 3, tgt: 'enemy', fx: 'jam', text: 'jams the signal!' },
  static: { name: 'STATIC BURST', cost: 4, tgt: 'enemy', strain: 'HYBRID', power: 1.5, text: 'fires a STATIC BURST!' },
  ember: { name: 'EMBER FLICK', cost: 3, tgt: 'enemy', strain: 'SATIVA', power: 0.6, burn: 3, text: 'flicks a hot EMBER!' },
  pick: { name: 'PICKPOCKET', cost: 2, tgt: 'enemy', fx: 'steal', text: 'goes for their pockets!' },
  slow: { name: 'SLOW BURN', cost: 4, tgt: 'party', fx: 'regen', text: 'lights a SLOW BURN!' },
  wisdom: { name: 'OLD WISDOM', cost: 5, tgt: 'party', fx: 'cure', text: 'shares some OLD WISDOM.' },
  // ---- ULTIMATES: need a full HOTBOX plus a crafted item ----
  cross: { name: 'MIGHTY CROSS', full: 'MIGHTY CROSS JOINT', hot: true, ult: 'cross', anim: 'cross', tgt: 'all', power: 3, stun: 1, text: 'sparks up the MIGHTY CROSS JOINT!' },
  bongrip: { name: 'GODLY BONG RIP', full: 'GODLY BONG RIP', hot: true, ult: 'packed', anim: 'bong', tgt: 'all', power: 1.8, heal: true, text: 'takes a GODLY BONG RIP!' },
  blunt: { name: 'BLUNT FORCE', full: 'BLUNT FORCE', hot: true, ult: 'blunt', anim: 'blunt', tgt: 'enemy', power: 4.8, text: 'swings the BLUNT FORCE!' },
  hurricane: { name: 'HAZE HURRICANE', full: 'HAZE HURRICANE', hot: true, ult: 'chaser', anim: 'hurricane', tgt: 'all', power: 0.95, hits: 6, text: 'whips up a HAZE HURRICANE!' }
};
const ULTS = ['cross', 'bongrip', 'blunt', 'hurricane'];
// DUO MOVES: unlocked in Chapter 4. Both crew members must be fighting. Costs half the HOTBOX.
const DUOS = {
  drift: { pair: ['puf', 'dot'], name: 'HOTBOX DRIFT', tgt: 'all', power: 1.6, stun: 0.5, col: '#ff8a3a', text: 'PUF and DOT pull a HOTBOX DRIFT through the whole squad!' },
  soul: { pair: ['puf', 'jean'], name: 'SOUL FOOD', tgt: 'party', heal: 0.6, cure: true, text: 'PUF and JEAN serve up SOUL FOOD. Everybody eats!' },
  signal: { pair: ['puf', 'wren'], name: 'SIGNAL FIRE', tgt: 'all', power: 1.4, jam: true, col: '#7affc0', text: 'WREN hacks the radios while PUF lights a SIGNAL FIRE!' },
  zone: { pair: ['puf', 'strike'], name: 'STRIKE ZONE', tgt: 'enemy', power: 3.4, col: '#ffe14a', text: 'STRIKE bowls PUF down the lane. STRIKE ZONE!' },
  flame: { pair: ['puf', 'pops'], name: 'OLD FLAME', tgt: 'all', power: 1.2, burn: 3, col: '#ff6a3a', text: 'POPS shows PUF how they lit up in 1974. OLD FLAME!' },
  wheels: { pair: ['dot', 'jean'], name: 'MEALS ON WHEELS', tgt: 'party', heal: 0.5, revive: 0.35, text: 'DOT drives, JEAN serves. MEALS ON WHEELS!' },
  inside: { pair: ['wren', 'strike'], name: 'INSIDE JOB', tgt: 'enemy', power: 2.2, steal: true, col: '#b88aff', text: 'WREN distracts, STRIKE swipes. INSIDE JOB!' },
  recipe: { pair: ['jean', 'pops'], name: 'FAMILY RECIPE', tgt: 'party', regen: true, guard: true, text: 'JEAN and POPS cook up a FAMILY RECIPE!' },
  backroad: { pair: ['dot', 'pops'], name: 'BACK ROADS', tgt: 'party', screen: true, regen: true, text: 'DOT and POPS know every BACK ROAD. The crew vanishes!' },
  hustle: { pair: ['dot', 'wren'], name: 'GHOST ROUTE', tgt: 'all', power: 1.1, jam: true, col: '#36d6c3', text: 'WREN feeds DOT a GHOST ROUTE. They never see it coming!' },
  sweep: { pair: ['jean', 'strike'], name: 'KITCHEN RAID', tgt: 'enemy', power: 2.6, col: '#ffb070', text: 'JEAN swings, STRIKE follows through. KITCHEN RAID!' },
  sage: { pair: ['wren', 'pops'], name: 'OLD SCHOOL NEW SCHOOL', tgt: 'party', heal: 0.35, cure: true, guard: true, text: 'POPS talks, WREN listens. OLD SCHOOL NEW SCHOOL!' }
};
// Task Force scanner chatter between chapters 4 to 7
const SCANNER = {
  4: [['KASK', 'All units. The McDaniels crew crossed Mississippi. Three checkpoints, three failures.'], ['KASK', 'Put drones over every ridge in the Ozarks. I want eyes, not arrests. Not yet.']],
  5: [['KASK', 'Agent Voss. Your asset in Oklahoma is ready?'], ['VOSS', 'He is scared for his family business. He will talk.'], ['KASK', '...Fine. Do it by the book.']],
  6: [['KASK', 'Voss lost him. The drones lost him. Marlowe lost his barge.'], ['KASK', 'Send THE COMBINE to Kansas.'], ['KASK', '...My brother made it as far as Kansas once. Twenty years ago.']],
  7: [['KASK', 'All Colorado units, fall back to the pass.'], ['KASK', 'I will hold the Line myself.']]
};
// base / grow: [chill, haze, hit, guard, speed, luck]
const CREW = {
  puf: { name: 'PUF', msg: 'PUFINTON', full: 'McDANIELS', role: 'TALKER', look: 'puf', base: [30, 10, 6, 3, 5, 5], grow: [7, 3, 2, 1, 1, 1], weapon: { name: 'VAPE BLASTER', strain: 'SATIVA', kind: 'one', power: 1, verb: 'fires the VAPE BLASTER!' }, skills: [['ring', 1], ['screen', 1, 'screen'], ['burst', 3], ['pass', 6]] },
  dot: { name: 'DOT', msg: 'DOT', full: 'DOT RAMSEY', role: 'DRIVER', look: 'dot', base: [34, 8, 5, 4, 5, 3], grow: [8, 2, 2, 1, 1, 1], weapon: { name: 'HOOKAH HOSE', strain: 'INDICA', kind: 'all', power: 0.6, verb: 'whips the HOOKAH HOSE!' }, skills: [['wave', 1], ['getaway', 1]] },
  jean: { name: 'JEAN', msg: 'JEAN', full: 'BAYOU JEAN', role: 'COOK', look: 'jean', base: [32, 12, 6, 4, 3, 4], grow: [8, 3, 2, 1, 1, 1], weapon: { name: 'CAST-IRON', strain: 'HYBRID', kind: 'one', power: 1.2, verb: 'swings the CAST-IRON!' }, skills: [['kitchen', 1], ['revive', 1]] },
  wren: { name: 'WREN', msg: 'WREN', full: 'WREN', role: 'BRAINS', look: 'wren', base: [24, 12, 5, 2, 9, 8], grow: [6, 3, 2, 1, 2, 1], weapon: { name: 'PAPER STARS', strain: 'SATIVA', kind: 'multi', power: 0.45, verb: 'throws PAPER STARS!' }, skills: [['jam', 1], ['static', 1]] },
  strike: { name: 'STRIKE', msg: 'STRIKE', full: 'STRIKE DELGADO', role: 'SNEAK', look: 'strike', base: [30, 8, 7, 3, 8, 7], grow: [7, 2, 3, 1, 2, 1], weapon: { name: 'GRINDERS', strain: 'INDICA', kind: 'double', power: 0.6, verb: 'swings the GRINDER KNUCKLES!' }, skills: [['ember', 1], ['pick', 1]] },
  pops: { name: 'POPS', msg: 'POPS', full: 'POPS HAVERTY', role: 'ELDER', look: 'pops', base: [38, 14, 5, 5, 3, 5], grow: [8, 3, 2, 2, 1, 1], weapon: { name: 'PIPE CANE', strain: 'HYBRID', kind: 'one', power: 0.9, verb: 'thwacks with the PIPE CANE!' }, skills: [['slow', 1], ['wisdom', 1]] }
};
const FOES = {
  trooper: { name: 'TROOPER', strain: 'INDICA', hp: 22, hit: 6, guard: 3, spd: 3, xp: 8, cash: 6, look: 'trooper' },
  k9: { name: 'K-9 UNIT', strain: 'SATIVA', hp: 16, hit: 5, guard: 2, spd: 8, xp: 7, cash: 4 },
  drone: { name: 'DRONE', strain: 'HYBRID', hp: 18, hit: 5, guard: 4, spd: 6, xp: 9, cash: 7 },
  riot: { name: 'RIOT COP', strain: 'INDICA', hp: 30, hit: 5, guard: 6, spd: 2, xp: 11, cash: 8, look: 'trooper', shield: true },
  agent: { name: 'UNDERCOVER', strain: 'HYBRID', hp: 20, hit: 7, guard: 3, spd: 7, xp: 10, cash: 12, look: 'agent' },
  crane: { boss: 1, name: 'DEP. CRANE', strain: 'INDICA', hp: 100, hit: 8, guard: 5, spd: 5, xp: 60, cash: 40, look: 'crane', rotate: true },
  hollis: { boss: 1, name: 'SGT. HOLLIS', strain: 'INDICA', hp: 320, hit: 14, guard: 9, spd: 6, xp: 150, cash: 60, look: 'hollis' },
  marlowe: { boss: 1, name: 'CPT. MARLOWE', strain: 'HYBRID', hp: 650, hit: 21, guard: 11, spd: 7, xp: 260, cash: 80, look: 'marlowe' },
  warden: { boss: 1, name: 'WARDEN DRONE', strain: 'HYBRID', hp: 650, hit: 22, guard: 14, spd: 9, xp: 360, cash: 90 },
  voss: { boss: 1, name: 'AGENT VOSS', strain: 'SATIVA', hp: 900, hit: 26, guard: 15, spd: 14, xp: 460, cash: 110, look: 'voss' },
  combine: { boss: 1, name: 'THE COMBINE', strain: 'INDICA', hp: 880, hit: 25, guard: 20, spd: 4, xp: 560, cash: 130 },
  kask: { boss: 1, name: 'CMDR. KASK', strain: 'SATIVA', hp: 900, hit: 26, guard: 20, spd: 12, xp: 0, cash: 0, look: 'kask', rotate: true }
};
const BEATS = { SATIVA: 'INDICA', INDICA: 'HYBRID', HYBRID: 'SATIVA' };
const mult = (a, d) => BEATS[a] === d ? 1.5 : BEATS[d] === a ? 0.7 : 1;
const TRANS = [0, 0, -2, -4, 1, -3, 2, 3];

// ================= chapters =================
// Lines: 'narration' or ['NAME', 'text']
const CHAPTERS = {
  1: {
    state: 'FLORIDA', place: 'PALMETTO KEY', tree: 'palm', w: 26, h: 22, lv: [1, 2], group: 1, rec: 4,
    pool: ['trooper', 'trooper', 'k9', 'drone'], shop: ['chips', 'burrito', 'drink'],
    start: [6, 19, 'up'], spot: [21, 12, 'up'],
    build(f, s) {
      f(0, 0, 25, 3, '~'); f(13, 0, 13, 3, 'B'); s(13, 0, 'E');
      f(0, 5, 25, 5, 'f'); s(13, 5, '='); s(12, 5, 'X'); s(14, 5, 'X');
      f(2, 7, 8, 11, 'w'); f(3, 12, 6, 13, 'w'); f(15, 7, 20, 8, 'w'); f(16, 14, 23, 19, 'w');
      f(13, 6, 13, 18, '='); f(13, 12, 21, 12, '='); f(6, 18, 13, 18, '=');
      f(3, 15, 8, 15, 'R'); f(3, 16, 8, 16, 'N'); f(3, 17, 8, 17, '#'); s(5, 17, 'D');
      s(8, 19, 'V'); s(9, 19, 'W');
      f(19, 9, 23, 10, 'K'); f(19, 11, 23, 11, 'k'); s(21, 11, 'T');
      s(24, 10, 'm'); s(23, 13, 'm');
      [[2, 6], [10, 7], [11, 10], [22, 6], [17, 10], [3, 19], [11, 20], [21, 20], [15, 16], [10, 16], [24, 7]].forEach(([x, y]) => s(x, y, 'P'));
      s(14, 17, 'S'); s(3, 8, 'r');
    },
    host: { x: 21, y: 11, look: 'mango', name: 'MANGO', ask: "What'll it be, Puf?", bye: 'Stay low, Puf.' },
    npc: { x: 10, y: 14, look: 'kenny', name: 'KENNY', gift: ['chips', 2],
      first: [['KENNY', 'Puf... bro. They took the whole shop? Even the glass?'], ['KENNY', 'The sawgrass is full of Task Force now. Troopers, K-9s, drones. Roads are safe though.'], ['KENNY', 'Here, I was saving these. You need them more.']],
      lines: ['Every strain beats one and loses to one. SATIVA beats INDICA, INDICA beats HYBRID, HYBRID beats SATIVA.', 'If you get paranoid, sometimes you just freeze up. Happens to the best of us.', 'Drones give you cottonmouth. No smoke moves till it wears off.'] },
    boss: { x: 13, y: 5, look: 'crane', name: 'CRANE', foes: ['crane'],
      block: [['CRANE', 'Bridge is closed. Nobody leaves Palmetto Key. Move along, citizen.']],
      pre: [['CRANE', 'McDaniels. "Pufinton." Your whole little network has been texting about you all morning.'], ['CRANE', 'Nobody crosses my bridge. Not today, not ever.']],
      post: [['CRANE', "Ugh... this isn't over, McDaniels. Commander Kask is going to hear about you."], 'Crane drops his keys in the sand and stumbles off. The bridge is open.', 'Pufinton runs back for the Hotbox. Walk north over the bridge to leave Florida.'] },
    tiles: {
      D: 'A notice is taped to the door: CLOSED BY ORDER OF THE TASK FORCE. Effective 12/11.',
      N: 'The neon SMOKE sign still buzzes. Nobody told it.',
      '#': 'The shop. Six years of shifts, gone before breakfast.',
      V: "The Hotbox. Half a tank, a cracked windshield and a lot of memories.",
      S: 'PALMETTO KEY, FL. Pop. 3,112. Sunshine guaranteed.',
      X: 'A Task Force checkpoint booth. The radio inside keeps saying your name.',
      m: 'A mango tree. Mango swears it grows the sweetest fruit in Florida.',
      k: "Mango's tiki bar. Talk to Mango at the door.", K: "Mango's tiki bar. The thatch smells like a good time."
    },
    async intro() { await opening(); },
    arrive: [['BURNER', "*bzzt*\nUNKNOWN NUMBER: Get to Mango's tiki bar. East side. Mango knows the way to the Line."], 'Press START any time to check the burner phone.'],
    async meet() {
      await talk([['MANGO', 'Pufinton! Get in here before somebody sees you.'], ['MANGO', 'Heard they hit the shop at six this morning. Whole island is crawling with Task Force.'], ['MANGO', 'Listen. Colorado never signed on to the ban. Folks call the border the Line. Cross it and you are free.'], ['MANGO', 'Only road off Palmetto Key is the bridge up north. Deputy Crane runs that checkpoint, and he does not play.'], ['MANGO', 'Get your chill up in the sawgrass first. LV 4 at least. And take this trick with you.']]);
      G.flags.screen = true; sfx('level');
      await talk(['PUFINTON learned SMOKE SCREEN! Enemies miss more for 3 turns.', ['MANGO', 'Crane always reaches for his cuffs before he uses them. That is your cue for a Smoke Screen.'], ['MANGO', 'Come back any time for a session. It fixes you up, and I will keep your spot saved.']]);
    },
    tips: ['Troopers are INDICA heavy. Hit them with the Vape Blaster, that is SATIVA.', 'K-9s are fast and SATIVA. A Smoke Ring, HYBRID, knocks them silly.', 'Drones are HYBRID. You need something heavy and INDICA. CLOUD BURST, once you hit LV 3.', 'Somebody saw something rare growing in the west sawgrass. Sparkly.', 'Your Hotbox gauge fills every hit you give or take. When it is full, let it rip.']
  },
  2: {
    state: 'ALABAMA', place: 'ROUTE 43', tree: 'pine', w: 26, h: 20, lv: [3, 5], group: 2, rec: 6,
    pool: ['trooper', 'k9', 'k9', 'drone'], shop: ['chips', 'burrito', 'drink', 'drops'],
    start: [24, 9, 'left'], spot: [17, 15, 'down'],
    build(f, s) {
      f(3, 2, 10, 6, 'w'); f(14, 2, 22, 5, 'w'); f(3, 12, 9, 17, 'w'); f(20, 15, 24, 18, 'w');
      f(0, 9, 25, 9, '='); s(0, 9, 'E');
      s(1, 8, 'f'); s(2, 8, 'f'); s(1, 10, 'f'); s(2, 10, 'f'); s(3, 8, 'X'); s(3, 10, 'X');
      f(11, 6, 14, 6, 'R'); f(11, 7, 14, 7, '#'); s(12, 7, 'D');
      f(14, 12, 21, 13, 'Q');
      f(12, 10, 12, 15, '='); f(12, 15, 17, 15, '=');
      s(18, 16, 'V'); s(19, 16, 'W');
      [[2, 2], [11, 3], [23, 7], [6, 10], [9, 11], [22, 11], [13, 18], [5, 18], [24, 13]].forEach(([x, y]) => s(x, y, 'P'));
      s(20, 8, 'S'); s(21, 3, 'r');
    },
    host: { x: 17, y: 16, look: 'dot', name: 'DOT', ask: 'What do you need, hon?', bye: "Projector's warm whenever you are." },
    npc: { x: 13, y: 8, look: 'lurleen', name: 'LURLEEN', gift: ['drops', 1],
      first: [['LURLEEN', 'They took the CBD off my shelves yesterday. Said it was evidence. Of what, I asked.'], ['LURLEEN', 'You look like you need these more than my customers do.']],
      lines: ['Patrols come in twos out here. Hit them all at once if you can.', 'Eye drops clear up paranoia and cottonmouth. Old trucker trick.', "Hollis has been sheriff, deputy, and now sergeant. Man can't keep a job, just a grudge."] },
    boss: { x: 2, y: 9, look: 'hollis', name: 'HOLLIS', foes: ['hollis'],
      block: [['HOLLIS', 'Weigh station is closed to suspicious vehicles. That means you.']],
      pre: [['HOLLIS', 'Plate matches. Florida. McDaniels.'], ['DOT', 'Hey Hollis. Remember me?'], ['HOLLIS', 'Dot Ramsey. Should have known. Boys, get the dogs.']],
      post: [['HOLLIS', "You won't get far. Every checkpoint west has your face now."], 'The weigh station gate swings open. Mississippi is west down 43.'] },
    tiles: {
      Q: 'The drive-in screen. It still shows movies on Fridays, for whoever shows up.',
      D: 'A sign on the door: NO HEMP. NO CBD. NO EXCEPTIONS.', '#': 'A tired gas station. The ice machine is the only thing working.',
      S: 'WELCOME TO ALABAMA. Somebody spray-painted a pot leaf on it.', V: "Dot's truck. 900,000 miles and still running.", X: 'The weigh station booth. Hollis has your picture taped to the window.'
    },
    async intro() {
      await card('ALABAMA. Route 43.\n\nThe Hotbox rattles across the state line on fumes. Every radio station is talking about the ban.\n\nNobody is talking about you. Yet.', 'CHAPTER 2');
    },
    arrive: [['BURNER', "UNKNOWN: Old drive-in off 43. Ask for Dot. She knows every road they don't watch."]],
    async meet() {
      await talk([['DOT', 'You must be the one Mango keeps texting about. Pufinton, right? Dot Ramsey.'], ['DOT', 'Drove trucks for thirty years. I know every back road from here to Texas the Task Force forgot about.'], ['DOT', 'Problem is the weigh station on 43 west. Sgt. Hollis turned it into a checkpoint. Him and his dogs.'], ['DOT', "I'm coming with you. Somebody has to keep that van from falling apart."]]);
      await join('dot', 'DOT joined the crew! DRIVER. Her HOOKAH HOSE hits every enemy at once.');
      await talk([['DOT', 'Hollis is tough. Get to about LV 6 out in the cotton before we try him.'], ['DOT', 'Come back to the drive-in for a session any time. I keep the projector warm.']]);
    },
    tips: ['Hollis calls in K-9s when he is losing. Take the dogs out fast or they pile up.', 'My hose is INDICA. Good on drones, bad on troopers.', 'GETAWAY gets us out of any regular fight. Not a boss though.', 'Saw something shiny growing in the north cotton. Could be a rare strain.']
  },
  3: {
    state: 'MISSISSIPPI', place: 'PEARL RIVER', tree: 'pine', w: 26, h: 22, lv: [5, 7], group: 3, rec: 8,
    pool: ['trooper', 'riot', 'k9', 'drone'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops'],
    start: [6, 20, 'up'], spot: [7, 14, 'up'],
    build(f, s) {
      f(3, 3, 12, 8, 'w'); f(14, 2, 18, 7, 'w'); f(1, 17, 5, 19, 'w'); f(8, 17, 18, 19, 'w');
      f(0, 11, 25, 14, '~'); f(20, 11, 20, 14, 'B');
      f(20, 1, 20, 10, '='); s(20, 0, 'E');
      f(6, 16, 20, 16, '='); f(20, 15, 20, 16, '='); f(6, 17, 6, 20, '=');
      f(6, 12, 8, 12, 'h'); f(5, 13, 9, 13, 'b'); s(7, 13, 'B'); s(7, 14, 'B');
      [[2, 15], [10, 15], [23, 17], [24, 19], [22, 3], [2, 2], [11, 1], [23, 8]].forEach(([x, y]) => s(x, y, 'P'));
      s(19, 17, 'S'); s(3, 18, 'r');
    },
    host: { x: 7, y: 13, look: 'jean', name: 'JEAN', ask: 'You hungry, baby?', bye: 'Go on. Come back fed.' },
    npc: { x: 12, y: 15, look: 'earl', name: 'EARL', gift: ['tea', 1],
      first: [['EARL', 'Fished this river forty years. Never seen it this quiet.'], ['EARL', 'Here. Sweet tea. Fixes about anything.']],
      lines: ['Marlowe hits the whole crew with that water cannon. Keep everybody topped off.', 'Riot cops raise shield walls. Burn through them or wait them out.', 'Everything Marlowe seizes ends up on his barge. Everything.'] },
    boss: { x: 20, y: 11, look: 'marlowe', name: 'MARLOWE', foes: ['marlowe'],
      block: [['MARLOWE', 'River is closed. Everything on it belongs to the Task Force now.']],
      pre: [['MARLOWE', 'Seized property, coming back for more?'], ['JEAN', 'Give the boy his stash, Marlowe.'], ['MARLOWE', 'Make me.']],
      post: [['MARLOWE', 'Kask is going to hear about this...'], 'Marlowe stumbles off his barge.'] },
    tiles: { h: "Bayou Jean's houseboat. It smells like bay leaves and something better.", b: 'The hull is patched in about forty places.', S: 'PEARL RIVER BRIDGE. NO FISHING. NO SWIMMING. NO EXCEPTIONS.' },
    async intro() {
      await card('MISSISSIPPI. Pearl River.\n\nA surprise checkpoint on the river road. Troopers search the Hotbox for two hours.', 'CHAPTER 3');
      await card('They seize the whole stash. Every snack, every can, all of it.\n\nThe Hotbox rolls on, lighter and angrier.');
      G.flags.seized = Object.assign({}, G.inv);
      for (const k in G.inv) G.inv[k] = 0;
    },
    arrive: [['BURNER', 'UNKNOWN: Bayou Jean. Houseboat on the river. She will feed you, and she hates Marlowe more than you do.']],
    async meet() {
      await talk([['JEAN', 'Get on the boat, baby, before the river patrol sees you.'], ['JEAN', 'Marlowe took your stash? That man seizes everything that floats. My nets. My motor. My cousin\'s whole porch.'], ['JEAN', 'He keeps it all on his barge at the bridge. You want it back, you go through him.'], ['JEAN', 'And you are not going through him hungry. I am coming with you.']]);
      await join('jean', 'BAYOU JEAN joined the crew! COOK. KITCHEN SMOKE heals the whole crew.');
      G.inv.gumbo = (G.inv.gumbo || 0) + 2;
      await talk(['Got 2 GUMBO.', ['JEAN', 'Get to LV 8 out in the reeds before Marlowe. I mean it.']]);
    },
    async afterBoss() {
      const s = G.flags.seized || {};
      for (const k in s) G.inv[k] = (G.inv[k] || 0) + s[k];
      G.flags.seized = null; sfx('level');
      await talk(['You got your stash back! Plus everything else on that barge.', ['JEAN', 'Now THAT is a good day.'], 'The bridge north is clear. Arkansas is next.']);
      G.inv.burrito = (G.inv.burrito || 0) + 2; G.inv.drink = (G.inv.drink || 0) + 2;
    },
    tips: ['My cast-iron is HYBRID. Good on K-9s.', 'If somebody goes down, GUMBO REVIVE brings them back.', 'Marlowe takes things. Use your snacks before he does.', 'There is a rare strain somewhere in the south reeds.']
  },
  4: {
    state: 'ARKANSAS', place: 'OZARK HOLLOW', tree: 'pine', w: 24, h: 22, lv: [7, 9], group: 3, rec: 10,
    pool: ['drone', 'drone', 'k9', 'trooper'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew'],
    start: [5, 20, 'up'], spot: [18, 6, 'up'],
    build(f, s) {
      f(7, 14, 14, 19, 'w'); f(1, 9, 3, 17, 'w'); f(7, 2, 12, 9, 'w');
      f(14, 2, 22, 9, '^'); f(16, 4, 20, 7, ':'); s(18, 8, ':'); s(18, 9, ':');
      s(16, 4, 'X'); s(20, 4, 'X');
      f(5, 12, 5, 20, '='); f(5, 12, 18, 12, '='); f(18, 10, 18, 12, '='); f(5, 6, 5, 12, '='); f(1, 6, 5, 6, '='); s(0, 6, 'E');
      f(1, 5, 2, 5, '^'); f(1, 7, 2, 7, '^');
      [[3, 2], [2, 3], [13, 2], [6, 10], [12, 11], [15, 15], [17, 18], [21, 13], [20, 16], [22, 19], [3, 19], [9, 11]].forEach(([x, y]) => s(x, y, 'P'));
      s(6, 19, 'S'); s(10, 3, 'r');
    },
    host: { x: 18, y: 5, look: 'wren', name: 'WREN', ask: 'Network is up. What do you need?', bye: 'I will keep the radios on.' },
    npc: { x: 8, y: 13, look: 'moss', name: 'MOSS', gift: ['brew', 1],
      job: { foe: 'drone', n: 4, title: 'GROUNDED',
        ask: [['MOSS', 'Those drones scared off every bird on the mountain. Knock 4 DRONES out of the sky for me?']],
        done: [['MOSS', 'Hear that? Birds. First time in weeks.'], ['MOSS', 'Take this. Found it in a hiker box. Competition stuff.']],
        reward: { inv: { chaser: 1, brew: 1 }, cash: 40 } },
      first: [['MOSS', 'Hiked the whole Ozark trail. The drones are new.'], ['MOSS', 'Take this cold brew. It will get anybody back on their feet.']],
      lines: ['Cold brew revives someone who went down. Worth every dollar.', 'Drones fly in packs up here. Hit them all at once.', 'The big drone on the ridge charges before it fires. You will see it glow.'] },
    boss: { x: 2, y: 6, look: null, name: 'WARDEN', foes: ['warden'],
      block: ['A huge drone hums over the ridge. A red light sweeps your face. DO NOT PROCEED.'],
      pre: ['The WARDEN DRONE drops out of the trees!'],
      post: [['WREN', 'Got its memory chip. It was sent here. Someone told them exactly which ridge we would take.'], ['WREN', 'I will figure out who.'], 'The west ridge is open. Oklahoma is next.'] },
    tiles: { X: "Wren's radio rig. Six scanners, three laptops, one very old toaster.", '^': 'Solid Ozark rock.', S: 'OZARK HOLLOW TRAILHEAD. Leave no trace.' },
    async intro() { await card('ARKANSAS. The Ozarks.\n\nThe Hotbox climbs into the hills. No signal, no patrols for miles.\n\nThen the drones start following you.', 'CHAPTER 4'); },
    arrive: [['BURNER', 'UNKNOWN: Find the cave with the radio light. The network runs through there.']],
    async meet() {
      await talk([['WREN', 'Oh. You found the cave. That means they could too.'], ['WREN', "I'm Wren. I run the network. Most of the texts you've been getting? Me."], ['WREN', 'The Line is real. An old mountain pass in southern Colorado. The ban stops there. The Task Force stops there.'], ['WREN', 'But not the first one. The text that sent you to Mango? That number is not mine. It is not anybody in the network.'], ['PUFINTON', 'Then who sent it?'], ['WREN', 'No idea. And something else is wrong. The Task Force keeps knowing where you will be before you get there.'], ['WREN', 'Someone in the network is talking. I am coming with you until I figure out who.']]);
      G.flags.mystery = true;
      await join('wren', 'WREN joined the crew! BRAINS. JAM SIGNAL stops drones cold.');
      await talk([['WREN', 'The Warden Drone guards the west ridge. LV 10, and bring eye drops for cottonmouth.']]);
      G.flags.duo = true; sfx('level');
      await talk(['DUO MOVES unlocked! When the HOTBOX is half full, two crew members fighting together can team up under SMOKE.', ['WREN', 'Every pair in this crew has a move. Mix up who fights and find them all.']]);
    },
    tips: ['JAM SIGNAL always works on drones. Even big ones.', 'My paper stars hit two or three times. Good for finishing off weak ones.', 'The Warden charges before its big attack. Smoke Screen when you see it glow.', 'There is a rare strain growing up near the north trees.']
  },
  5: {
    state: 'OKLAHOMA', place: 'ROUTE 66', tree: 'pine', w: 26, h: 20, lv: [9, 11], group: 3, rec: 12,
    pool: ['agent', 'agent', 'trooper', 'k9', 'riot'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew'],
    start: [24, 10, 'left'], spot: [16, 8, 'up'],
    build(f, s) {
      f(2, 2, 9, 7, 'w'); f(20, 2, 24, 7, 'w'); f(4, 13, 12, 17, 'w'); f(16, 13, 23, 17, 'w');
      f(0, 10, 25, 10, '='); s(0, 10, 'E'); s(1, 9, 'f'); s(2, 9, 'f'); s(1, 11, 'f'); s(2, 11, 'f');
      f(12, 4, 19, 4, 'R'); f(12, 5, 19, 5, 'L'); f(12, 6, 19, 6, '#'); s(15, 6, 'D'); f(16, 8, 16, 9, '=');
      [[22, 9], [9, 8], [3, 12]].forEach(([x, y]) => s(x, y, 'o'));
      [[11, 2], [24, 12], [1, 16], [13, 18]].forEach(([x, y]) => s(x, y, 'P'));
      s(21, 11, 'S'); s(22, 15, 'r');
    },
    host: { x: 16, y: 7, look: 'strike', name: 'STRIKE', ask: 'Back room is open. What do you need?', bye: 'Lanes are always open for you, Puf.' },
    npc: { x: 10, y: 9, look: 'dee', name: 'DEE', gift: ['burrito', 2],
      job: { foe: 'agent', n: 3, title: 'SECRET RECIPE',
        ask: [['DEE', 'One of those undercover creeps lifted my green chile recipe right off the wall. Bust 3 UNDERCOVERS and I bet one of them has it.']],
        done: [['DEE', 'My recipe! Grease stain and all.'], ['DEE', 'Free food for life. Starting with this box.']],
        reward: { inv: { munchie: 1, cookie: 2 }, cash: 50 } },
      first: [['DEE', 'Voss came into my diner last week asking about a guy in a beanie and sunglasses. Funny, huh?'], ['DEE', 'Here. On the house. You look like you have been driving a long time.']],
      lines: ['Undercover cops bump into you and your snacks are gone. Watch your pockets.', 'Voss changes his whole look mid-conversation. Weirdest man I ever served.', 'Strike has been nervous lately. Jumps every time his phone buzzes.'] },
    boss: { x: 2, y: 10, look: 'voss', name: 'VOSS', foes: ['voss'],
      block: [['VOSS', 'Just a guy waiting for a bus. Move along.']],
      pre: [['VOSS', 'Pufinton. Right on time. Thanks to your friend.'], ['WREN', 'Your friend?'], ['VOSS', 'Ask him.']],
      post: [] },
    tiles: { L: 'STRIKE LANES. Half the neon pins still light up.', D: 'Strike Lanes. CLOSED, says the sign. The back door says otherwise.', '#': 'Strike Lanes.', o: 'An old oil pump, nodding at nothing.', S: 'HISTORIC ROUTE 66.' },
    async intro() { await card('OKLAHOMA. Route 66.\n\nDust, wind, and a bowling alley that should have closed years ago.', 'CHAPTER 5'); },
    arrive: [['BURNER', 'WREN: Strike Lanes, off 66. Strike is network. Should be safe.'], ['BURNER', '*bzzt*\nUNKNOWN: Watch who you trust on 66. Somebody is selling your route.'], ['WREN', '...That is the number. The one I could not trace.']],
    async meet() {
      await talk([['STRIKE', 'Pufinton! Man, I have been following your whole trip. Everybody has.'], ['STRIKE', 'Lanes are closed but the back room is open. Always is.'], ['STRIKE', 'Agent Voss is camped at the west edge of town. Undercover. Real slippery.'], ['STRIKE', 'Let me roll with you. I hit hard and I hit fast.']]);
      await join('strike', 'STRIKE joined the crew! SNEAK. GRINDERS hit twice. PICKPOCKET steals items.');
      await talk([['WREN', '...'], ['STRIKE', 'Get to LV 12 before Voss. He reads people.']]);
    },
    async afterBoss() {
      await talk([['VOSS', 'You think you won? I knew your whole route.'], ['WREN', 'Strike. It was you.'], ['STRIKE', "They were going to take the alley. My dad's alley. They said if I just told them where you were headed..."], ['STRIKE', 'I am sorry, Puf. I am so sorry.']]);
      await say('What does Pufinton do?', null, true);
      const i = await menu(['FORGIVE', 'KICK OUT'], { x: 204, y: 8, w: 108, noBack: true });
      ui.text = null;
      if (i === 0) {
        G.flags.forgave = true;
        await talk([['PUFINTON', 'Everybody is losing something to this ban. Get in the van.'], ['STRIKE', 'I will make it right. I swear.']]);
      } else {
        G.flags.left_strike = true; G.party = G.party.filter(id => id !== 'strike');
        await talk([['PUFINTON', 'Go home, Strike. Keep your alley.'], 'STRIKE left the crew.']);
      }
      await say('The road west is open. Kansas next.');
    },
    tips: ['My grinders are INDICA. They hit twice, so they chew through drones.', 'PICKPOCKET steals snacks right back from undercover cops.', 'Voss switches his disguise every few turns. Watch his strain.', 'Something rare is growing out past the south pumps.']
  },
  6: {
    state: 'KANSAS', place: 'ROUTE 50', tree: 'pine', w: 26, h: 22, lv: [11, 13], group: 3, rec: 14,
    pool: ['riot', 'drone', 'trooper', 'agent'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew'],
    start: [24, 15, 'left'], spot: [17, 13, 'up'],
    build(f, s) {
      f(5, 2, 24, 7, 'w'); f(5, 16, 24, 20, 'w'); f(5, 8, 11, 13, 'w'); f(20, 8, 24, 13, 'w');
      f(3, 15, 25, 15, '='); f(3, 1, 3, 15, '='); s(3, 0, 'E'); s(2, 1, 'f'); s(2, 2, 'f'); s(4, 1, 'f'); s(4, 2, 'f');
      f(16, 8, 18, 11, 'O'); f(12, 9, 14, 9, 'R'); f(12, 10, 14, 11, '#'); s(13, 11, 'D');
      f(17, 13, 17, 14, '=');
      s(22, 14, 'V'); s(23, 14, 'W');
      [[1, 4], [1, 10], [1, 18], [13, 14]].forEach(([x, y]) => s(x, y, 'P'));
      s(4, 17, 'S'); s(22, 19, 'r');
    },
    host: { x: 17, y: 12, look: 'pops', name: 'POPS', ask: 'Sit a while. What do you need?', bye: 'Mind the wheat, son.' },
    npc: { x: 8, y: 14, look: 'june', name: 'JUNE', gift: ['gumbo', 1],
      job: { foe: 'riot', n: 3, title: 'HOLD THE FIELD',
        ask: [['JUNE', 'Riot cops have been stomping through the north field every night. Run off 3 RIOT COPS and they might leave the rest alone.']],
        done: [['JUNE', 'Quiet night for once. Thank you.'], ['JUNE', 'Grandpa kept these in the barn rafters. He would want you to have them.']],
        reward: { inv: { hemp: 2, papers: 2 }, cash: 60 } },
      first: [['JUNE', 'My family farmed this land four generations. The Combine flattened the south field in an afternoon.'], ['JUNE', 'Take this. Pops says you are the real thing.']],
      lines: ['The Combine revs before the big swing. Get your smoke up.', 'Riot cops and drones together. Hit them with something that hits everybody.', 'Pops grew in that silo for fifty years. Nobody ever found it.'] },
    boss: { x: 3, y: 2, look: null, name: 'COMBINE', foes: ['combine'],
      block: ['THE COMBINE idles on the north road. Its blades are taller than you.'],
      pre: ['THE COMBINE roars to life!'],
      post: [['POPS', 'Well. That is the last harvest it will ever do.'], ['WREN', 'Colorado is one state away.'], 'The north road is open.'] },
    tiles: { O: "Pops' grain silo. There is a lot more than grain in there.", V: 'The Hotbox. It got you this far. Thank you, old friend.', S: 'ROUTE 50. Next services: far away.', '#': 'An old barn. The door is chained.', D: 'An old barn. The door is chained.' },
    async intro() {
      await card('KANSAS. Route 50.\n\nWheat in every direction. Halfway across, the Hotbox makes a sound like a dying whale and stops for good.', 'CHAPTER 6');
      await card('Pufinton sits on the bumper for a long time.\n\nThen the crew starts walking.');
    },
    arrive: [['BURNER', 'WREN: Grain silo, east of the fields. Pops has been growing in secret since before it was ever legal.']],
    async meet() {
      await talk([['POPS', 'Saw you coming a mile off. That van is done, son.'], ['POPS', 'I grew my first plant in 1974. It has been illegal more years than it was ever legal. This ban is just the weather changing back.'], ['POPS', 'But there is a machine on the north road. The Task Force calls it THE COMBINE. It flattens fields. And people.'], ['POPS', 'I am too old to watch another one of these from my porch. I am coming.']]);
      await join('pops', 'POPS joined the crew! ELDER. SLOW BURN heals over time. OLD WISDOM cures and toughens.');
      await talk([['POPS', 'LV 14 before we tangle with that thing.'], ['WREN', 'Puf. I finally traced that unknown number.'], ['WREN', 'It pings off a Task Force tower. In Colorado. Right at the Line.'], ['PUFINTON', 'So the Task Force has been texting me the way out?'], ['WREN', 'Somebody inside has. And they have been right every single time.']]);
    },
    tips: ['SLOW BURN keeps healing for three turns. Light it early.', 'OLD WISDOM clears paranoia and cottonmouth, and stiffens everybody up.', 'The Combine is INDICA. Something SATIVA will cut it.', 'Rare strain in the far south wheat. I planted it myself, years ago.']
  },
  7: {
    state: 'COLORADO', place: 'THE LINE', tree: 'pine', w: 24, h: 22, lv: [13, 15], group: 3, rec: 16,
    pool: ['riot', 'agent', 'drone', 'k9'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew'],
    start: [11, 20, 'up'], spot: [13, 11, 'right'],
    build(f, s) {
      f(0, 0, 7, 21, '^'); f(16, 0, 23, 21, '^'); f(0, 21, 23, 21, '^'); f(8, 0, 15, 0, '^');
      f(8, 14, 10, 19, 'w'); f(12, 14, 15, 19, 'w'); f(10, 6, 15, 8, 'w'); f(8, 1, 10, 4, 'w');
      f(11, 13, 11, 20, '='); f(9, 13, 11, 13, '='); f(9, 5, 9, 13, '='); f(9, 5, 12, 5, '='); f(12, 0, 12, 5, '='); s(12, 0, 'E');
      s(11, 1, '^'); s(11, 2, '^'); s(13, 1, '^'); s(13, 2, '^');
      f(13, 9, 15, 9, 'R'); f(13, 10, 15, 10, 'C'); s(14, 10, 'D'); f(10, 11, 13, 11, '=');
      [[8, 8], [15, 12], [10, 10], [14, 3], [8, 20], [15, 20]].forEach(([x, y]) => s(x, y, 'P'));
      s(10, 20, 'S'); s(14, 16, 'r');
    },
    host: { x: 14, y: 11, look: 'rosa', name: 'ROSA', ask: 'Fire is going. What do you need?', bye: 'The pass is up the trail when you are ready.' },
    npc: null,
    boss: { x: 12, y: 2, look: 'kask', name: 'KASK', foes: ['kask'],
      block: ['A line of riot shields blocks the pass. Better talk to Rosa at the cabin first.'],
      pre: [['KASK', 'McDaniels. Seven states. I have read every report.'], ['KASK', 'You think this is about a plant. It is about order. Someone has to hold the line.'], ['PUFINTON', "Yeah. That's why we came."]],
      post: [['KASK', '...Go. Before I change my mind.']] },
    async afterBoss() {
      sfx('blip');
      await talk([['BURNER', '*bzzt*\nUNKNOWN: Told you Mango knew the way.'], 'Pufinton looks up. Commander Kask is lowering a phone.', ['PUFINTON', '...It was you. The first text. The warnings.'], ['KASK', 'My brother ran for this line in another crackdown, twenty years ago. He did not make it.'], ['KASK', 'I hold the line because that is my job. But somebody had to prove it could still be crossed.'], ['KASK', 'Seven states. Every checkpoint I built. And you walked through all of them.'], ['WREN', 'You set up the whole Task Force to lose to us?'], ['KASK', 'No. I set it up to win. You just did not let it.'], ['KASK', 'Now go. If anyone asks, I never had this phone.']]);
      G.flags.kaskReveal = true;
    },
    tiles: { C: "Rosa's ranger cabin. Smoke curls out of the chimney.", D: "Rosa's ranger cabin.", '^': 'The Rockies. Cold, quiet and enormous.', S: 'WELCOME TO COLORFUL COLORADO.' },
    async intro() { await card('COLORADO. The Line.\n\nNo van. Not much money. One mountain pass between the crew and the last sanctuary.', 'CHAPTER 7'); },
    arrive: [['BURNER', 'UNKNOWN: Ranger cabin, halfway up the trail. Ask for Rosa. Last smoke spot before the Line.']],
    async meet() {
      await talk([['ROSA', 'You made it. Do you know how many people are rooting for you right now?'], ['ROSA', 'Commander Vera Kask is at the Line herself. She believes this ban is saving people. She will not just step aside.'], ['ROSA', 'Funny thing. A number I did not know texted me a week ago. Said keep the cabin stocked, a guy in a beanie is coming.'], ['PUFINTON', 'No name?'], ['ROSA', 'No name. Just a 719 number. That is a Colorado area code.'], ['ROSA', 'One more thing. Old growers say if you carry all seven rare strains across the Line, you can start over with them. Something to think about.'], ['ROSA', 'Rest. Eat. When you are ready, the pass is up the trail. Get to LV 16 if you can.']]);
    },
    tips: ['Kask switches tactics like Crane did. Watch her strain.', 'Carry all seven rare strains across the Line. Trust me.', 'When she gives the ARREST ORDER, her next hit is huge. Smoke Screen.', 'Halfway through, she stops holding back. She gets a lot faster.', 'One last rare strain grows up here in the snow.']
  }
};
const SESSION_LINES = {
  dot: 'Dot tells a story about a trucker, a goat and a weigh station in 1994. Nobody believes it.',
  jean: 'Jean passes around a bowl of gumbo that tastes like a hug.',
  wren: 'Wren finally closes her laptop and laughs at something.',
  strike: 'Strike teaches everyone how to throw a bowling ball with a curve.',
  pops: 'Pops tells the crew about 1974. It sounds about the same as now.'
};
