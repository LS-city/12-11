/* 12/11 — bonus episode: THE HIGHER POWER (Las Vegas, seven years before 12/11). */
'use strict';
const VEGAS_KEY = '1211-vegas-save-v1';

// ================= looks, crew, skills =================
Object.assign(LOOKS, {
  manny: L_({ skin: '#c8885a', hair: '#1a1010', hat: 'slick', top: '#e8483a', acc: '#ffe14a', pants: '#f0e8d0', shoes: '#6a3a1a', face: 'shades', stache: true, pattern: 'floral' }),
  lucent: L_({ skin: '#f0d0b0', hair: '#f4f0e8', hat: 'bun', top: '#f8f4ec', acc: '#e8c84a', pants: '#f8f4ec', shoes: '#e8c84a', beard: true, pattern: 'coat' }),
  roxy: L_({ skin: '#7a4a30', hair: '#ff5fae', hat: 'afro', top: '#c040ff', acc: '#ffe14a', pants: '#2a1a3a', shoes: '#ffe14a', pattern: 'stripe' }),
  pitboss: L_({ skin: '#e8b890', hair: '#2a2a2a', hat: 'slick', top: '#1a1a22', acc: '#e8c84a', pants: '#1a1a22', shoes: '#0a0a0a', stache: true, pattern: 'suit' })
});
Object.assign(NAME_LOOK, { MANNY: 'manny', LUCENT: 'lucent', ROXY: 'roxy' });
CREW.manny = { name: 'MANNY', msg: 'MANNY', full: 'MANNY RUIZ, ESQ.', role: 'COUNSEL', look: 'manny', base: [34, 12, 6, 4, 5, 6], grow: [8, 3, 2, 1, 1, 1],
  weapon: { name: 'BRIEFCASE', strain: 'INDICA', kind: 'one', power: 1.1, verb: 'swings the BRIEFCASE!' }, skills: [['objection', 1], ['retainer', 1]] };
Object.assign(SKILLS, {
  objection: { name: 'OBJECTION!', cost: 3, tgt: 'enemy', strain: 'HYBRID', power: 0.6, stun: 0.6, text: 'slams the table. OBJECTION!' },
  retainer: { name: 'ON RETAINER', cost: 5, tgt: 'party', fx: 'cure', text: 'puts the whole crew ON RETAINER.' },
  kaleido: { name: 'KALEIDOSCOPE', cost: 5, tgt: 'all', strain: 'SATIVA', power: 0.8, stun: 0.4, text: 'opens up a KALEIDOSCOPE!' },
  spore: { name: 'SPORE BLOOM', cost: 5, tgt: 'party', fx: 'heal', pct: 0.45, text: 'lets a SPORE BLOOM open up!' },
  breakthru: { name: 'BREAKTHROUGH', cost: 8, tgt: 'enemy', strain: 'HYBRID', power: 2.6, text: 'BREAKS THROUGH to the other side!' }
});
CREW.puf.skills.push(['kaleido', 1, 'v_lsd'], ['spore', 1, 'v_shroom'], ['breakthru', 1, 'v_dmt']);
DUOS.rollers = { pair: ['puf', 'manny'], name: 'HIGH ROLLERS', tgt: 'all', power: 1.5, stun: 0.5, col: '#ff5fae', text: 'MANNY floors the GRAPE while PUF leans out the window. HIGH ROLLERS!' };
SESSION_LINES.manny = 'Manny reads the motel Bible out loud in a cowboy accent until everyone is crying laughing.';

// ================= foes =================
Object.assign(FOES, {
  lizard: { name: 'LIZARD LOUNGER', strain: 'INDICA', hp: 30, hit: 8, guard: 4, spd: 5, xp: 14, cash: 10 },
  moth: { name: 'NEON MOTH', strain: 'SATIVA', hp: 22, hit: 7, guard: 3, spd: 11, xp: 13, cash: 9 },
  pitboss: { name: 'PIT BOSS', strain: 'HYBRID', hp: 34, hit: 8, guard: 6, spd: 4, xp: 15, cash: 18, look: 'pitboss' },
  elf: { name: 'HYPER ELF', strain: 'HYBRID', hp: 26, hit: 9, guard: 4, spd: 9, xp: 16, cash: 12 },
  higher: { boss: 1, name: 'THE HIGHER POWER', strain: 'SATIVA', hp: 640, hit: 19, guard: 11, spd: 9, xp: 0, cash: 0 }
});
const TRIP_PHASES = [
  { strain: 'SATIVA', name: 'LSD', room: 'The casino melts into a rainbow. Everything has a sound.' },
  { strain: 'INDICA', name: 'MUSHROOMS', room: 'Moss grows over the slot machines. The carpet starts breathing.' },
  { strain: 'HYBRID', name: 'DMT', room: 'The ceiling folds open into a tunnel of shapes nobody has names for.' }
];
Object.assign(AI, {
  lizard: e => Math.random() < 0.35 ? statusOne(e, 'par', 'flicks its tongue at') : hitOne(e, 1, 'tail-whips'),
  moth: e => Math.random() < 0.3 ? statusOne(e, 'dry', 'dusts glitter on') : hitOne(e, 0.95, 'dive-bombs'),
  pitboss: e => Math.random() < 0.3 && hasItems() ? steal(e, 'takes the house cut') : hitOne(e, 1.1, 'cracks his knuckles'),
  elf: e => Math.random() < 0.3 ? hitAll(e, 0.6, 'sings a shape') : hitOne(e, 1.2, 'hands over a glowing gift and it EXPLODES'),
  async higher(e) {
    if (B.turn > 1 && B.turn % 3 === 1 && e.rotT !== B.turn) {
      e.rotT = B.turn; e.phase = ((e.phase || 0) + 1) % 3; e.strain = TRIP_PHASES[e.phase].strain; e.tele = false; sfx('sting');
      await say(`THE HIGHER POWER shifts to ${TRIP_PHASES[e.phase].name}. ${TRIP_PHASES[e.phase].room} Now ${e.strain}!`);
    }
    const ph = e.phase || 0;
    if (ph === 2 && e.tele) { e.tele = false; return hitAll(e, 1.6, 'pulls the crew through THE BREAKTHROUGH'); }
    if (!e.split && e.hp < e.maxHp / 2) { e.split = true; summon('elf'); summon('elf'); return say('THE HIGHER POWER splits off two HYPER ELVES. They are giggling.'); }
    if (ph === 0) return Math.random() < 0.35 ? statusOne(e, 'par', 'shows a thousand eyes to') : hitAll(e, 0.8, 'MELTS THE WALLS');
    if (ph === 1) {
      if (e.hp < e.maxHp * 0.8 && Math.random() < 0.35) { const h = Math.round(e.maxHp * 0.06); e.hp = Math.min(e.maxHp, e.hp + h); return say(`THE HIGHER POWER roots into the carpet. +${h}.`); }
      return hitOne(e, 1.3, 'lashes out with a glowing VINE');
    }
    e.tele = true; return say('The room folds into a tunnel. Something at the end is waving...');
  }
});

// ================= theme + song =================
THEMES[8] = { name: 'vegas', ground: '#8a7a92', ground2: '#7a6a84', speck: '#5a4a6a', grass: '#8a8a4a', grassD: '#5a5a30', grassL: '#c8c070', path: '#34303e', pathD: '#26222e', line: '#ffe14a', water: '#36a8d8', water2: '#2a6aa8', foam: '#d0f4ff', leaf: '#3aa05a', leafD: '#1a6a3a', trunk: '#8a5a34', wall: '#4a2a6a', wallD: '#38204e', roof: '#2a1a44', roofD: '#1e1234', rock: '#a08a7a', rockD: '#7a6a5a', tree: 'palm',
  sky: ['#0a0420', '#2a0a4a', '#8a1a6a'], far: '#2a1a4a', battleGround: ['#3a2a4a', '#24182e'] };
TRANS[8] = -3;
SONGS.vegas = { bpm: 96, lead: [69, 0, 72, 76, 0, 75, 0, 72, 71, 0, 0, 67, 0, 0, 69, 0, 72, 0, 76, 79, 0, 78, 0, 76, 74, 0, 72, 0, 71, 0, 0, 0], bass: [45, 0, 52, 0, 57, 0, 56, 0, 50, 0, 57, 0, 52, 0, 50, 0], pad: [57, 62, 57, 64], drum: [1, 0, 2, 2, 0, 0, 2, 0, 1, 0, 2, 2, 0, 1, 2, 0] };
SONGS.trip = { bpm: 72, lead: [76, 0, 0, 83, 0, 0, 80, 0, 78, 0, 0, 0, 71, 0, 75, 0, 76, 0, 0, 82, 0, 0, 79, 0, 78, 0, 76, 0, 75, 0, 0, 0], bass: [40, 0, 0, 0, 47, 0, 0, 0, 46, 0, 0, 0, 43, 0, 0, 0], pad: [52, 51, 55, 54] };
const _setSong = setSong;
setSong = function (n, trans) { if (n === 'world' && G && G.ch === 8) return _setSong(tripStyle() ? 'trip' : 'vegas', 0); return _setSong(n, trans); };

// ================= the Strip =================
CHAPTERS[8] = {
  state: 'NEVADA', place: 'THE STRIP', tree: 'palm', w: 26, h: 24, lv: [6, 9], group: 3, rec: 10,
  pool: ['lizard', 'moth', 'pitboss', 'elf'], shop: ['chips', 'burrito', 'gumbo', 'drink', 'tea', 'drops', 'brew'],
  start: [12, 21, 'up'], spot: [5, 19, 'up'],
  visions: { '16,17': 'lsd', '21,18': 'shroom', '4,10': 'dmt' },
  build(f, s) {
    // The Oracle casino
    f(7, 1, 18, 2, 'R'); f(7, 3, 18, 3, 'N'); f(7, 4, 18, 4, '#'); s(12, 4, 'D'); s(13, 4, 'D');
    f(12, 5, 13, 22, '='); s(10, 6, 'Y'); s(15, 6, 'Y'); s(9, 6, 'Y'); s(16, 6, 'Y');
    // chapel (DMT)
    f(2, 7, 7, 7, 'R'); f(2, 8, 7, 8, 'N'); f(2, 9, 7, 9, '#'); s(4, 9, 'D'); s(4, 10, 'v'); f(4, 11, 11, 11, '=');
    // Lizard Lounge (Roxy)
    f(17, 8, 23, 8, 'R'); f(17, 9, 23, 9, 'N'); f(17, 10, 23, 10, '#'); s(20, 10, 'D'); f(14, 12, 20, 12, '=');
    // fountain (LSD)
    f(15, 14, 17, 16, '~'); s(16, 17, 'v'); f(14, 18, 17, 18, '=');
    // Desert Dove Motel (Manny)
    f(2, 15, 8, 15, 'R'); f(2, 16, 8, 16, 'N'); f(2, 17, 8, 17, '#'); s(5, 17, 'D'); f(5, 19, 11, 19, '=');
    // desert scrub
    f(2, 2, 5, 5, 'w'); f(20, 2, 23, 6, 'w'); f(2, 12, 9, 13, 'w'); f(18, 15, 23, 21, 'w'); f(2, 20, 8, 22, 'w'); s(21, 18, 'v');
    // the Grape, sign, palms
    s(14, 21, 'V'); s(15, 21, 'W'); s(10, 21, 'S');
    [[11, 7], [14, 7], [11, 10], [14, 10], [11, 14], [14, 14], [11, 17], [14, 16], [9, 18], [16, 20], [17, 22], [9, 22], [24, 12], [1, 14]].forEach(([x, y]) => s(x, y, 'P'));
  },
  host: { x: 5, y: 18, look: 'manny', name: 'MANNY', ask: 'Your attorney is IN. What do you need?', bye: 'I will be in the tub. Do not plug in the radio.' },
  npc: { x: 20, y: 11, look: 'roxy', name: 'ROXY', gift: ['mint', 2],
    first: [['ROXY', 'New in town, sugar? Everybody on the Strip took one of Lucent\'s little squares tonight. Even the pigeons look enlightened.'], ['ROXY', 'Take these. Mint keeps your mouth from turning into the desert.']],
    lines: ['Lucent says you can\'t get into the Oracle till you\'ve seen all three visions. The fountain, the garden, the chapel.', 'The lizards in my lounge tip in scales. I can\'t spend scales, baby.', 'Pit bosses take a cut of everything. Even your snacks.', 'Hyper elves aren\'t mean. They just love you way too hard.'],
    job: { foe: 'lizard', n: 3, title: 'CLEAN HOUSE',
      ask: [['ROXY', 'Three LIZARD LOUNGERS took over my front booth and won\'t stop staring at me. Run them out and I\'ll make it worth your while.']],
      done: [['ROXY', 'My booth is free! The lizards left a nice tip, too. Scales, mostly.'], ['ROXY', 'Here. A girl in my line of work keeps a few treats.']],
      reward: { inv: { cookie: 2, chaser: 1 }, cash: 60 } } },
  boss: { x: 12, y: 5, look: 'lucent', name: 'LUCENT', foes: ['higher'],
    block: [['LUCENT', 'Not yet, child. You have not seen all three visions. The Oracle only opens for the awakened.']],
    pre: [['LUCENT', 'Pufinton. The journalist. You came here to write about the Higher Power.'], ['LUCENT', 'Every soul on this Strip came looking for something bigger than themselves. I sell it by the square.'], ['PUFINTON', 'Man, you\'re just a guy in a bathrobe with a printer.'], ['LUCENT', 'Then let me show you what is printed on the other side.'], 'Saint Lucent opens his robe. There is no man inside. Only light, and an eye the size of the casino.'],
    post: [['PUFINTON', '...'], 'The eye blinks shut. The Oracle is just a casino again: sticky carpet, ringing slots, a skinny man in a bathrobe crying on a stool.', ['LUCENT', 'I just wanted people to feel something.'], ['MANNY', 'Buddy, this is Vegas. That is the whole business model.']] },
  tiles: {
    N: 'A neon sign so bright it hums a song you almost know.', '#': 'Casino wall. Somewhere inside, a jackpot keeps going off and nobody is cheering.',
    D: 'The doors are glass and gold. Your reflection waves back a second late.', V: 'THE GRAPE. A purple convertible Manny borrowed from a client. Probably borrowed.',
    S: 'WELCOME TO LAS VEGAS. Someone has written underneath: THE CEILING IS WATCHING.', Y: 'A slot machine. It is showing three cherries and a picture of your mom.', '~': 'The water is playing jazz. Not music. The color of jazz.'
  },
  arrive: [['MANNY', 'Welcome to Las Vegas, my client. Find the Desert Dove Motel. West side. I will get us a room under a fake name.'], 'Press START any time to check the burner phone.'],
  async meet() {
    await talk([['MANNY', 'Room 12. Two beds, one lamp, and a carpet I would not walk on barefoot.'], ['MANNY', 'Now, the assignment. BLAZE MONTHLY wants 2,000 words on the Higher Power Expo. Saint Lucent is the main event, inside the Oracle.'], ['MANNY', 'Problem. Lucent\'s people say nobody gets in until they have seen the three visions. The fountain, the desert garden and the chapel.'], ['PUFINTON', 'Seen them how?'], ['MANNY', 'As your attorney, I advise you not to ask questions you already know the answer to.']]);
    await join('manny', 'MANNY joined the crew! COUNSEL. OBJECTION! dazes enemies. ON RETAINER cures the crew.');
    await talk([['MANNY', 'Get to about LV 10 out in the desert scrub before we face Lucent. And come back for a session any time.']]);
  },
  tips: ['The lizards are INDICA. Hit them with something SATIVA.', 'Neon moths are fast and SATIVA. My OBJECTION! is HYBRID. Use it.', 'Pit bosses steal. Use your snacks before they do.', 'Once you have all three visions, the Oracle opens. Bring snacks.', 'Lucent changes the whole room every few turns. LSD, mushrooms, DMT. Watch the strain.'],
  objective() {
    const seen = ['lsd', 'shroom', 'dmt'].filter(k => G.flags['v_' + k]).length;
    if (!G.flags.met8) return 'MANNY: Desert Dove Motel, west side. Room 12.';
    if (seen < 3) return `MANNY: See all three visions: the fountain, the desert garden and the chapel. You have seen ${seen} of 3. You are LV ${G.lv}.`;
    if (!G.flags.beat8) return `MANNY: The Oracle is open. Saint Lucent is waiting at the doors. Aim for LV 10. You are LV ${G.lv}.`;
    return 'MANNY: Get in the car.';
  },
  async vision(x, y) {
    const id = this.visions[x + ',' + y];
    if (!id || G.flags['v_' + id]) return;
    await visionScene(id);
    G.flags['v_' + id] = true; G.flags.trip = id;
    setSong('world');
    const n = ['lsd', 'shroom', 'dmt'].filter(k => G.flags['v_' + k]).length;
    if (n === 3) await talk([['MANNY', 'That is all three. Look north. The Oracle doors are open.'], ['PUFINTON', 'Manny... are the doors breathing, or is that me?'], ['MANNY', 'Both. Mostly you.']]);
    save();
  }
};
FLAT.add('v'); BLOCK.add('Y');
const tripStyle = () => (G && G.ch === 8 && G.flags && G.flags.trip) || null;

// ================= tile art =================
const _drawFloor = drawFloor;
drawFloor = function (t, x, y, tx, ty) {
  if (t === 'v') {
    floorBase(x, y, tx, ty);
    const id = CHAPTERS[8].visions[tx + ',' + ty], seen = G && G.flags['v_' + id];
    const c = { lsd: '#ff5fae', shroom: '#7aff6a', dmt: '#8a7aff' }[id] || '#fff';
    if (seen) { alpha(0.4, () => disc(x + 8, y + 8, 5, c)); return; }
    const r = 5 + Math.sin(tick / 8) * 2;
    alpha(0.35, () => disc(x + 8, y + 8, r + 4, c)); disc(x + 8, y + 8, r, c); disc(x + 8, y + 8, 2, '#ffffff');
    for (let i = 0; i < 4; i++) { const a = tick / 20 + i * Math.PI / 2; R(x + 8 + Math.cos(a) * 9, y + 8 + Math.sin(a) * 9, 2, 2, '#ffffff'); }
    return;
  }
  return _drawFloor(t, x, y, tx, ty);
};
const _drawObj = drawObj;
drawObj = function (t, x, y, tx, ty) {
  if (t === 'Y') {
    shadow(x + 8, y + 15, 7);
    R(x + 2, y - 6, 12, 21, OUT); R(x + 3, y - 5, 10, 19, '#c8323a'); R(x + 3, y - 5, 10, 3, '#ffe14a');
    R(x + 4, y, 8, 5, '#f8f4ec'); const s = ['#ff3a4a', '#ffe14a', '#36d6c3', '#ff8a3a'];
    for (let i = 0; i < 3; i++) R(x + 4 + i * 3, y + 1, 2, 3, s[((tick >> 3) + i + tx) % 4]);
    R(x + 14, y - 2, 2, 6, '#c8c8d0'); disc(x + 15, y - 3, 2, '#ff3a4a'); R(x + 4, y + 8, 8, 2, '#2a1a14');
    return;
  }
  if (G && G.ch === 8 && t === 'N') {
    R(x, y, 16, 16, TH.wall); R(x, y + 15, 16, 1, OUT);
    const pal = ['#ff5fae', '#36d6c3', '#ffe14a', '#ff8a3a', '#b88aff'], on = ((tick >> 3) + tx) % 9 !== 0;
    const c = pal[(tx + (tick >> 5)) % pal.length];
    R(x, y + 3, 16, 10, '#1a0f24'); if (on) { R(x + 1, y + 5, 14, 6, c); alpha(0.3, () => R(x - 2, y + 1, 20, 14, c)); for (let i = 1; i < 15; i += 3) R(x + i, y + 4, 1, 1, '#ffffff'); }
    return;
  }
  return _drawObj(t, x, y, tx, ty);
};
const _drawVanTop = drawVanTop;
drawVanTop = function (x, y) {
  if (!(G && G.ch === 8)) return _drawVanTop(x, y);
  shadow(x + 16, y + 15, 16);
  R(x + 1, y - 1, 30, 16, OUT); R(x + 2, y, 28, 14, '#7a2aa8'); R(x + 2, y, 28, 3, '#a84ad8');
  R(x + 8, y + 3, 16, 8, '#3a1a14'); R(x + 9, y + 4, 6, 6, '#6a3a24'); R(x + 17, y + 4, 6, 6, '#6a3a24'); R(x + 6, y + 2, 2, 10, '#b0e0ff');
  R(x + 3, y + 12, 6, 4, '#141414'); R(x + 23, y + 12, 6, 4, '#141414'); R(x + 28, y + 3, 2, 3, '#fff6c0'); R(x + 28, y + 9, 2, 3, '#fff6c0');
};

// ================= foe art =================
const _drawBeast = drawBeast;
drawBeast = function (key, X, Y, size, t) {
  const s = size / 48;
  const P = (x, y, w, h, c) => R(X + x * s, Y + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
  if (key === 'lizard') {
    const tl = (t >> 3) % 2;
    P(30, 34 - tl * 2, 16, 4, OUT); P(31, 35 - tl * 2, 14, 2, '#3a8a3a');
    P(12, 16, 22, 26, OUT); P(13, 17, 20, 24, '#4aa84a'); P(15, 20, 16, 4, '#f0e8d0'); P(19, 20, 6, 14, '#c8323a');
    P(8, 2, 22, 16, OUT); P(9, 3, 20, 14, '#5ac05a'); P(1, 9, 10, 6, OUT); P(2, 10, 9, 4, '#5ac05a');
    P(13, 6, 6, 5, '#ffe14a'); P(15, 7, 2, 4, '#141414');
    if ((t >> 4) % 3 === 0) { P(-6, 12, 8, 1, '#ff5a7a'); P(-8, 11, 2, 3, '#ff5a7a'); }
    P(13, 41, 6, 6, OUT); P(26, 41, 6, 6, OUT); P(14, 42, 4, 4, '#3a8a3a'); P(27, 42, 4, 4, '#3a8a3a');
    P(9, 1, 20, 3, '#2a1a3a'); P(12, -3, 14, 5, '#2a1a3a'); P(12, 0, 14, 1, '#c8323a');
    return;
  }
  if (key === 'moth') {
    const fl = Math.sin(t / 4) * 6, b = Math.round(Math.sin(t / 10) * 3);
    const wing = (dx, c) => { P(24 + dx * 4, 10 + b - fl / 2, dx * 18, 18 + fl, OUT); P(24 + dx * 5, 11 + b - fl / 2, dx * 16, 16 + fl, c); };
    alpha(0.25, () => disc(X + 24 * s, Y + (22 + b) * s, 26 * s, '#ff5fae'));
    P(5, 10 + b - fl / 2, 16, 16 + fl, OUT); P(6, 11 + b - fl / 2, 14, 14 + fl, '#ff5fae'); P(27, 10 + b - fl / 2, 16, 16 + fl, OUT); P(28, 11 + b - fl / 2, 14, 14 + fl, '#ff5fae');
    P(9, 15 + b, 6, 6, '#36d6c3'); P(33, 15 + b, 6, 6, '#36d6c3');
    P(21, 8 + b, 6, 26, OUT); P(22, 9 + b, 4, 24, '#ffe14a'); for (let i = 0; i < 4; i++) P(22, 14 + b + i * 5, 4, 1, '#c8a020');
    P(20, 3 + b, 2, 6, OUT); P(26, 3 + b, 2, 6, OUT);
    return;
  }
  if (key === 'elf') {
    const b = Math.round(Math.sin(t / 7) * 3), hue = ['#ff5fae', '#36d6c3', '#ffe14a', '#b88aff'];
    for (let i = 0; i < 6; i++) { const a = t / 14 + i * Math.PI / 3; alpha(0.5, () => disc(X + (24 + Math.cos(a) * 18) * s, Y + (24 + b + Math.sin(a) * 18) * s, 3 * s, hue[i % 4])); }
    P(16, 14 + b, 16, 22, OUT); P(17, 15 + b, 14, 20, hue[(t >> 4) % 4]); P(19, 22 + b, 10, 2, '#ffffff');
    P(14, 0 + b, 20, 16, OUT); P(15, 1 + b, 18, 14, '#f8f0ff'); P(18, 6 + b, 4, 4, '#141420'); P(26, 6 + b, 4, 4, '#141420'); P(20, 11 + b, 8, 2, '#c8323a');
    P(8, -4 + b, 10, 6, hue[((t >> 4) + 1) % 4]); P(30, -4 + b, 10, 6, hue[((t >> 4) + 2) % 4]);
    P(18, 35 + b, 4, 8, OUT); P(26, 35 + b, 4, 8, OUT);
    return;
  }
  if (key === 'higher') {
    const cx = X + 24 * s, cy = Y + 22 * s, ph = (B && B.foes[0] && B.foes[0].phase) || 0;
    const pal = [['#ff5fae', '#ffe14a', '#36d6c3'], ['#7aff6a', '#b88aff', '#3aa05a'], ['#8a7aff', '#36d6c3', '#ffffff']][ph];
    ctx.save(); ctx.translate(cx, cy);
    for (let r = 0; r < 3; r++) { ctx.save(); ctx.rotate(t / (40 - r * 10) * (r % 2 ? -1 : 1)); for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); R(-3 * s, (-30 + r * 6) * s, 6 * s, 10 * s, pal[(i + r) % 3]); } ctx.restore(); }
    ctx.restore();
    disc(cx, cy, 18 * s, OUT); disc(cx, cy, 17 * s, '#f8f4ec');
    const lx = Math.cos(t / 30) * 5 * s, ly = Math.sin(t / 23) * 3 * s;
    disc(cx + lx, cy + ly, 9 * s, pal[0]); disc(cx + lx, cy + ly, 5 * s, '#0a0614'); disc(cx + lx - 2 * s, cy + ly - 2 * s, 2 * s, '#ffffff');
    if ((t >> 5) % 6 === 0) R(cx - 18 * s, cy - 2 * s, 36 * s, 4 * s, OUT);
    return;
  }
  return _drawBeast(key, X, Y, size, t);
};
const _drawBackdrop = drawBackdrop;
drawBackdrop = function (n, t) {
  if (n !== 8) return _drawBackdrop(n, t);
  const ph = B && B.foes[0] && B.foes[0].key === 'higher' ? (B.foes[0].phase || 0) : -1;
  bands(0, 0, W, 110, ph === 1 ? ['#0a2a1a', '#2a5a3a', '#6a3a8a'] : ph === 2 ? ['#05041a', '#1a1a6a', '#4a3aaa'] : THEMES[8].sky, 14);
  for (let i = 0; i < 40; i++) R(hash(i, 4) % W, hash(i, 8) % 70, 1, 1, (t + i * 7) % 80 < 40 ? '#ffffff' : '#8a6aaa');
  for (let i = 0; i < 9; i++) {
    const x = i * 38 - 6, hh = 40 + (hash(i, 2) % 40);
    R(x, 110 - hh, 30, hh, '#1a0f2e'); R(x, 110 - hh, 30, 2, ['#ff5fae', '#36d6c3', '#ffe14a'][i % 3]);
    for (let wy = 110 - hh + 6; wy < 108; wy += 6) for (let wx = x + 3; wx < x + 28; wx += 5) if (hash(wx, wy + (t >> 6)) % 3) R(wx, wy, 2, 3, '#ffd070');
  }
  bands(0, 110, W, 70, ph === 1 ? ['#2a4a2a', '#1a2a1a'] : THEMES[8].battleGround, 8);
  for (let x = 0; x < W; x += 20) alpha(0.25, () => R(x + ((t >> 1) % 20), 112, 10, 68, '#ff5fae'));
  if (tripStyle() || ph >= 0) tripOverlay(ph >= 0 ? ['lsd', 'shroom', 'dmt'][ph] : tripStyle(), t, 0.7);
};

// ================= trip visuals =================
function tripOverlay(style, t, k = 1) {
  if (!style) return;
  if (style === 'lsd') {
    const pal = ['#ff3a4a', '#ff8a3a', '#ffe14a', '#4ac84a', '#36d6c3', '#5a6aff', '#c040ff'];
    ctx.save(); ctx.globalAlpha = 0.09 * k;
    for (let i = -2; i < 16; i++) { ctx.fillStyle = pal[(i + 70) % 7]; ctx.beginPath(); const o = (t * 0.6) % 40; ctx.moveTo(i * 40 - o, 0); ctx.lineTo(i * 40 + 20 - o, 0); ctx.lineTo(i * 40 - 60 - o, H); ctx.lineTo(i * 40 - 80 - o, H); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 12; i++) { const a = t / 30 + i; alpha(0.25 * k, () => disc(W / 2 + Math.cos(a) * (60 + i * 6), H / 2 + Math.sin(a * 1.3) * 50, 2, pal[i % 7])); }
  } else if (style === 'shroom') {
    const p = 0.5 + Math.sin(t / 30) * 0.5;
    ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 210);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${Math.round(60 + p * 60)},${Math.round(160 - p * 60)},${Math.round(80 + p * 100)},${0.35 * k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    for (let i = 0; i < 24; i++) { const x = (hash(i, 6) % W + Math.sin(t / 40 + i) * 10), y = (H - ((t * 0.4 + hash(i, 9)) % (H + 20))); alpha(0.5 * k, () => R(x, y, 2, 2, i % 2 ? '#c8ff8a' : '#e0b0ff')); }
  } else if (style === 'dmt') {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.globalAlpha = 0.18 * k; ctx.lineWidth = 1;
    const pal = ['#8a7aff', '#36d6c3', '#ff5fae', '#ffe14a'];
    for (let r = 0; r < 7; r++) { const rad = ((r * 30 + t * 0.8) % 210); ctx.strokeStyle = pal[r % 4]; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3 + t / 120 * (r % 2 ? 1 : -1); const px = Math.cos(a) * rad, py = Math.sin(a) * rad; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.restore();
  } else if (style === 'all') {
    const cyc = ['lsd', 'shroom', 'dmt'][Math.floor(t / 400) % 3];
    tripOverlay(cyc, t, k);
  }
}
function worldTrip() {
  if (!(G && G.ch === 8)) return;
  const n = ['lsd', 'shroom', 'dmt'].filter(k => G.flags['v_' + k]).length;
  if (G.flags.beat8) return;
  tripOverlay(n >= 3 ? 'all' : tripStyle(), tick, 1);
}

// ================= scenes =================
function drawConvertible(x, y, t, dawn) {
  R(x - 2, y - 20, 70, 14, OUT); R(x - 1, y - 19, 68, 12, '#7a2aa8'); R(x - 1, y - 19, 68, 3, '#a84ad8'); R(x + 30, y - 18, 10, 2, '#ffe14a');
  R(x + 14, y - 30, 2, 12, '#c8e8ff'); alpha(0.4, () => R(x + 15, y - 30, 8, 11, '#c8e8ff'));
  drawChar('manny', 'right', 0, x + 20, y - 40); drawChar('puf', 'right', 0, x + 36, y - 40);
  R(x - 1, y - 19, 68, 4, '#7a2aa8');
  R(x + 64, y - 16, 4, 3, dawn ? '#fff6c0' : '#fffae0'); if (!dawn) alpha(0.2, () => { ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.moveTo(x + 68, y - 16); ctx.lineTo(x + 160, y - 30); ctx.lineTo(x + 160, y); ctx.fill(); });
  for (const wx of [12, 52]) { R(x + wx - 7, y - 9, 14, 14, OUT); R(x + wx - 6, y - 8, 12, 12, '#1a1a1a'); const a = t / 3 + wx; R(x + wx - 1 + Math.round(Math.cos(a) * 3), y - 3 + Math.round(Math.sin(a) * 3), 3, 3, '#c8c8d0'); }
}
function desertScene(v, dawn) {
  return t => {
    v.scroll = (v.scroll || 0) + v.speed;
    ctx.save(); ctx.translate(0, -38);
    bands(0, 0, W, 120, dawn ? ['#2a2a6a', '#c86a8a', '#ffb07a', '#ffe0a0'] : ['#05031a', '#1a0a3a', '#4a1a5a'], 14);
    R(0, 0, W, 40, dawn ? '#2a2a6a' : '#05031a');
    if (!dawn) for (let i = 0; i < 50; i++) R(hash(i, 3) % W, hash(i, 5) % 90 + 38, 1, 1, (t + i * 9) % 70 < 50 ? '#fff' : '#6a6aa0');
    else disc(260, v.sun || 110, 16, '#fff4c0');
    // Vegas glow on the horizon
    const gx = v.glowX === undefined ? 250 : v.glowX;
    alpha(dawn ? 0.15 : 0.35, () => disc(gx, 112, 50, '#ff5fae')); for (let i = 0; i < 8; i++) R(gx - 30 + i * 8, 112 - 10 - hash(i, 1) % 22, 5, 30, dawn ? '#3a2a4a' : '#1a0f2e');
    if (!dawn) for (let i = 0; i < 8; i++) if ((t + i * 11) % 30 < 20) R(gx - 28 + i * 8, 100 - hash(i, 1) % 18, 1, 1, ['#ff5fae', '#ffe14a', '#36d6c3'][i % 3]);
    R(0, 112, W, 20, dawn ? '#c8885a' : '#3a2a3a');
    for (let i = -1; i < 9; i++) { const x = i * 46 - (v.scroll * 0.5) % 46; R(x + 20, 96, 4, 20, dawn ? '#3a6a3a' : '#1a2a1a'); R(x + 14, 102, 6, 3, dawn ? '#3a6a3a' : '#1a2a1a'); R(x + 14, 96, 3, 7, dawn ? '#3a6a3a' : '#1a2a1a'); R(x + 24, 99, 6, 3, dawn ? '#3a6a3a' : '#1a2a1a'); R(x + 27, 93, 3, 8, dawn ? '#3a6a3a' : '#1a2a1a'); }
    R(0, 132, W, 30, '#2a2a34'); for (let x = -40; x < W + 40; x += 40) R(x - (v.scroll % 40), 146, 20, 2, '#ffe14a');
    R(0, 162, W, 18, dawn ? '#a8784a' : '#2a1e2a');
    drawConvertible(v.x, 158, t, dawn);
    ctx.restore();
    R(0, 142, W, 38, dawn ? '#a8784a' : '#2a1e2a');
    if (v.trip) tripOverlay(v.trip, t, 0.8);
  };
}
async function vegasIntro() {
  setTheme(8); fadeA = 1; letterbox = 1; setSong(null);
  scene(() => R(0, 0, W, H, '#000'));
  await wait(20);
  await card('A bonus episode.\n\nThis happened seven years before 12/11, back when Pufinton still thought the worst thing that could happen to a man was a bad trip.', 'THE HIGHER POWER');
  await caption('THE MOJAVE DESERT.  2:40 AM.\nSEVEN YEARS BEFORE THE BAN.', 120);
  const v = { x: -90, speed: 4 };
  scene(desertScene(v, false));
  setSong('drive', -3);
  await fadeTo(0, 30);
  await tween(v, { x: 110 }, 90);
  await talk([['PUFINTON', 'Somewhere past the last gas station, the sky started breathing. That was the first sign.'], ['PUFINTON', 'The second sign was my attorney, Manny Ruiz, steering with his knees and reading a menu from a restaurant that closed in 1986.'], ['MANNY', 'Relax. I am a licensed professional. Mostly licensed. Licensed in spirit.'], ['PUFINTON', 'BLAZE MONTHLY gave me three hundred dollars and a press badge to cover something called the HIGHER POWER EXPO.'], ['PUFINTON', 'Manny gave me nothing but a warning: the whole Strip had gone sideways. Some guru named Saint Lucent was handing out little paper squares with his face on them.'], ['MANNY', 'Everyone on the Strip took one. The dealers. The cops. A pigeon, allegedly. We are walking into a city that is tripping, Puf.'], ['PUFINTON', 'So what is the plan?'], ['MANNY', 'The plan is we are journalists. We observe. We do NOT participate.'], 'Manny tosses a sandwich bag of something glittering into the glove box and winks.']);
  v.trip = 'lsd';
  await wait(80);
  await talk([['PUFINTON', 'Manny. Why is the road humming?'], ['MANNY', 'That is the Higher Power, my client. It found us early.']]);
  await fadeTo(1, 30);
  letterbox = 0; SC = null;
}
async function visionScene(id) {
  const prevSong = 'world';
  await fadeTo(1, 20);
  letterbox = 1; _setSong('trip', 0);
  if (id === 'lsd') {
    scene(t => {
      R(0, 0, W, H, '#0a0414');
      const pal = ['#ff3a4a', '#ff8a3a', '#ffe14a', '#4ac84a', '#36d6c3', '#5a6aff', '#c040ff'];
      ctx.save(); ctx.translate(W / 2, H / 2);
      for (let r = 6; r > 0; r--) for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6 + t / (60 + r * 10) * (r % 2 ? 1 : -1)); ctx.fillStyle = pal[(i + r + (t >> 4)) % 7]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 22, -r * 6); ctx.lineTo(r * 22, r * 6); ctx.fill(); ctx.restore(); }
      ctx.restore();
      disc(W / 2, H / 2, 30, OUT); drawPortraitBig('puf', W / 2 - 28, H / 2 - 28, 1.15);
    });
    await fadeTo(0, 30);
    await talk(['You lean over the fountain. The water looks back at you and keeps looking.', ['PUFINTON', 'The colors have sounds. Red is a trumpet. Green is somebody laughing in another room.'], ['PUFINTON', 'I can see every color the fountain has ever been. Every coin anybody ever threw in. Every wish.'], ['MANNY', 'Puf. Puf! You have been staring at a puddle for forty-five minutes.'], ['PUFINTON', 'It is not a puddle, Manny. It is a KALEIDOSCOPE.'], 'PUFINTON learned KALEIDOSCOPE! It hits every enemy and can daze them.']);
  } else if (id === 'shroom') {
    scene(t => {
      bands(0, 0, W, H, ['#0a1a10', '#1a3a20', '#3a1a4a'], 12);
      const G0 = 124; R(0, G0, W, H - G0, '#1a2a14');
      for (let i = 0; i < 9; i++) { const x = 10 + i * 36, hh = 30 + (hash(i, 3) % 50), br = Math.sin(t / 30 + i) * 3; R(x + 12, G0 - hh, 8, hh, '#e8e0d0'); disc(x + 16, G0 - hh, 18 + br, OUT); disc(x + 16, G0 - hh, 17 + br, ['#c8323a', '#b88aff', '#ff8a3a'][i % 3]); for (let k = 0; k < 4; k++) disc(x + 6 + k * 7, G0 - hh - 6 + (k % 2) * 6, 2, '#f8f4ec'); }
      for (let i = 0; i < 30; i++) alpha(0.6, () => R(hash(i, 1) % W + Math.sin(t / 30 + i) * 8, (H - (t * 0.5 + hash(i, 2)) % H), 2, 2, i % 2 ? '#c8ff8a' : '#e0b0ff'));
      drawChar('puf', 'up', 0, W / 2 - 16, 74, 2);
    });
    await fadeTo(0, 30);
    await talk(['Behind the chapel parking lot, the desert scrub has grown into a forest. Mushrooms taller than streetlights.', ['PUFINTON', 'Manny. The ground is breathing. It breathes in when I breathe out.'], ['MANNY', 'That is called a relationship.'], ['PUFINTON', 'Everything is connected under here. The cactus, the casino, the guy selling water bottles. It is all one big root.'], ['PUFINTON', 'I think the desert likes me, man. I think it is trying to heal me.'], 'PUFINTON learned SPORE BLOOM! It heals the whole crew.']);
  } else {
    scene(t => {
      R(0, 0, W, H, '#03020c');
      ctx.save(); ctx.translate(W / 2, H / 2);
      const pal = ['#8a7aff', '#36d6c3', '#ff5fae', '#ffe14a'];
      for (let r = 0; r < 14; r++) { const rad = ((r * 18 + t * 2.2) % 260); ctx.strokeStyle = pal[r % 4]; ctx.lineWidth = 1 + rad / 80; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3 + r * 0.2 + t / 90; const px = Math.cos(a) * rad, py = Math.sin(a) * rad; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
      ctx.restore();
      for (let i = 0; i < 3; i++) { const a = t / 25 + i * 2.1; drawBeast('elf', W / 2 + Math.cos(a) * 80 - 20, H / 2 + Math.sin(a) * 40 - 24, 40, t + i * 30); }
    });
    await fadeTo(0, 30);
    await talk(['Inside the chapel, the ceiling opens like a zipper. Pufinton falls up through it.', ['PUFINTON', 'There is a room past the ceiling. Past every ceiling.'], ['PUFINTON', 'Little beings made of light are waiting in there. They are so happy to see me. Like I am late to my own birthday party.'], ['PUFINTON', 'One of them hands me a gift. It is a shape that does not exist. It is the best present I ever got.'], 'Twelve minutes later, Pufinton is lying on a pew. The chapel organist is playing Sweet Caroline.', ['MANNY', 'You were gone for twelve minutes and you came back with a whole personality.'], 'PUFINTON learned BREAKTHROUGH! A huge hit on one enemy.']);
  }
  await fadeTo(1, 25);
  letterbox = 0; SC = null; state = 'world';
  await fadeTo(0, 25);
}
// ================= ending =================
async function vegasEnding() {
  G.flags.vegasDone = true; save();
  await fadeTo(1, 40);
  letterbox = 1;
  await card('By sunrise, the Higher Power Expo was over. Saint Lucent was in a holding cell, telling the night shift about the true nature of light.\n\nThe Strip slowly came down. Dealers squinted at their cards. The pigeon went back to being a pigeon.', 'COMEDOWN');
  const v = { x: 100, speed: 3, sun: 120, glowX: 280 };
  scene(desertScene(v, true));
  _setSong('end', -3);
  await fadeTo(0, 40);
  tween(v, { sun: 60 }, 300); tween(v, { glowX: 360 }, 300);
  await talk([['MANNY', 'You know what you are going to write?'], ['PUFINTON', 'Two thousand words on how the Higher Power was a guy in a bathrobe.'], ['PUFINTON', 'And maybe two thousand more on how I kind of miss him already.'], ['MANNY', 'Explain.'], ['PUFINTON', 'The colors that had sounds. The desert that breathed with me. The room past the ceiling where something was waiting with a present.'], ['PUFINTON', 'Twists and turns, man. LSD, mushrooms, DMT. Every one of them took me somewhere I could not have walked.'], ['PUFINTON', 'But I would not want to live there. You go, you look, you come home. That is the whole trip.'], ['MANNY', 'As your attorney, that is the most responsible thing you have ever said.'], ['PUFINTON', 'Don\'t tell anybody.']]);
  await fadeTo(1, 40);
  SC = null;
  await card('Pufinton never did find a higher power in Las Vegas.\n\nHe found a desert sunrise, a terrible motel, and a friend who would drive four hundred miles of desert with him at two in the morning. That was close enough.', 'THE HIGHER POWER');
  await card('Seven years later, on 12/11, everything Pufinton loved became a federal crime.\n\nBut that is another trip.');
  await card(`Party LV ${G.lv}.\n\nThanks for playing the bonus episode.`, 'THE END');
  letterbox = 0;
  await title();
}
// ================= starting the episode =================
function freshVegas() {
  const g = freshGame();
  Object.assign(g, { ep: 'vegas', ch: 8, lv: 6, cash: 60, members: { puf: { chill: 0, haze: 0 } } });
  g.inv = { chips: 3, burrito: 2, gumbo: 1, drink: 3, tea: 1, drops: 2, brew: 1, papers: 2 };
  g.flags.duo = true;
  return g;
}
async function startVegas() {
  G = freshVegas();
  const st = stats('puf'); G.members.puf = { chill: st.maxChill, haze: st.maxHaze };
  loadChapter(8);
  pl.tx = CH.start[0]; pl.ty = CH.start[1]; pl.dir = CH.start[2]; pl.moving = false; pl.prog = 0; resetTrail();
  await vegasIntro();
  state = 'world'; setSong('world');
  ui.banner = { a: 0, title: 'LAS VEGAS', sub: 'THE HIGHER POWER' };
  await fadeTo(0, 30);
  tween(ui.banner, { a: 1 }, 20).then(() => wait(120)).then(() => tween(ui.banner, { a: 0 }, 30));
  await wait(20);
  await talk(CH.arrive);
  save();
}
function readVegasSave() { try { const s = localStorage.getItem(VEGAS_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
