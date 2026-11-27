/* 12/11 — a stoner's road trip RPG. Game Boy style, 4 shades, 160x144. */
(() => {
  'use strict';
  const TEST = !!window.__TEST_1211;

  // ================= palettes & canvas =================
  const PALS = {
    1: ['#1B1033', '#8A2B6D', '#2FB5A5', '#F6E7C1'], // Florida: night, neon pink, teal, sand
    2: ['#1F0E0A', '#8C3A22', '#D27A45', '#F3DCC0'], // Alabama: clay red
    3: ['#0F1A10', '#3F5A2A', '#8AA04A', '#E2E6C0'], // Mississippi: muddy green
    4: ['#0B1612', '#1F4A3A', '#5F9A6A', '#D4EAD0'], // Arkansas: deep forest
    5: ['#1E120A', '#7A4320', '#D9913A', '#F7E2B8'], // Oklahoma: dusty orange
    6: ['#16161C', '#4C4F5C', '#C9A74A', '#EFE6C8'], // Kansas: wheat under storm grey
    7: ['#0E1A2B', '#3A6EA8', '#9CC7E8', '#F4F8FB'], // Colorado: snow and sky
    shop: ['#140A1E', '#8B2FC9', '#3FE08A', '#F4E9FF'] // Da Shop: blacklight purple and neon green
  };
  let PAL = PALS[1], palId = 1;
  function setPal(id) { PAL = PALS[id]; palId = id; }

  const W = 160, H = 144, S = 4;
  const cv = document.getElementById('screen');
  cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext('2d');
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const FAM = '"Press Start 2P", monospace';
  function R(x, y, w, h, c) { ctx.fillStyle = PAL[c]; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function txt(s, x, y, c = 0, size = 8) { ctx.fillStyle = PAL[c]; ctx.font = size + 'px ' + FAM; ctx.textBaseline = 'top'; ctx.fillText(s, x, y); }
  // 3x5 pixel font for tiny signs
  const MINI = { D: '110101101101110', A: '010101111101101', S: '011100010001110', H: '101101111101101', O: '010101101101010', P: '110101110100100' };
  function mini(s, x, y, c) {
    [...s].forEach((ch, i) => { const g = MINI[ch]; if (!g) return; for (let k = 0; k < 15; k++) if (g[k] === '1') R(x + i * 4 + (k % 3), y + 1 + Math.floor(k / 3), 1, 1, c); });
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0);

  // ================= characters =================
  const HATS = {
    beanie: { d: ['.....OOOOOO.....', '....OHHHHHHO....', '...OHHHHHHHHO...', '...OHHHHHHHHO...'], s: ['......OOOOO.....', '.....OHHHHHO....', '....OHHHHHHHO...', '....OHHHHHHHO...'] },
    cap: { d: ['................', '.....OOOOOO.....', '....OHHHHHHO....', '..OHHHHHHHHHHO..'], s: ['................', '......OOOOO.....', '.....OHHHHHO....', '....OHHHHHHHHHO.'] },
    afro: { d: ['....OOOOOOOO....', '...OHHHHHHHHO...', '..OHHHHHHHHHHO..', '..OHHHHHHHHHHO..'], s: ['.....OOOOOOO....', '....OHHHHHHHO...', '...OHHHHHHHHO...', '...OHHHHHHHHO...'] },
    bucket: { d: ['................', '....OOOOOOOO....', '....OHHHHHHO....', '..OHHHHHHHHHHO..'], s: ['................', '.....OOOOOOO....', '.....OHHHHHO....', '...OHHHHHHHHHO..'] },
    hair: { d: ['................', '................', '....OOOOOOOO....', '...OHHHHHHHHO...'], s: ['................', '................', '.....OOOOOOO....', '....OHHHHHHHO...'] }
  };
  const m4 = (H, S, M, C, A, L, face = 'eyes', hat = 'cap') => ({ hat, face, map: { O: 0, H, S, G: 0, M, C, A, L, F: 0 } });
  const LOOKS = {
    puf: m4(1, 3, 1, 2, 0, 1, 'shades', 'beanie'),
    mango: m4(0, 1, 0, 3, 1, 2, 'eyes', 'afro'),
    kenny: m4(2, 3, 1, 1, 3, 0, 'eyes', 'bucket'),
    dot: m4(1, 3, 1, 1, 2, 2, 'eyes', 'cap'),
    lurleen: m4(2, 3, 1, 2, 3, 1, 'eyes', 'afro'),
    jean: m4(1, 1, 0, 2, 3, 0, 'eyes', 'bucket'),
    earl: m4(2, 3, 3, 1, 2, 0, 'eyes', 'cap'),
    wren: m4(2, 3, 3, 0, 2, 1, 'eyes', 'beanie'),
    moss: m4(1, 3, 1, 2, 0, 1, 'eyes', 'bucket'),
    strike: m4(0, 1, 0, 3, 1, 0, 'eyes', 'hair'),
    dee: m4(1, 3, 1, 3, 1, 2, 'eyes', 'afro'),
    pops: m4(3, 1, 3, 2, 1, 1, 'eyes', 'bucket'),
    june: m4(1, 3, 1, 2, 3, 1, 'eyes', 'hair'),
    rosa: m4(0, 1, 0, 2, 3, 1, 'eyes', 'hair'),
    trooper: m4(0, 3, 3, 2, 3, 0, 'eyes', 'cap'),
    crane: m4(0, 3, 0, 0, 3, 0, 'shades', 'cap'),
    hollis: m4(1, 3, 1, 2, 3, 0, 'shades', 'cap'),
    marlowe: m4(3, 3, 0, 3, 0, 0, 'eyes', 'cap'),
    agent: m4(0, 3, 3, 1, 0, 0, 'shades', 'hair'),
    voss: m4(1, 3, 0, 0, 1, 0, 'shades', 'hair'),
    kask: m4(0, 3, 1, 0, 1, 0, 'eyes', 'cap'),
    plug: m4(2, 1, 0, 1, 2, 0, 'shades', 'beanie'),
    lefty: m4(0, 3, 1, 2, 3, 1, 'eyes', 'afro')
  };
  function charRows(look, dir, frame) {
    const L = LOOKS[look], hat = HATS[L.hat];
    const feetD = frame ? '...FFF....FFF...' : '....FFF..FFF....';
    const feetS = frame ? '....FFF...FFF...' : '.....FFF.FFF....';
    if (dir === 'down') return ['................', ...hat.d, '...OSSSSSSSSO...', L.face === 'shades' ? '...OSGGGGGGSO...' : '...OSOSSSSOSO...', '...OSSSSSSSSO...', '....OSSMMSSO....', '.....OSSSSO.....', '....OCCCCCCO....', '...OCCCACCCCO...', '..OSCCCCCCCCSO..', '...OCCCCCCCCO...', '....OLLOOLLO....', feetD];
    if (dir === 'up') return ['................', ...hat.d, '...OHHHHHHHHO...', '...OHHHHHHHHO...', '...OSSSSSSSSO...', '....OSSSSSSO....', '.....OSSSSO.....', '....OCCCCCCO....', '...OCCCCCCCCO...', '..OSCCCCCCCCSO..', '...OCCCCCCCCO...', '....OLLOOLLO....', feetD];
    return ['................', ...hat.s, '....OHSSSSSSO...', L.face === 'shades' ? '....OSSSGGGGO...' : '....OSSSSSOSO...', '....OSSSSSSSO...', '.....OSSSMMO....', '......OSSSO.....', '.....OCCCCCO....', '....OCCCCCCCO...', '....OCCCCSCCO...', '.....OCCCCCO....', '.....OLLOLLO....', feetS];
  }
  const sprCache = new Map();
  function getChar(look, dir, frame) {
    const d = dir === 'left' || dir === 'right' ? 'side' : dir;
    const key = palId + look + d + frame;
    if (sprCache.has(key)) return sprCache.get(key);
    const rows = charRows(look, d, frame);
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d'); const map = LOOKS[look].map;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const ch = rows[y][x]; if (ch === '.') continue;
      g.fillStyle = PAL[map[ch]]; g.fillRect(x, y, 1, 1);
    }
    sprCache.set(key, c); return c;
  }
  function drawChar(look, dir, frame, x, y, scale = 1) {
    const img = getChar(look, dir, frame);
    if (dir === 'left') { ctx.save(); ctx.translate(Math.round(x) + 16 * scale, Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, 16 * scale, 16 * scale); ctx.restore(); }
    else ctx.drawImage(img, Math.round(x), Math.round(y), 16 * scale, 16 * scale);
  }

  // ================= game data =================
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
    cone: { name: 'PRE-ROLL CONE', price: 6, cat: 'WRAPS', icon: 'cone', craft: true, desc: 'Already shaped. Easier JOINT roll, no spreading.' },
    hemp: { name: 'HEMP WRAP', price: 8, cat: 'WRAPS', icon: 'wrap', craft: true, desc: 'Thick and slow. ROLL IT UP for a BLUNT (ultimate).' },
    spoon: { name: 'SPOON PIPE', price: 25, cat: 'PIPES', icon: 'spoon', key: true, desc: 'Glass spoon pipe. Lets you PACK IT for a PACKED BOWL.' },
    bong: { name: 'GLASS BONG', price: 60, cat: 'PIPES', icon: 'bong', key: true, desc: 'Two feet of glass. PACK IT for a PACKED BONG (ultimate).' },
    screens: { name: 'PIPE SCREENS', price: 3, cat: 'PIPES', icon: 'screen', craft: true, desc: 'Every pack uses one screen.' },
    mango: { name: 'MANGO JUICE', price: 8, cat: 'E-JUICE', icon: 'juice', hazePct: 0.5, desc: 'Mango e-juice. Restores 50% HAZE.' },
    mint: { name: 'MINT ICE', price: 14, cat: 'E-JUICE', icon: 'juice2', hazePct: 1, cureDry: true, desc: 'Ice cold. Full HAZE and cures COTTONMOUTH.' },
    chaser: { name: 'CLOUD CHASER', price: 30, cat: 'E-JUICE', icon: 'chaser', ult: 'hurricane', desc: 'Competition juice. Powers the HAZE HURRICANE ultimate.' },
    grinder: { name: 'GOLD GRINDER', price: 90, cat: 'SPECIALS', icon: 'grinder', key: true, perk: 'hit', desc: '24 karat. Whole crew +2 HIT. Grinding is easier.' },
    lighter: { name: 'LUCKY LIGHTER', price: 50, cat: 'SPECIALS', icon: 'lighter', key: true, perk: 'luck', desc: 'Never fails. Crew +3 LUCK. Bigger sweet spots.' },
    bomb: { name: 'SMOKE BOMB', price: 14, cat: 'SPECIALS', icon: 'bomb', bomb: true, desc: 'Battle only. Dazes every enemy for a turn.' },
    munchie: { name: 'MUNCHIE BOX', price: 45, cat: 'SPECIALS', icon: 'box', party: 1, cureAll: true, desc: 'Snacks for days. Full CHILL for the whole crew, cures all.' },
    // ---- crafted in the mini-games ----
    joint: { name: 'JOINT', cat: 'CRAFTED', icon: 'joint', hazePct: 0.6, hotAdd: 30, desc: '+60% HAZE. In a fight, +30 HOTBOX.' },
    bowl: { name: 'PACKED BOWL', cat: 'CRAFTED', icon: 'bowl', hazePct: 0.6, hotAdd: 30, cureDry: true, desc: '+60% HAZE, cures COTTONMOUTH. In a fight, +30 HOTBOX.' },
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
    // ---- ULTIMATES: need a full HOTBOX plus the crafted item ----
    cross: { name: 'MIGHTY CROSS', full: 'MIGHTY CROSS JOINT', hot: true, ult: 'cross', anim: 'cross', tgt: 'all', power: 3, stun: 1, text: 'sparks up the MIGHTY CROSS JOINT!' },
    bongrip: { name: 'GODLY BONG RIP', full: 'GODLY BONG RIP', hot: true, ult: 'packed', anim: 'bong', tgt: 'all', power: 1.8, heal: true, text: 'takes a GODLY BONG RIP!' },
    blunt: { name: 'BLUNT FORCE', full: 'BLUNT FORCE', hot: true, ult: 'blunt', anim: 'blunt', tgt: 'enemy', power: 4.8, text: 'swings the BLUNT FORCE!' },
    hurricane: { name: 'HAZE HURRICANE', full: 'HAZE HURRICANE', hot: true, ult: 'chaser', anim: 'hurricane', tgt: 'all', power: 0.95, hits: 6, text: 'whips up a HAZE HURRICANE!' }
  };
  const ULTS = ['cross', 'bongrip', 'blunt', 'hurricane'];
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
      async intro() {
        await card('6:00 AM. THC and THCa are now federally illegal.\n\nEvery state is falling in line, except one: Colorado.', '12/11');
        await card('Palmetto Key, Florida. The smoke shop where McDaniels works gets raided before sunrise.\n\nHis friends call him Pufinton. He is 31, broke, and done hiding.');
      },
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
        await talk([['WREN', 'Oh. You found the cave. That means they could too.'], ['WREN', "I'm Wren. I run the network. Every text you've been getting? Me."], ['WREN', 'The Line is real. An old mountain pass in southern Colorado. The ban stops there. The Task Force stops there.'], ['WREN', 'But something is wrong. The Task Force keeps knowing where you will be before you get there.'], ['WREN', 'Someone in the network is talking. I am coming with you until I figure out who.']]);
        await join('wren', 'WREN joined the crew! BRAINS. JAM SIGNAL stops drones cold.');
        await talk([['WREN', 'The Warden Drone guards the west ridge. LV 10, and bring eye drops for cottonmouth.']]);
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
        first: [['DEE', 'Voss came into my diner last week asking about a guy in a beanie and sunglasses. Funny, huh?'], ['DEE', 'Here. On the house. You look like you have been driving a long time.']],
        lines: ['Undercover cops bump into you and your snacks are gone. Watch your pockets.', 'Voss changes his whole look mid-conversation. Weirdest man I ever served.', 'Strike has been nervous lately. Jumps every time his phone buzzes.'] },
      boss: { x: 2, y: 10, look: 'voss', name: 'VOSS', foes: ['voss'],
        block: [['VOSS', 'Just a guy waiting for a bus. Move along.']],
        pre: [['VOSS', 'Pufinton. Right on time. Thanks to your friend.'], ['WREN', 'Your friend?'], ['VOSS', 'Ask him.']],
        post: [] },
      tiles: { L: 'STRIKE LANES. Half the neon pins still light up.', D: 'Strike Lanes. CLOSED, says the sign. The back door says otherwise.', '#': 'Strike Lanes.', o: 'An old oil pump, nodding at nothing.', S: 'HISTORIC ROUTE 66.' },
      async intro() { await card('OKLAHOMA. Route 66.\n\nDust, wind, and a bowling alley that should have closed years ago.', 'CHAPTER 5'); },
      arrive: [['BURNER', 'WREN: Strike Lanes, off 66. Strike is network. Should be safe.']],
      async meet() {
        await talk([['STRIKE', 'Pufinton! Man, I have been following your whole trip. Everybody has.'], ['STRIKE', 'Lanes are closed but the back room is open. Always is.'], ['STRIKE', 'Agent Voss is camped at the west edge of town. Undercover. Real slippery.'], ['STRIKE', 'Let me roll with you. I hit hard and I hit fast.']]);
        await join('strike', 'STRIKE joined the crew! SNEAK. GRINDERS hit twice. PICKPOCKET steals items.');
        await talk([['WREN', '...'], ['STRIKE', 'Get to LV 12 before Voss. He reads people.']]);
      },
      async afterBoss() {
        await talk([['VOSS', 'You think you won? I knew your whole route.'], ['WREN', 'Strike. It was you.'], ['STRIKE', "They were going to take the alley. My dad's alley. They said if I just told them where you were headed..."], ['STRIKE', 'I am sorry, Puf. I am so sorry.']]);
        await say('What does Pufinton do?', null, true);
        const i = await menu(['FORGIVE', 'KICK OUT'], { x: 84, y: 6, w: 72, noBack: true });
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
        await talk([['POPS', 'LV 14 before we tangle with that thing.']]);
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
      tiles: { C: "Rosa's ranger cabin. Smoke curls out of the chimney.", D: "Rosa's ranger cabin.", '^': 'The Rockies. Cold, quiet and enormous.', S: 'WELCOME TO COLORFUL COLORADO.' },
      async intro() { await card('COLORADO. The Line.\n\nNo van. Not much money. One mountain pass between the crew and the last sanctuary.', 'CHAPTER 7'); },
      arrive: [['BURNER', 'UNKNOWN: Ranger cabin, halfway up the trail. Ask for Rosa. Last smoke spot before the Line.']],
      async meet() {
        await talk([['ROSA', 'You made it. Do you know how many people are rooting for you right now?'], ['ROSA', 'Commander Vera Kask is at the Line herself. She believes this ban is saving people. She will not just step aside.'], ['ROSA', 'Rest. Eat. When you are ready, the pass is up the trail. Get to LV 16 if you can.']]);
      },
      tips: ['Kask switches tactics like Crane did. Watch her strain.', 'When she gives the ARREST ORDER, her next hit is huge. Smoke Screen.', 'Halfway through, she stops holding back. She gets a lot faster.', 'One last rare strain grows up here in the snow.']
    }
  };
  const SESSION_LINES = {
    dot: 'Dot tells a story about a trucker, a goat and a weigh station in 1994. Nobody believes it.',
    jean: 'Jean passes around a bowl of gumbo that tastes like a hug.',
    wren: 'Wren finally closes her laptop and laughs at something.',
    strike: 'Strike teaches everyone how to throw a bowling ball with a curve.',
    pops: 'Pops tells the crew about 1974. It sounds about the same as now.'
  };

  // ================= state =================
  let G = null, CH = CHAPTERS[1], map = [];
  const pl = { tx: 6, ty: 19, dir: 'up', moving: false, prog: 0, frame: 0 };
  const SAVE_KEY = '1211-save-v2';
  function freshGame() {
    return { ch: 1, lv: 1, xp: 0, cash: 10, inv: { chips: 2, burrito: 0, gumbo: 0, drink: 1, tea: 0, drops: 0, brew: 0 }, keys: {}, party: ['puf'], members: { puf: { chill: 30, haze: 10 } }, flags: {}, safe: 0, bonus: 0 };
  }
  function stats(id) {
    const c = CREW[id], L = G.lv - 1, b = c.base, g = c.grow;
    const K = G.keys || {};
    return { maxChill: b[0] + g[0] * L, maxHaze: b[1] + g[1] * L + G.bonus * 2, hit: b[2] + g[2] * L + (K.grinder ? 2 : 0), guard: b[3] + g[3] * L, spd: b[4] + g[4] * L, luck: b[5] + g[5] * L + G.bonus + (K.lighter ? 3 : 0) };
  }
  const hasKey = k => !!(G.keys && G.keys[k]);
  function activeIds() { return G.party.slice(0, 3); }
  function skillsOf(id, inBattle) {
    const list = CREW[id].skills.filter(([k, lv, flag]) => G.lv >= lv && (!flag || G.flags[flag])).map(([k]) => Object.assign({ id: k }, SKILLS[k]));
    if (inBattle && B && B.hot >= 100) {
      if (id === 'puf') list.push(Object.assign({ id: 'dragon' }, SKILLS.dragon));
      ULTS.forEach(k => { if (G.inv[SKILLS[k].ult] > 0) list.push(Object.assign({ id: k }, SKILLS[k])); });
    }
    return list;
  }
  async function join(id, text) {
    G.party.push(id);
    const st = stats(id); G.members[id] = { chill: st.maxChill, haze: st.maxHaze };
    sfx('level'); await say(text);
    if (G.party.length === 4) await say('More crew than fit in a fight! Press START, then ORDER, to pick who fights next to Pufinton.');
  }
  function buildMap(n) {
    const C = CHAPTERS[n];
    const m = [...Array(C.h)].map(() => Array(C.w).fill('.'));
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (hash(x + n * 7, y) % 4 === 0) m[y][x] = ',';
    const s = (x, y, t) => { if (m[y] && x >= 0 && x < C.w) m[y][x] = t; };
    const f = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s(x, y, t); };
    f(0, 0, C.w - 1, 0, 'P'); f(0, C.h - 1, C.w - 1, C.h - 1, 'P'); f(0, 0, 0, C.h - 1, 'P'); f(C.w - 1, 0, C.w - 1, C.h - 1, 'P');
    C.build(f, s);
    if (G && G.flags['rare' + n]) for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (m[y][x] === 'r') m[y][x] = 'w';
    const ds = shopSpot(n, m); s(ds[0], ds[1], 'G'); s(ds[0] + 1, ds[1], 'g');
    return m;
  }
  // Da Shop storefront: the open patch of plain ground closest to the chapter start, so it never blocks a path.
  const shopSpots = {};
  function shopSpot(n, m) {
    if (shopSpots[n]) return shopSpots[n];
    const C = CHAPTERS[n], H_ = m.length, W_ = m[0].length;
    const ppl = [C.host, C.npc].filter(Boolean), keep = [[C.start[0], C.start[1]], [C.spot[0], C.spot[1]]];
    const blocked = (x, y, extra) => x < 0 || y < 0 || y >= H_ || x >= W_ || BLOCK.has(m[y][x]) || ppl.some(p => p.x === x && p.y === y) || (extra && extra.some(([a, b]) => a === x && b === y));
    const flood = extra => {
      const seen = new Set([C.start[0] + ',' + C.start[1]]), q = [[C.start[0], C.start[1]]];
      while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && !blocked(nx, ny, extra)) { seen.add(k); q.push([nx, ny]); } } }
      return seen;
    };
    const base = flood(null);
    const rank = t => t === '.' || t === ',' ? 0 : t === 'w' || t === '=' ? 12 : -1;
    let best = null, bd = 1e9;
    for (let y = 1; y < H_ - 2; y++) for (let x = 1; x < W_ - 2; x++) {
      const r1 = rank(m[y][x]), r2 = rank(m[y][x + 1]);
      if (r1 < 0 || r2 < 0 || !base.has(x + ',' + (y + 1)) || rank(m[y + 1][x]) < 0) continue;
      if (keep.some(([a, b]) => (a === x || a === x + 1) && b === y)) continue;
      if ([...ppl, C.boss].some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 3)) continue;
      const d = Math.abs(x - C.start[0]) + Math.abs(y - C.start[1]) + r1 + r2 + (m[y][x] === 'r' || m[y][x + 1] === 'r' ? 99 : 0);
      if (d >= bd) continue;
      const after = flood([[x, y], [x + 1, y]]);
      if (after.size !== base.size - [[x, y], [x + 1, y]].filter(([a, b]) => base.has(a + ',' + b)).length) continue;
      bd = d; best = [x, y];
    }
    return (shopSpots[n] = best || [C.start[0] + 1, C.start[1] - 2]);
  }
  // ---- Da Shop interior (10x9 tiles = exactly one screen) ----
  const SHOP_ROWS = [
    'ZZZZZZZZZZ',
    '11F22F33FY',
    'FFFFFFFFFF',
    '4FFUUUFFFJ',
    '4FFFFFFFFJ',
    'FFFFFFFFFF',
    '55FFFFFFFY',
    'FFFFFFFFFF',
    'ZZZZMZZZZZ'
  ];
  const SHELF_CAT = { 1: 'EDIBLES', 2: 'WRAPS', 3: 'PIPES', 4: 'E-JUICE', 5: 'SPECIALS' };
  const SHOP_NPCS = [
    { kind: 'plug', x: 4, y: 2, look: 'plug', name: 'DA PLUG' },
    { kind: 'lefty', x: 8, y: 4, look: 'lefty', name: 'LEFTY' }
  ];
  let inShop = null; // { map, x, y, dir } of the street outside while we're inside
  function loadChapter(n) { G.ch = n; CH = CHAPTERS[n]; setPal(n); map = buildMap(n); inShop = null; }
  function npcs() {
    if (inShop) return SHOP_NPCS.slice();
    const out = [];
    if (CH.host) out.push(Object.assign({ kind: 'host' }, CH.host));
    if (CH.npc) out.push(Object.assign({ kind: 'npc' }, CH.npc));
    if (CH.boss && !G.flags['beat' + G.ch]) out.push(Object.assign({ kind: 'boss' }, CH.boss));
    return out;
  }
  function npcAt(x, y) { return npcs().find(n => n.x === x && n.y === y); }
  const BLOCK = new Set(['~', 'P', 'f', 'X', '#', 'R', 'N', 'D', 'K', 'k', 'T', 'V', 'W', 'm', 'S', '^', 'o', 'Q', 'b', 'h', 'L', 'O', 'C', 'G', 'g', 'Z', '1', '2', '3', '4', '5', 'U', 'J', 'Y']);
  function walkable(x, y) {
    if (!map[y] || x < 0 || x >= map[y].length) return false;
    if (BLOCK.has(map[y][x])) return false;
    return !npcAt(x, y);
  }
  function save() {
    const pos = inShop ? { x: inShop.x, y: inShop.y, dir: inShop.dir } : { x: pl.tx, y: pl.ty, dir: pl.dir };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ G, pos })); return true; } catch (e) { return false; }
  }
  function readSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function applyState(data) {
    G = data.G; G.keys = G.keys || {}; loadChapter(G.ch);
    pl.tx = data.pos.x; pl.ty = data.pos.y; pl.dir = data.pos.dir || 'down'; pl.moving = false; pl.prog = 0;
  }

  // ================= tiles =================
  function drawTile(t, x, y, tx, ty) {
    const h = hash(tx, ty), f = tick;
    const ground = () => { R(x, y, 16, 16, 3); R(x + (h % 13) + 1, y + ((h >> 4) % 13) + 1, 1, 1, 2); R(x + ((h >> 8) % 12) + 2, y + ((h >> 12) % 12) + 2, 1, 1, 1); };
    const water = () => { R(x, y, 16, 16, 0); const o = ((f >> 4) + h) % 8; R(x + o, y + 4, 5, 1, 2); R(x + ((o + 6) % 12), y + 11, 4, 1, 2); if ((h >> 3) % 5 === 0 && (f >> 5) % 2) R(x + 7, y + 8, 1, 1, 1); };
    switch (t) {
      case '.': ground(); break;
      case ',': ground(); { const a = h % 9 + 2, b = (h >> 5) % 8 + 4; R(x + a, y + b, 1, 3, 2); R(x + a + 2, y + b, 1, 3, 2); R(x + a + 1, y + b + 1, 1, 2, 2); } break;
      case 'w': case 'r': {
        R(x, y, 16, 16, 2);
        const sw = ((f >> 5) + tx) % 2;
        for (let i = 0; i < 4; i++) { const bx = x + 1 + i * 4 + sw * ((i % 2) ? 1 : 0), by = y + 3 + (i % 2) * 3; R(bx, by, 1, 10, 0); R(bx + 1, by - 2, 1, 4, 0); }
        R(x, y + 15, 16, 1, 0);
        if (t === 'r' && (f >> 4) % 2) { R(x + 7, y + 4, 1, 5, 3); R(x + 5, y + 6, 5, 1, 3); }
      } break;
      case '~': water(); break;
      case 'B': water(); R(x + 2, y, 12, 16, 1); for (let i = 0; i < 16; i += 4) R(x + 2, y + i, 12, 1, 0); R(x + 1, y, 1, 16, 3); R(x + 14, y, 1, 16, 3); break;
      case '=': R(x, y, 16, 16, 1); R(x + (h % 12) + 2, y + ((h >> 6) % 12) + 2, 1, 1, 0); R(x + ((h >> 9) % 12) + 2, y + ((h >> 3) % 12) + 2, 1, 1, 3); break;
      case 'E': R(x, y, 16, 16, 1); if ((f >> 4) % 2) { R(x + 6, y + 4, 4, 1, 3); R(x + 5, y + 5, 6, 1, 3); R(x + 6, y + 10, 4, 1, 3); R(x + 5, y + 11, 6, 1, 3); } break;
      case 'P':
        ground();
        if (CH.tree === 'palm') {
          R(x + 7, y + 6, 2, 10, 1); R(x + 7, y + 9, 2, 1, 0); R(x + 7, y + 12, 2, 1, 0);
          R(x + 3, y + 2, 10, 3, 2); R(x + 1, y + 4, 5, 2, 2); R(x + 10, y + 4, 5, 2, 2); R(x, y + 6, 3, 1, 2); R(x + 13, y + 6, 3, 1, 2); R(x + 5, y, 6, 2, 2);
          R(x + 3, y + 5, 3, 1, 0); R(x + 10, y + 5, 3, 1, 0); R(x + 7, y + 2, 2, 1, 0);
        } else {
          R(x + 6, y, 4, 4, 0); R(x + 7, y + 1, 2, 3, 2); R(x + 4, y + 3, 8, 5, 0); R(x + 5, y + 4, 6, 3, 2);
          R(x + 2, y + 7, 12, 6, 0); R(x + 3, y + 8, 10, 4, 2); R(x + 7, y + 13, 2, 3, 0);
        }
        break;
      case 'f': ground(); R(x, y + 6, 16, 1, 0); R(x, y + 10, 16, 1, 0); R(x + 2, y + 4, 2, 10, 0); R(x + 10, y + 4, 2, 10, 0); break;
      case 'X': ground(); R(x + 1, y + 1, 14, 15, 0); R(x + 2, y + 2, 12, 13, 3); R(x + 2, y + 10, 12, 2, 1); R(x + 4, y + 4, 8, 4, 2); break;
      case 'R': R(x, y, 16, 16, 1); for (let i = 3; i < 16; i += 4) R(x, y + i, 16, 1, 0); for (let i = (ty % 2) * 4; i < 16; i += 8) R(x + i, y, 1, 16, 0); break;
      case 'N': R(x, y, 16, 16, 0); R(x, y + 6, 16, 3, ((f >> 5) + tx) % 3 ? 2 : 1); R(x, y + 15, 16, 1, 1); break;
      case '#': R(x, y, 16, 16, 0); for (let i = 3; i < 16; i += 5) R(x, y + i, 16, 1, 1); R(x + 4, y + 6, 6, 5, 2); break;
      case 'D': R(x, y, 16, 16, 0); R(x + 3, y + 2, 10, 14, 1); R(x + 5, y + 5, 6, 4, 3); R(x + 6, y + 6, 4, 1, 0); R(x + 6, y + 8, 3, 1, 0); break;
      case 'K': R(x, y, 16, 16, 3); for (let i = (tx % 2); i < 16; i += 3) R(x + i, y, 1, 16, 1); if (ty === 10) for (let i = 0; i < 16; i += 2) R(x + i, y + 13, 1, 3, 0); break;
      case 'k': R(x, y, 16, 16, 0); R(x, y + 8, 16, 2, 1); R(x, y + 13, 16, 1, 1); R(x + 5, y + 1, 4, 4, (f >> 5) % 2 ? 1 : 2); break;
      case 'T': R(x, y, 16, 16, 0); R(x + 2, y + 1, 3, 4, 1); R(x + 11, y + 1, 3, 4, 2); break;
      case 'V': ground(); R(x + 2, y + 2, 14, 11, 0); R(x + 3, y + 3, 13, 9, 2); R(x + 4, y + 4, 5, 4, 0); R(x + 3, y + 9, 13, 1, 1); R(x + 4, y + 11, 5, 5, 0); R(x + 6, y + 13, 1, 1, 3); break;
      case 'W': ground(); R(x, y + 2, 14, 11, 0); R(x, y + 3, 13, 9, 2); R(x + 6, y + 4, 6, 4, 0); R(x, y + 9, 13, 1, 1); R(x + 7, y + 11, 5, 5, 0); R(x + 9, y + 13, 1, 1, 3); break;
      case 'm': ground(); R(x + 7, y + 10, 2, 6, 0); R(x + 2, y + 2, 12, 9, 0); R(x + 3, y + 3, 10, 7, 2); R(x + 5, y + 5, 2, 2, 1); R(x + 10, y + 4, 2, 2, 1); R(x + 8, y + 8, 2, 2, 1); break;
      case 'S': ground(); R(x + 7, y + 9, 2, 7, 0); R(x + 2, y + 3, 12, 7, 0); R(x + 3, y + 4, 10, 5, 1); R(x + 5, y + 6, 6, 1, 3); break;
      case '^': R(x, y, 16, 16, 1); R(x + 2, y + 3, 5, 2, 2); R(x + 9, y + 9, 4, 2, 2); R(x + 4, y + 11, 3, 1, 0); R(x + 11, y + 4, 1, 4, 0); R(x + ((h >> 4) % 12), y + ((h >> 8) % 12), 2, 1, 0); break;
      case ':': R(x, y, 16, 16, 0); R(x + (h % 12) + 2, y + ((h >> 5) % 12) + 2, 1, 1, 1); R(x + ((h >> 9) % 12) + 2, y + ((h >> 2) % 12) + 2, 1, 1, 1); break;
      case 'o': ground(); R(x + 3, y + 5, 10, 9, 0); R(x + 4, y + 6, 8, 7, 1); R(x + 5, y + 7, 3, 2, 2); break;
      case 'Q': R(x, y, 16, 16, 0); R(x, y + 2, 16, 12, 3); { const o = (f >> 3) % 12; R(x, y + 2 + o, 16, 1, 2); } break;
      case 'b': water(); R(x, y + 2, 16, 10, 0); R(x, y + 3, 16, 8, 1); R(x + 4, y + 6, 2, 2, 3); R(x + 10, y + 6, 2, 2, 3); break;
      case 'h': water(); R(x, y + 3, 16, 13, 0); R(x + 1, y + 6, 14, 10, 3); R(x, y + 3, 16, 3, 1); R(x + 5, y + 9, 6, 4, 2); break;
      case 'L': R(x, y, 16, 16, 0); R(x + 6, y + 3, 4, 10, (f >> 5) % 2 && tx % 2 ? 2 : 3); R(x + 7, y + 2, 2, 1, 3); R(x + 6, y + 6, 4, 1, 1); break;
      case 'O': R(x, y, 16, 16, 3); for (let i = 2; i < 16; i += 4) R(x + i, y, 1, 16, 1); R(x, y, 1, 16, 0); R(x + 15, y, 1, 16, 0); if (ty === 8) { R(x, y, 16, 3, 1); R(x, y + 3, 16, 1, 0); } break;
      case 'C': R(x, y, 16, 16, 1); for (let i = 3; i < 16; i += 4) R(x, y + i, 16, 1, 0); R(x + 6, y + 5, 4, 4, 3); break;
      // ---- Da Shop storefront (outside) ----
      case 'G': {
        R(x, y, 16, 16, 0); R(x, y + 6, 16, 1, 1);
        const on = (f >> 4) % 4 !== 0;
        mini('DA', x + 6, y, on ? 3 : 1);
        R(x + 3, y + 7, 10, 9, 1); R(x + 4, y + 8, 8, 8, 2); R(x + 8, y + 8, 1, 8, 0); R(x + 10, y + 12, 1, 2, 0);
        if ((f >> 5) % 2) { R(x + 5, y + 10, 2, 1, 3); }
      } break;
      case 'g': {
        R(x, y, 16, 16, 0); R(x, y + 6, 16, 1, 1);
        mini('SHOP', x, y, (f >> 4) % 4 !== 0 ? 3 : 1);
        R(x + 2, y + 8, 12, 7, 1); R(x + 3, y + 9, 10, 5, 0);
        R(x + 4, y + 10, 2, 3, 2); R(x + 7, y + 11, 2, 2, 3); R(x + 10, y + 10, 2, 3, 2);
        R(x, y + 15, 16, 1, 1);
      } break;
      // ---- Da Shop interior ----
      case 'F': R(x, y, 16, 16, 0); R(x, y, 16, 1, 1); R(x, y, 1, 16, 1); if ((tx + ty) % 2) { R(x + 4, y + 4, 1, 1, 1); R(x + 11, y + 11, 1, 1, 1); } break;
      case 'Z': R(x, y, 16, 16, 1); for (let i = 3; i < 16; i += 5) R(x, y + i, 16, 1, 0); for (let i = (ty % 2) * 5; i < 16; i += 10) R(x + i, y, 1, 16, 0); if (ty === 0) R(x, y + 14, 16, 2, ((f >> 3) + tx) % 9 ? 2 : 3); break;
      case 'M': R(x, y, 16, 16, 0); R(x + 1, y + 2, 14, 12, 2); for (let i = 4; i < 14; i += 3) R(x + 2, y + i, 12, 1, 0); if ((f >> 4) % 2) { R(x + 6, y + 6, 4, 1, 3); R(x + 7, y + 7, 2, 1, 3); } break;
      case '1': case '2': case '3': case '4': case '5': {
        R(x, y, 16, 16, 1); R(x, y + 1, 16, 15, 0); R(x + 1, y + 7, 14, 1, 3); R(x + 1, y + 14, 14, 1, 3);
        const k = +t, a = (tx * 3 + ty) % 2;
        for (let r = 0; r < 2; r++) {
          const yy = y + 2 + r * 7;
          if (k === 1) { R(x + 2, yy + 1, 4, 4, 2); R(x + 7, yy + 2, 3, 3, 3); R(x + 11, yy + 1, 3, 4, a ? 2 : 3); }
          if (k === 2) { for (let i = 0; i < 4; i++) R(x + 2 + i * 3, yy, 2, 5, i % 2 ? 3 : 2); }
          if (k === 3) { R(x + 2, yy + 2, 4, 3, 2); R(x + 5, yy + 3, 3, 1, 2); R(x + 10, yy, 2, 5, 3); R(x + 9, yy + 3, 4, 2, 3); }
          if (k === 4) { for (let i = 0; i < 3; i++) { R(x + 2 + i * 5, yy + 1, 3, 4, i === 1 ? 3 : 2); R(x + 3 + i * 5, yy, 1, 1, 3); } }
          if (k === 5) { R(x + 2, yy + 1, 4, 4, 3); R(x + 3, yy + 2, 2, 2, 2); R(x + 9, yy + 1, 4, 4, 2); if (((f >> 3) + r) % 6 === 0) { R(x + 12, yy - 1, 1, 3, 3); R(x + 11, yy, 3, 1, 3); } }
        }
      } break;
      case 'U': R(x, y, 16, 16, 0); R(x, y + 3, 16, 4, 3); R(x, y + 7, 16, 9, 2); for (let i = 9; i < 16; i += 3) R(x, y + i, 16, 1, 0); if (tx === 4) { R(x + 4, y, 8, 4, 1); R(x + 5, y + 1, 6, 2, 0); R(x + 6, y + 1, (f >> 4) % 2 ? 4 : 2, 1, 2); } break;
      case 'J': R(x, y, 16, 16, 0); R(x + 1, y + 1, 14, 14, 3); R(x + 2, y + 2, 12, 12, 1); if (ty === 3) { R(x + 4, y + 5, 8, 4, 3); R(x + 6, y + 6, 4, 2, 2); } else { R(x + 3, y + 4, 10, 2, 3); R(x + 11, y + 4, 2, 2, 2); R(x + 5, y + 9, 5, 4, 0); R(x + 6, y + 10, 3, 2, 2); } break;
      case 'Y': {
        R(x, y, 16, 16, 0); R(x + 5, y + 13, 6, 3, 1); R(x + 6, y + 2, 4, 11, 1); R(x + 7, y + 1, 2, 1, 1);
        const b1 = 11 - ((f >> 3) % 9), b2 = 11 - ((f >> 3) + 4) % 9;
        R(x + 7, y + 2 + b1, 2, 2, 2); R(x + 6, y + 2 + b2, 3, 2, 3);
      } break;
      default: R(x, y, 16, 16, 0);
    }
  }

  // ================= input =================
  const held = {}; const pq = []; let waiter = null;
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyZ: 'a', Enter: 'a', Space: 'a', KeyJ: 'a', KeyX: 'b', Backspace: 'b', KeyK: 'b', Escape: 'start', ShiftLeft: 'start', ShiftRight: 'start', KeyP: 'start' };
  function press(b) { audioInit(); pq.push(b); }
  window.addEventListener('keydown', e => {
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    const b = KEYS[e.code]; if (!b) return;
    e.preventDefault();
    if (!held[b]) { held[b] = true; press(b); }
  });
  window.addEventListener('keyup', e => { const b = KEYS[e.code]; if (b) held[b] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; });
  document.querySelectorAll('[data-btn]').forEach(el => {
    const b = el.dataset.btn;
    const down = e => { e.preventDefault(); el.classList.add('on'); if (!held[b]) { held[b] = true; press(b); } try { el.setPointerCapture(e.pointerId); } catch (_) {} };
    const up = () => { el.classList.remove('on'); held[b] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
  });

  // ================= audio =================
  let AC = null, master = null, muted = false, song = null, songTrans = 0, step = 0, nextT = 0, noiseBuf = null;
  const soundBtn = document.getElementById('sound');
  if (soundBtn) soundBtn.addEventListener('click', () => {
    audioInit(); muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.6;
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundBtn.textContent = muted ? '♪ SOUND OFF' : '♪ SOUND ON';
  });
  function audioInit() {
    if (TEST) return;
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.3, AC.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nextT = AC.currentTime + 0.05;
      setInterval(sched, 25);
    } catch (e) { AC = null; }
  }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(freq, t, dur, type, vol, slideTo) {
    if (!AC) return;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol) {
    if (!AC) return;
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = noiseBuf;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  function sfx(n) {
    if (!AC) return; const t = AC.currentTime;
    if (n === 'blip') tone(1100, t, 0.04, 'square', 0.04);
    if (n === 'ok') { tone(660, t, 0.05, 'square', 0.05); tone(990, t + 0.05, 0.07, 'square', 0.05); }
    if (n === 'hit') { noise(t, 0.15, 0.25); tone(180, t, 0.12, 'square', 0.05, 60); }
    if (n === 'hurt') { tone(400, t, 0.2, 'square', 0.06, 90); noise(t, 0.1, 0.12); }
    if (n === 'puff') noise(t, 0.35, 0.07);
    if (n === 'heal') [72, 76, 79].forEach((m, i) => tone(mtof(m), t + i * 0.06, 0.1, 'triangle', 0.08));
    if (n === 'level') [60, 64, 67, 72].forEach((m, i) => tone(mtof(m + 12), t + i * 0.08, 0.12, 'square', 0.05));
    if (n === 'buy') { tone(1320, t, 0.06, 'square', 0.05); tone(1760, t + 0.07, 0.14, 'square', 0.05); noise(t + 0.02, 0.08, 0.05); }
    if (n === 'door') { tone(220, t, 0.08, 'triangle', 0.1); tone(330, t + 0.09, 0.12, 'triangle', 0.1); }
    if (n === 'boom') { noise(t, 0.6, 0.3); tone(120, t, 0.5, 'square', 0.07, 40); }
    if (n === 'ult') [60, 67, 72, 79, 84].forEach((m, i) => tone(mtof(m), t + i * 0.07, 0.16, 'square', 0.05));
    if (n === 'bubble') { tone(rnd(300, 600), t, 0.05, 'sine', 0.06, rnd(700, 1000)); }
    if (n === 'encounter') [72, 67, 72, 67, 72].forEach((m, i) => tone(mtof(m), t + i * 0.06, 0.06, 'square', 0.05));
  }
  const SONGS = {
    world: { bpm: 92, lead: [69, 0, 72, 0, 76, 0, 74, 0, 72, 0, 0, 69, 0, 0, 0, 0, 67, 0, 71, 0, 74, 0, 72, 71, 69, 0, 0, 0, 64, 0, 0, 0], bass: [45, 0, 57, 0, 45, 0, 52, 0, 41, 0, 53, 0, 41, 0, 48, 0, 43, 0, 55, 0, 43, 0, 50, 0, 40, 0, 52, 0, 40, 0, 47, 0] },
    battle: { bpm: 150, lead: [64, 0, 67, 0, 71, 0, 69, 67, 66, 0, 62, 0, 64, 0, 0, 0, 60, 0, 64, 0, 67, 0, 66, 64, 62, 0, 66, 0, 71, 0, 69, 0], bass: [40, 40, 52, 40, 40, 52, 40, 52, 38, 38, 50, 38, 38, 50, 38, 50, 36, 36, 48, 36, 36, 48, 36, 48, 38, 38, 50, 38, 47, 47, 50, 52], drum: [1, 0, 1, 0] },
    boss: { bpm: 168, lead: [76, 0, 75, 76, 0, 71, 0, 0, 74, 0, 72, 74, 0, 69, 0, 0, 72, 0, 71, 72, 0, 67, 0, 0, 71, 0, 69, 71, 72, 74, 75, 0], bass: [40, 52, 40, 52, 40, 52, 40, 52, 38, 50, 38, 50, 38, 50, 38, 50, 36, 48, 36, 48, 36, 48, 36, 48, 35, 47, 35, 47, 35, 47, 40, 52], drum: [1, 0, 1, 1] },
    shop: { bpm: 78, lead: [72, 0, 0, 75, 0, 79, 0, 0, 77, 0, 75, 0, 72, 0, 0, 0, 70, 0, 0, 74, 0, 77, 0, 0, 75, 0, 74, 0, 70, 0, 0, 0], bass: [48, 0, 0, 48, 55, 0, 0, 0, 44, 0, 0, 44, 51, 0, 0, 0, 46, 0, 0, 46, 53, 0, 0, 0, 43, 0, 0, 43, 50, 0, 0, 0], drum: [1, 0, 0, 0, 0, 0, 1, 0] },
    end: { bpm: 80, lead: [72, 0, 76, 0, 79, 0, 76, 0, 77, 0, 0, 74, 0, 0, 0, 0, 72, 0, 74, 0, 76, 0, 79, 81, 79, 0, 0, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 45, 0, 52, 0, 45, 0, 52, 0, 43, 0, 50, 0, 43, 0, 50, 0] }
  };
  function setSong(n, trans = 0) { const s = SONGS[n] || null; if (s === song && trans === songTrans) return; song = s; songTrans = trans; step = 0; if (AC) nextT = AC.currentTime + 0.08; }
  function sched() {
    if (!AC || !song) return;
    const spb = 60 / song.bpm / 2;
    if (nextT < AC.currentTime) nextT = AC.currentTime + 0.02;
    while (nextT < AC.currentTime + 0.12) {
      const i = step % song.lead.length, l = song.lead[i], b = song.bass[i % song.bass.length];
      if (l) tone(mtof(l + songTrans), nextT, spb * 0.9, 'square', 0.03);
      if (b) tone(mtof(b + songTrans), nextT, spb * 0.95, 'triangle', 0.09);
      if (song.drum && song.drum[i % song.drum.length]) noise(nextT, 0.04, 0.04);
      nextT += spb; step++;
    }
  }

  // ================= UI primitives =================
  let state = 'boot', tick = 0, busy = false, B = null;
  const ui = { text: null, menu: null, panel: null, flash: 0, target: null, reveal: null, pop: null, fade: 0 };
  const timers = [], puffs = [], popups = [];
  const wait = f => new Promise(res => timers.push({ f, res }));
  function wrap(text, n = 18) {
    const out = [];
    text.split('\n').forEach(par => {
      let line = '';
      par.split(' ').forEach(w => {
        if (!line.length) line = w;
        else if ((line + ' ' + w).length <= n) line += ' ' + w;
        else { out.push(line); line = w; }
        while (line.length > n) { out.push(line.slice(0, n)); line = line.slice(n); }
      });
      out.push(line);
    });
    return out;
  }
  function showText(lines, opts) {
    ui.text = Object.assign({ lines, n: 0, total: lines.join('').length }, opts);
    return new Promise(res => {
      waiter = b => {
        if (b !== 'a' && b !== 'b') return;
        if (ui.text.n < ui.text.total) { ui.text.n = ui.text.total; return; }
        waiter = null; sfx('blip'); res();
      };
    });
  }
  async function say(text, name, keep) {
    const lines = wrap(text);
    for (let i = 0; i < lines.length; i += 3) await showText(lines.slice(i, i + 3), { name });
    if (!keep) ui.text = null;
  }
  async function talk(lines) { for (const l of lines) { if (typeof l === 'string') await say(l); else await say(l[1], l[0]); } }
  async function card(text, title) {
    const lines = wrap(text);
    const per = title ? 8 : 11;
    for (let i = 0; i < lines.length; i += per) await showText(lines.slice(i, i + per), { card: true, title: i === 0 ? title : null });
    ui.text = null;
  }
  function menu(items, o = {}) {
    ui.menu = Object.assign({ items, idx: o.start || 0 }, o);
    return new Promise(res => {
      waiter = b => {
        const m = ui.menu, n = m.items.length;
        if (b === 'up' || b === 'left') { m.idx = (m.idx + n - 1) % n; sfx('blip'); }
        if (b === 'down' || b === 'right') { m.idx = (m.idx + 1) % n; sfx('blip'); }
        if (b === 'a') { waiter = null; ui.menu = null; sfx('ok'); res(m.idx); }
        if (b === 'b' && !m.noBack) { waiter = null; ui.menu = null; sfx('blip'); res(-1); }
      };
    });
  }
  function waitAB() { return new Promise(res => { waiter = b => { if (b === 'a' || b === 'b') { waiter = null; sfx('blip'); res(); } }; }); }
  async function flash(times = 3) { for (let i = 0; i < times; i++) { ui.flash = 1; await wait(4); ui.flash = 0; await wait(4); } }
  function box(x, y, w, h) { R(x, y, w, h, 0); R(x + 2, y + 2, w - 4, h - 4, 3); R(x + 3, y + 3, w - 6, 1, 1); }
  function cursor(x, y) { R(x, y, 1, 7, 0); R(x + 1, y + 1, 1, 5, 0); R(x + 2, y + 2, 1, 3, 0); R(x + 3, y + 3, 1, 1, 0); }
  function puff(x, y, vx, vy, r, c, life) { puffs.push({ x, y, vx, vy, r, c, life, max: life }); }
  function drawPuff(p) {
    const r = Math.max(1, Math.round(p.r * (0.6 + 0.4 * (1 - p.life / p.max))));
    const blob = (c, d) => { R(p.x - r - d, p.y - r / 2 - d, 2 * (r + d), r + 2 * d, c); R(p.x - r / 2 - d, p.y - r - d, r + 2 * d, 2 * (r + d), c); };
    blob(0, 1); blob(p.c, 0);
  }
  async function run(fn) { busy = true; try { await fn(); } finally { busy = false; } }

  // ================= world scripts =================
  function objective() {
    const n = G.ch, C = CH;
    if (!G.flags['met' + n]) return (C.arrive[0][1] || '').replace(/^\*bzzt\*\n/, '');
    if (!G.flags['beat' + n]) return `${C.host.name}: Get past ${C.boss.name} to leave ${C.state}. Aim for about LV ${C.rec} first. You are LV ${G.lv}.`;
    if (n < 7) return `${C.host.name}: The road out of ${C.state} is open. Keep going west.`;
    return 'You made it. Colorado. The Line is behind you.';
  }
  async function enterChapter(n) {
    loadChapter(n);
    pl.tx = CH.start[0]; pl.ty = CH.start[1]; pl.dir = CH.start[2]; pl.moving = false; pl.prog = 0;
    state = 'card'; setSong(null);
    await CH.intro();
    state = 'world'; setSong('world', TRANS[n]);
    await wait(15);
    await talk(CH.arrive);
    save();
  }
  async function session() {
    sfx('puff');
    for (let k = 0; k < 14; k++) { puff(rnd(40, 120), rnd(60, 100), rnd(-0.2, 0.2), rnd(-0.6, -0.3), rnd(4, 8), 3, 70); await wait(3); }
    await wait(30);
    G.party.forEach(id => { const st = stats(id); G.members[id].chill = st.maxChill; G.members[id].haze = st.maxHaze; });
    const ok = save();
    const others = G.party.filter(id => id !== 'puf');
    const flavor = others.length ? SESSION_LINES[pick(others)] + ' ' : '';
    sfx('heal');
    await say(flavor + 'Everyone is restored.' + (ok ? ' Spot saved.' : ' (This browser blocked saving.)'));
  }
  async function shop() {
    const ids = CH.shop;
    while (true) {
      ui.panel = { x: 4, y: 6, w: 76, h: 22, lines: ['$' + G.cash] };
      const j = await menu(ids.map(id => ITEMS[id].name), { costs: ids.map(id => '$' + ITEMS[id].price) });
      if (j < 0) { ui.panel = null; return; }
      const it = ITEMS[ids[j]];
      if (G.cash < it.price) await say('Not enough cash. Patrols usually drop some.');
      else { G.cash -= it.price; G.inv[ids[j]] = (G.inv[ids[j]] || 0) + 1; ui.panel.lines = ['$' + G.cash]; sfx('ok'); await say('Got ' + it.name + '.'); }
    }
  }
  async function hostTalk() {
    const k = 'met' + G.ch;
    if (!G.flags[k]) { await CH.meet(); G.flags[k] = true; save(); }
    while (true) {
      await say(CH.host.ask, CH.host.name, true);
      const i = await menu(['SESSION', 'SNACKS', 'TALK', 'LEAVE'], { x: 84, y: 6, w: 72 });
      ui.text = null;
      if (i === 0) await session();
      else if (i === 1) await shop();
      else if (i === 2) { G.flags.tip = (G.flags.tip || 0) + 1; await say(CH.tips[G.flags.tip % CH.tips.length], CH.host.name); }
      else { await say(CH.host.bye, CH.host.name); return; }
    }
  }
  // ================= DA SHOP =================
  async function doorFade(fn) {
    for (let i = 1; i <= 8; i++) { ui.fade = i / 8; await wait(2); }
    fn();
    for (let i = 7; i >= 0; i--) { ui.fade = i / 8; await wait(2); }
  }
  async function enterShop() {
    sfx('door');
    await doorFade(() => {
      inShop = { map, x: pl.tx, y: pl.ty, dir: 'down' };
      map = SHOP_ROWS.map(r => r.split('')); setPal('shop');
      pl.tx = 4; pl.ty = 7; pl.dir = 'up'; pl.moving = false; pl.prog = 0;
      setSong('shop');
    });
    if (!G.flags.shopIntro) {
      G.flags.shopIntro = true;
      await talk([['DA PLUG', 'Shh. Get in, get in. Welcome to DA SHOP.'], ['DA PLUG', 'Task Force thinks this is a vacuum repair place. Every state, same door, same Plug. Do not ask how.'], ['DA PLUG', 'EDIBLES, WRAPS, PIPES, E-JUICE and the SPECIAL stuff. Check the shelves or talk to me at the counter.'], ['LEFTY', 'Yo! I run the rolling table. I can teach you to ROLL IT UP and PACK IT.'], ['LEFTY', 'Craft a BLUNT, a CROSS JOINT or a PACKED BONG and you unlock an ULTIMATE move. Fill the HOTBOX in a fight and let it rip.']]);
    } else await say(pick(['Welcome back to DA SHOP.', 'Puf! My favorite customer.', 'Door was not locked. It never is for you.']), 'DA PLUG');
  }
  async function exitShop() {
    sfx('door');
    await doorFade(() => {
      const o = inShop; inShop = null; map = o.map; setPal(G.ch);
      pl.tx = o.x; pl.ty = o.y; pl.dir = 'down'; pl.moving = false; pl.prog = 0;
      setSong('world', TRANS[G.ch]);
    });
    G.safe = Math.max(G.safe, 2);
  }
  const SELL = { joint: 6, bowl: 5, blunt: 12, cross: 12, packed: 10 };
  async function plugTalk() {
    while (true) {
      await say(pick(['What you need, Puf?', 'Fresh stock came in this morning.', 'Cash only. Obviously.', 'Browse all you want. Just do not touch the lava lamps.']), 'DA PLUG', true);
      const i = await menu(['BUY', 'SELL', 'TALK', 'LEAVE'], { x: 84, y: 6, w: 72 });
      ui.text = null;
      if (i === 0) { const c = await menu(SHOP_CATS, { x: 52, y: 6, w: 104 }); if (c >= 0) await browse(SHOP_CATS[c]); }
      else if (i === 1) await sellMenu();
      else if (i === 2) {
        G.flags.pt = (G.flags.pt || 0) + 1;
        await say(['EDIBLES heal CHILL. The COSMIC COOKIE heals the whole crew at once.', 'E-JUICE refills HAZE. MINT ICE also fixes cottonmouth.', 'Buy a pipe once and it is yours forever. Every pack needs a PIPE SCREEN though.', 'The GOLD GRINDER and the LUCKY LIGHTER make your whole crew stronger. Forever.', 'Roll something PERFECT at the table and Lefty slips you a free extra.', 'I buy what you craft. Lefty rolls better than you, but I will not tell him that.'][G.flags.pt % 6], 'DA PLUG');
      } else { await say(pick(['Stay out of the tall grass.', 'Tell nobody. Tell everybody.', 'Come back with more cash.']), 'DA PLUG'); return; }
    }
  }
  async function browse(cat) {
    const ids = catItems(cat);
    let idx = 0;
    while (true) {
      const j = await menu(ids.map(id => ITEMS[id].name), { start: idx, costs: ids.map(id => ITEMS[id].key && hasKey(id) ? 'OWN' : '$' + ITEMS[id].price), info: ids, title: cat });
      if (j < 0) return;
      idx = j;
      const id = ids[j], it = ITEMS[id];
      if (it.key && hasKey(id)) { await say('You already own the ' + it.name + '.', 'DA PLUG'); continue; }
      if (G.cash < it.price) { await say(`That is $${it.price}. You have $${G.cash}. Go shake down a patrol.`, 'DA PLUG'); continue; }
      G.cash -= it.price;
      if (it.key) G.keys[id] = true; else G.inv[id] = (G.inv[id] || 0) + 1;
      const perk = it.perk === 'hit' ? ' The whole crew gets +2 HIT.' : it.perk === 'luck' ? ' The whole crew gets +3 LUCK.' : '';
      await reveal(id, (it.key ? `Got the ${it.name}!` : `Got ${it.name}!`) + perk);
    }
  }
  async function sellMenu() {
    while (true) {
      const ids = Object.keys(SELL).filter(id => G.inv[id] > 0);
      if (!ids.length) { await say('Nothing I want. Roll something at the table and bring it to me.', 'DA PLUG'); return; }
      const j = await menu(ids.map(id => ITEMS[id].name + ' x' + G.inv[id]), { costs: ids.map(id => '$' + SELL[id]) });
      if (j < 0) return;
      const id = ids[j]; G.inv[id]--; G.cash += SELL[id]; sfx('buy');
      await say(`Sold a ${ITEMS[id].name} for $${SELL[id]}. You have $${G.cash}.`, 'DA PLUG');
    }
  }
  async function reveal(id, text) {
    ui.reveal = { icon: ITEMS[id].icon, t: 0 }; sfx('buy');
    await wait(40);
    await say(text);
    ui.reveal = null;
  }
  function itemPop(id) {
    ui.pop = { icon: ITEMS[id].icon, t: 0 };
    for (let k = 0; k < 6; k++) puff(80 + rnd(-10, 10), 70 + rnd(-4, 4), rnd(-0.3, 0.3), rnd(-0.5, -0.2), rnd(3, 5), 3, 40);
  }
  async function leftyTalk() {
    G.flags.lt = (G.flags.lt || 0) + 1;
    await say(['Hit the table behind me to ROLL IT UP or PACK IT. Or use CRAFT on your burner phone anywhere.', 'ROLL IT UP: mash A to grind, tap A in the zone to spread, then punch in the arrows to roll.', 'PACK IT: catch the green nugs, dodge the seeds, tamp in the sweet spot, then HOLD A and let go in the green.', 'Two PAPERS make a CROSS JOINT. That is the MIGHTY CROSS JOINT ultimate. It hits every enemy and knocks them silly.', 'A PACKED BONG gives you the GODLY BONG RIP. Big damage and it fully heals the crew.', 'A BLUNT gives you BLUNT FORCE, the hardest single hit in the game. CLOUD CHASER juice powers the HAZE HURRICANE.', 'Ultimates need a FULL HOTBOX. Look under SMOKE in a fight.'][G.flags.lt % 7], 'LEFTY');
    if (G.flags.lt === 1) {
      await say('Here, first two are on me.', 'LEFTY');
      G.inv.papers = (G.inv.papers || 0) + 2; sfx('ok');
      await say('Got 2 PAPERS.');
    }
  }

  // ================= crafting & mini-games =================
  async function craftMenu() {
    while (true) {
      const i = await menu(['ROLL IT UP', 'PACK IT', 'HOW TO', 'DONE'], { x: 60, y: 6, w: 96 });
      if (i === 0) await rollMenu();
      else if (i === 1) await packMenu();
      else if (i === 2) await talk([['LEFTY', 'ROLL IT UP: mash A to grind, tap A in the zone to spread, then press the arrows to roll.'], ['LEFTY', 'PACK IT: catch nugs, dodge seeds, tamp in the sweet spot, then HOLD A and let go in the green.'], ['LEFTY', 'Score 85 or more and you get a bonus one. Under 25 and it falls apart.']]);
      else return;
    }
  }
  const ROLLS = [
    { label: 'JOINT', mat: 'papers', n: 1, kind: 'papers', out: 'joint' },
    { label: 'CONE JOINT', mat: 'cone', n: 1, kind: 'cone', out: 'joint' },
    { label: 'BLUNT', mat: 'hemp', n: 1, kind: 'hemp', out: 'blunt' },
    { label: 'CROSS JOINT', mat: 'papers', n: 2, kind: 'cross', out: 'cross' }
  ];
  async function rollMenu() {
    const j = await menu(ROLLS.map(o => o.label), { costs: ROLLS.map(o => (G.inv[o.mat] || 0) >= o.n ? 'OK' : 'NEED') });
    if (j < 0) return;
    const o = ROLLS[j];
    if ((G.inv[o.mat] || 0) < o.n) { await say(`You need ${o.n} ${ITEMS[o.mat].name}${o.n > 1 ? 'S' : ''}. DA PLUG sells them.`); return; }
    G.inv[o.mat] -= o.n;
    const sc = await runMini(rollGame(o.kind, o.label));
    await craftResult(sc, o.out, o.label);
  }
  async function packMenu() {
    const opts = [{ label: 'PACK A BOWL', pipe: 'spoon', out: 'bowl', kind: 'bowl' }, { label: 'PACK THE BONG', pipe: 'bong', out: 'packed', kind: 'bong' }];
    const j = await menu(opts.map(o => o.label), { costs: opts.map(o => hasKey(o.pipe) && G.inv.screens > 0 ? 'OK' : 'NEED') });
    if (j < 0) return;
    const o = opts[j];
    if (!hasKey(o.pipe)) { await say(`You need a ${ITEMS[o.pipe].name} first. Check the PIPES shelf.`); return; }
    if (!(G.inv.screens > 0)) { await say('You need a PIPE SCREEN. They are $3 on the PIPES shelf.'); return; }
    G.inv.screens--;
    const sc = await runMini(packGame(o.kind));
    await craftResult(sc, o.out, o.kind === 'bong' ? 'bong load' : 'bowl');
  }
  async function craftResult(score, out, label) {
    G.flags.best = Math.max(G.flags.best || 0, score);
    if (score < 25) { sfx('hurt'); await say(`It fell apart... ${score} points. That ${label.toLowerCase()} is a total loss.`); return; }
    const n = score >= 85 ? 2 : 1;
    G.inv[out] = (G.inv[out] || 0) + n;
    const grade = score >= 85 ? 'PERFECT!' : score >= 55 ? 'CLEAN!' : 'SLOPPY, BUT IT WORKS.';
    await reveal(out, `${grade} ${score} points. Got ${n > 1 ? '2 ' : 'a '}${ITEMS[out].name}${n > 1 ? 'S' : ''}!` + (n > 1 ? ' Lefty slips you a bonus one.' : ''));
  }
  let MG = null;
  function runMini(def) {
    return new Promise(res => {
      const prev = state;
      MG = Object.assign({ t: 0, pt: 0, shake: 0, parts: [] }, def);
      MG.finish = sc => { MG.result = clamp(Math.round(sc), 0, 100); MG.ending = 90; sfx(MG.result >= 55 ? 'level' : 'ok'); };
      MG.resolve = () => { const sc = MG.result; waiter = null; MG = null; state = prev; res(sc); };
      state = 'mini';
      waiter = b => { if (MG && !MG.ending && MG.press) MG.press(MG, b); };
    });
  }
  function stepMini() {
    const g = MG; g.t++; g.pt++;
    if (g.shake) g.shake--;
    for (let i = g.parts.length - 1; i >= 0; i--) { const p = g.parts[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; if (--p.life <= 0) g.parts.splice(i, 1); }
    if (g.ending) { if (--g.ending <= 0) g.resolve(); return; }
    g.step(g);
  }
  const ARW = ['up', 'right', 'down', 'left'];
  function arrowGlyph(dir, x, y, c) {
    for (let i = 0; i < 5; i++) {
      const w = 1 + i * 2;
      if (dir === 'up') R(x + 4 - i, y + i, w, 1, c);
      if (dir === 'down') R(x + 4 - i, y + 8 - i, w, 1, c);
      if (dir === 'left') R(x + i, y + 4 - i, 1, w, c);
      if (dir === 'right') R(x + 8 - i, y + 4 - i, 1, w, c);
    }
    if (dir === 'up' || dir === 'down') R(x + 3, dir === 'up' ? y + 5 : y, 3, 4, c); else R(dir === 'left' ? x + 5 : x, y + 3, 4, 3, c);
  }
  function miniHud(title, line, frac) {
    box(0, 0, 160, 26); txt(title, 6, 5, 1); txt(line, 6, 15, 0);
    if (frac !== undefined) { R(0, 26, 160, 3, 0); R(0, 27, Math.round(160 * clamp(frac, 0, 1)), 1, 2); }
  }
  // ---- ROLL IT UP: grind -> spread -> roll ----
  function rollGame(kind, label) {
    const hard = { papers: 1, cone: 0.8, hemp: 1.3, cross: 1.5 }[kind];
    const seqN = { papers: 4, cone: 3, hemp: 5, cross: 6 }[kind];
    return {
      kind, label, phase: 'intro', g: 0, rot: 0, scores: [], spots: [], zone: 0, pos: 20, dir: 1,
      seq: Array.from({ length: seqN }, () => pick(ARW)), si: 0, miss: 0,
      next(ph) { this.phase = ph; this.pt = 0; },
      step(m) {
        if (m.phase === 'intro' && m.pt > 70) m.next('grind');
        if (m.phase === 'grind') {
          if (m.t % 3 === 0 && m.g > 0) m.parts.push({ x: 80 + rnd(-10, 10), y: 92, vx: rnd(-0.3, 0.3), vy: rnd(0.2, 0.6), g: 0.05, life: 30, c: 2 });
          if (m.pt >= 190) { m.scores.push(Math.min(100, m.g)); m.next(kind === 'cone' ? 'roll' : 'spread'); }
        }
        if (m.phase === 'spread') {
          const sp = 2.1 * hard; m.pos += m.dir * sp;
          if (m.pos > 140) { m.pos = 140; m.dir = -1; } if (m.pos < 20) { m.pos = 20; m.dir = 1; }
          if (m.pt > 400) { while (m.spots.length < 3) m.spots.push({ x: m.pos, acc: 0 }); }
          if (m.spots.length >= 3 && !m.wait) { m.wait = 30; m.scores.push(m.spots.reduce((a, s) => a + s.acc, 0) / 3); }
          if (m.wait && --m.wait === 0) m.next('roll');
        }
        if (m.phase === 'roll') {
          if (m.si >= m.seq.length && !m.wait) { m.wait = 50; const used = m.pt; m.scores.push(Math.max(0, 100 - 18 * m.miss - Math.max(0, Math.floor((used - 60) / 10)))); }
          if (m.pt > 300 && m.si < m.seq.length && !m.wait) { const left = m.seq.length - m.si; m.si = m.seq.length; m.miss += 0; m.wait = 50; m.scores.push(Math.max(0, 100 - 18 * m.miss - 25 * left)); }
          if (m.wait && --m.wait === 0) m.finish(m.scores.reduce((a, b) => a + b, 0) / m.scores.length);
        }
      },
      press(m, b) {
        if (m.phase === 'grind' && b === 'a') { m.g += hasKey('grinder') ? 9 : 6.5; m.rot += 0.5; sfx('blip'); for (let k = 0; k < 3; k++) m.parts.push({ x: 80 + rnd(-24, 24), y: 66 + rnd(-20, 20), vx: rnd(-1, 1), vy: rnd(-1, 0.5), g: 0.08, life: 25, c: 2 }); }
        if (m.phase === 'spread' && b === 'a' && m.spots.length < 3) {
          const zc = [44, 80, 116][m.spots.length], zw = (hasKey('lighter') ? 22 : 16) / hard;
          const d = Math.abs(m.pos - zc);
          const acc = d <= zw / 2 ? 100 - (d / (zw / 2)) * 25 : Math.max(0, 70 - (d - zw / 2) * 4);
          m.spots.push({ x: m.pos, acc }); sfx(acc > 70 ? 'ok' : 'blip'); if (acc < 40) m.shake = 8;
        }
        if (m.phase === 'roll' && m.si < m.seq.length && ARW.includes(b)) {
          if (b === m.seq[m.si]) { m.si++; sfx('ok'); for (let k = 0; k < 4; k++) m.parts.push({ x: 40 + m.si * (80 / m.seq.length), y: 72, vx: rnd(-0.5, 0.5), vy: rnd(-1, -0.3), life: 20, c: 3 }); }
          else { m.miss++; m.shake = 10; sfx('hurt'); }
        }
      },
      draw(m) {
        R(0, 0, 160, 144, 1);
        for (let y = 36; y < 144; y += 9) R(0, y, 160, 1, 0);
        const sh = m.shake ? (m.shake % 4 < 2 ? 2 : -2) : 0;
        ctx.save(); ctx.translate(sh, 0);
        if (m.phase === 'intro') {
          box(10, 40, 140, 64); txt('ROLL IT UP', 40, 50, 1); txt(label, 80 - label.length * 4, 66, 0);
          drawIcon(kind === 'hemp' ? 'wrap' : kind === 'cone' ? 'cone' : 'papers', 72, 78, 1);
        }
        if (m.phase === 'grind') {
          discPx(80, 66, 30, 0); discPx(80, 66, 28, 3); discPx(80, 66, 22, hasKey('grinder') ? 3 : 2); discPx(80, 66, 20, 0);
          for (let k = 0; k < 10; k++) { const a = m.rot + k * Math.PI / 5; R(80 + Math.cos(a) * 14 - 1, 66 + Math.sin(a) * 14 - 1, 3, 3, 3); R(80 + Math.cos(a + 0.3) * 7 - 1, 66 + Math.sin(a + 0.3) * 7 - 1, 2, 2, 2); }
          discPx(80, 66, 4, 1);
          const pile = Math.min(100, m.g) / 100;
          ellipse(80, 118, Math.round(6 + 24 * pile), Math.max(1, Math.round(1 + 4 * pile)), 2);
          miniHud('1 GRIND', 'MASH A!', 1 - m.pt / 190);
          bar(20, 132, 120, Math.min(100, m.g) / 100, 2);
        }
        if (m.phase === 'spread' || (m.phase === 'roll' && kind !== 'cone')) {
          const prog = m.phase === 'roll' ? m.si / m.seq.length : 0;
          const ph = Math.round(26 - 18 * prog);
          const cy = 76;
          if (kind === 'cross') { R(76, cy - 34, 8, 30, 3); R(77, cy - 33, 6, 28, 3); }
          R(20, cy - ph / 2, 120, ph, kind === 'hemp' ? 2 : 3); R(20, cy - ph / 2, 120, 1, 0); R(20, cy + ph / 2 - 1, 120, 1, 0);
          if (m.phase === 'spread') {
            [44, 80, 116].forEach((zc, i) => { const zw = (hasKey('lighter') ? 22 : 16) / hard; if (i >= m.spots.length) { const c = i === m.spots.length && (tick >> 3) % 2 ? 1 : 0; R(zc - zw / 2, cy + 16, zw, 2, c); R(zc - zw / 2, cy + 14, 1, 4, c); R(zc + zw / 2 - 1, cy + 14, 1, 4, c); } });
            R(m.pos - 1, cy - 22, 3, 8, 0); R(m.pos - 3, cy - 24, 7, 2, 0);
          }
          m.spots.forEach(s => { ellipse(Math.round(s.x), cy, 7, Math.max(1, Math.round(3 - 2 * prog)), 2); R(s.x - 2, cy - 1, 1, 1, 0); R(s.x + 2, cy, 1, 1, 0); });
          if (m.phase === 'spread') miniHud('2 SPREAD', 'A IN THE ZONES', 1 - m.pt / 400);
        }
        if (m.phase === 'roll') {
          if (kind === 'cone') { drawIcon('cone', 56, 40, 3); }
          const n = m.seq.length, gap = 18, x0 = 80 - (n * gap) / 2 + 4;
          box(x0 - 8, 104, n * gap + 8, 22);
          m.seq.forEach((d, i) => { const c = i < m.si ? 2 : i === m.si ? ((tick >> 3) % 2 ? 0 : 1) : 0; arrowGlyph(d, x0 + i * gap, 110, c); });
          miniHud('3 ROLL', 'PRESS THE ARROWS', 1 - m.pt / 300);
          if (m.miss) txt('MISS x' + m.miss, 56, 132, 3);
        }
        ctx.restore();
        m.parts.forEach(p => R(p.x, p.y, 2, 2, p.c));
      }
    };
  }
  // ---- PACK IT: catch -> tamp -> pull ----
  function packGame(kind) {
    const bong = kind === 'bong', need = bong ? 12 : 8;
    return {
      kind, phase: 'intro', vx: 80, falling: [], got: 0, bad: 0, scores: [], needle: 0, nd: 1, fill: 0, wasHeld: false, pulled: false,
      next(ph) { this.phase = ph; this.pt = 0; },
      step(m) {
        if (m.phase === 'intro' && m.pt > 70) m.next('catch');
        if (m.phase === 'catch') {
          if (held.left) m.vx -= 2.6; if (held.right) m.vx += 2.6; m.vx = clamp(m.vx, 14, 146);
          if (m.pt % 20 === 0) m.falling.push({ x: rnd(16, 144), y: 30, v: rnd(1, 1.6) + (bong ? 0.3 : 0), seed: Math.random() < 0.28 });
          for (let i = m.falling.length - 1; i >= 0; i--) {
            const f = m.falling[i]; f.y += f.v;
            if (f.y >= 112 && f.y < 122 && Math.abs(f.x - m.vx) < 13) {
              m.falling.splice(i, 1);
              if (f.seed) { m.bad++; m.shake = 8; sfx('hurt'); } else { m.got++; sfx('blip'); for (let k = 0; k < 3; k++) m.parts.push({ x: m.vx, y: 112, vx: rnd(-1, 1), vy: rnd(-1.5, -0.5), g: 0.1, life: 18, c: 2 }); }
              continue;
            }
            if (f.y > 144) m.falling.splice(i, 1);
          }
          if (m.got >= need || m.pt > 660) { m.scores.push(Math.max(0, Math.min(100, (m.got / need) * 100) - m.bad * 12)); m.falling = []; m.next('tamp'); }
        }
        if (m.phase === 'tamp') {
          m.needle += m.nd * (bong ? 2.4 : 2); if (m.needle > 80) { m.needle = 80; m.nd = -1; } if (m.needle < 0) { m.needle = 0; m.nd = 1; }
          if (m.pt > 360 && !m.tamped) { m.tamped = true; m.scores.push(0); m.wait = 30; }
          if (m.wait && --m.wait === 0) m.next('pull');
        }
        if (m.phase === 'pull') {
          const h = !!held.a;
          if (h && !m.pulled) { m.fill += bong ? 1.1 : 0.9; if (m.t % 4 === 0) m.parts.push({ x: 70 + rnd(-6, 6), y: 118, vx: 0, vy: -rnd(0.8, 1.6), life: 26, c: 3 }); if (m.t % 12 === 0) sfx('blip'); }
          if (m.fill > 100 && !m.pulled) { m.pulled = true; m.cough = true; m.shake = 20; sfx('hurt'); m.scores.push(15); m.wait = 60; }
          if (m.wasHeld && !h && !m.pulled && m.fill > 3) {
            m.pulled = true; const lo = hasKey('lighter') ? 64 : 70, hi = 90, mid = (lo + hi) / 2;
            const sc = m.fill >= lo && m.fill <= hi ? 100 - Math.abs(m.fill - mid) / ((hi - lo) / 2) * 20 : Math.max(0, 60 - Math.abs(m.fill - (m.fill < lo ? lo : hi)) * 2.5);
            m.scores.push(sc); m.wait = 60; sfx('puff');
            for (let k = 0; k < 16; k++) m.parts.push({ x: 80 + rnd(-30, 30), y: 60 + rnd(-20, 20), vx: rnd(-1, 1), vy: rnd(-1, 0), life: 50, c: 3, big: 1 });
          }
          m.wasHeld = h;
          if (m.pt > 400 && !m.pulled) { m.pulled = true; m.scores.push(0); m.wait = 20; }
          if (m.wait && --m.wait === 0) m.finish(m.scores.reduce((a, b) => a + b, 0) / m.scores.length);
        }
      },
      press(m, b) {
        if (m.phase === 'tamp' && b === 'a' && !m.tamped) {
          m.tamped = true; const z0 = 52, zw = hasKey('lighter') ? 18 : 12;
          const d = Math.abs(m.needle - (z0 + zw / 2));
          m.scores.push(d <= zw / 2 ? 100 - d / (zw / 2) * 20 : Math.max(0, 70 - (d - zw / 2) * 3)); m.wait = 40; sfx('hit');
        }
      },
      draw(m) {
        R(0, 0, 160, 144, 1);
        for (let x = 0; x < 160; x += 10) R(x, 30, 1, 114, 0);
        const sh = m.shake ? (m.shake % 4 < 2 ? 2 : -2) : 0;
        ctx.save(); ctx.translate(sh, 0);
        if (m.phase === 'intro') { box(10, 40, 140, 64); txt('PACK IT', 52, 50, 1); txt(bong ? 'THE BONG' : 'A BOWL', bong ? 48 : 56, 66, 0); drawIcon(bong ? 'bong' : 'spoon', 72, 78, 1); }
        if (m.phase === 'catch') {
          m.falling.forEach(f => { if (f.seed) { R(f.x - 2, f.y - 3, 4, 6, 0); R(f.x - 1, f.y - 2, 2, 3, 3); } else { discPx(f.x, f.y, 4, 0); discPx(f.x, f.y, 3, 2); R(f.x - 1, f.y - 1, 1, 1, 3); } });
          drawIcon(bong ? 'bong' : 'spoon', m.vx - 16, 108, 2);
          miniHud('1 CATCH NUGS', 'DODGE SEEDS ' + m.got + '/' + need, 1 - m.pt / 660);
        }
        if (m.phase === 'tamp' || m.phase === 'pull') {
          const bx = 30, by = 40;
          drawIcon(m.phase === 'pull' ? (bong ? 'bongp' : 'bowl') : (bong ? 'bong' : 'spoon'), bx, by, 5);
        }
        if (m.phase === 'tamp') {
          R(132, 34, 14, 88, 0); R(134, 36, 10, 84, 3);
          const zw = hasKey('lighter') ? 18 : 12; R(134, 36 + 52, 10, zw, 2);
          R(128, 36 + m.needle, 22, 3, 0); R(130, 37 + m.needle, 18, 1, 1);
          const thumbY = m.tamped ? 46 : 30 + Math.sin(tick / 6) * 3;
          R(bong ? 92 : 30, thumbY, 14, 16, 3); R(bong ? 92 : 30, thumbY, 14, 2, 0);
          miniHud('2 TAMP', 'A IN THE GREEN', 1 - m.pt / 360);
        }
        if (m.phase === 'pull') {
          R(132, 34, 14, 88, 0); R(134, 36, 10, 84, 3);
          const lo = hasKey('lighter') ? 64 : 70; R(134, 120 - 90 * 0.84, 10, (90 - lo) * 0.84, 2);
          R(134, 120 - Math.min(100, m.fill) * 0.84, 10, Math.min(100, m.fill) * 0.84 > 0 ? 2 : 0, 0);
          R(135, 120 - Math.min(100, m.fill) * 0.84, 8, Math.min(100, m.fill) * 0.84, 1);
          if (m.cough && (tick >> 3) % 2) txt('COUGH!', 44, 120, 3);
          miniHud('3 PULL', 'HOLD A, LET GO', 1 - m.pt / 400);
        }
        ctx.restore();
        m.parts.forEach(p => p.big ? discPx(p.x, p.y, 4, p.c) : R(p.x, p.y, 2, 2, p.c));
      }
    };
  }
  function drawMini() {
    if (!MG) return;
    MG.draw(MG);
    if (MG.ending) {
      const s = MG.result, g = s >= 85 ? 'PERFECT' : s >= 55 ? 'CLEAN' : s >= 25 ? 'SLOPPY' : 'BUSTED';
      box(20, 50, 120, 40); txt(g, 80 - g.length * 4, 58, 1); const l = s + ' PTS'; txt(l, 80 - l.length * 4, 72, 0);
    }
  }

  async function npcTalk() {
    const N = CH.npc, k = 'npc' + G.ch;
    if (!G.flags[k]) {
      G.flags[k] = true;
      await talk(N.first);
      if (N.gift) { G.inv[N.gift[0]] = (G.inv[N.gift[0]] || 0) + N.gift[1]; sfx('ok'); await say('Got ' + N.gift[1] + ' ' + ITEMS[N.gift[0]].name + '.'); }
    } else {
      G.flags.nt = (G.flags.nt || 0) + 1;
      await say(N.lines[G.flags.nt % N.lines.length], N.name);
    }
  }
  async function bossTalk() {
    const Bo = CH.boss;
    if (!G.flags['met' + G.ch]) { await talk(Bo.block); return; }
    await talk(Bo.pre);
    const r = await battle(Bo.foes.slice(), { boss: true });
    if (r !== 'win') return;
    G.flags['beat' + G.ch] = true;
    await talk(Bo.post);
    if (CH.afterBoss) await CH.afterBoss();
    if (G.ch === 7) { await ending(); return; }
    save();
  }
  async function ending() {
    state = 'card'; setSong('end');
    G.flags.done = true; save();
    const rare = [1, 2, 3, 4, 5, 6, 7].filter(n => G.flags['rare' + n]).length;
    await card('At dawn the crew walks across the Colorado line. Nobody stops them.\n\nThe snow is quiet. Somebody starts laughing, and then everybody is.', 'THE LINE');
    if (G.flags.forgave) await card('Strike crosses last, carrying everyone\'s bags. He says it is the least he can do. Nobody argues.');
    else await card('Back in Oklahoma, Strike reopens the alley. He leaves the back room unlocked. Always.');
    await card('Dot drives tourists through the mountains in a borrowed truck. Jean opens a gumbo spot in Denver with a line around the block.\n\nWren rebuilds the network for the next person who has to run.');
    await card('Pops grows something legal for the first time in fifty years and complains that it feels wrong.\n\nMango, Kenny, Lurleen, Earl, Moss, Dee, June and Rosa all get a postcard.');
    await card('And Pufinton sits on a porch in the mountains, takes a slow hit, and for the first time since 12/11 he is not looking over his shoulder.');
    await card(`You found ${rare} of 7 rare strains.\nParty LV ${G.lv}.\n\nThanks for playing.\n\nCreated by Rassir.`, 'THE END');
    await title();
  }
  async function interact() {
    const dx = { left: -1, right: 1 }[pl.dir] || 0, dy = { up: -1, down: 1 }[pl.dir] || 0;
    const x = pl.tx + dx, y = pl.ty + dy;
    const n = npcAt(x, y);
    if (inShop) {
      const t = map[y] && map[y][x];
      if ((n && n.kind === 'plug') || t === 'U') return run(plugTalk);
      if ((n && n.kind === 'lefty')) return run(leftyTalk);
      if (t === 'J') return run(craftMenu);
      if (SHELF_CAT[t]) return run(() => browse(SHELF_CAT[t]));
      if (t === 'Y') return run(() => say('A lava lamp. You could watch this thing for an hour.'));
      if (t === 'Z') return run(() => say(y === 0 ? 'Neon tubes buzz along the back wall. DA SHOP. Est. before 12/11.' : 'The door out is the mat at the bottom.'));
      return;
    }
    if (map[y] && (map[y][x] === 'G')) return run(enterShop);
    if (map[y] && (map[y][x] === 'g')) return run(() => say('DA SHOP. The window says OPEN, but only if you know where to look.'));
    if (n) {
      if (n.kind === 'host') return run(hostTalk);
      if (n.kind === 'npc') return run(npcTalk);
      if (n.kind === 'boss') return run(bossTalk);
    }
    const t = map[y] && map[y][x];
    const key = t === 'W' ? 'V' : t;
    if (key && CH.tiles[key]) run(() => say(CH.tiles[key]));
  }
  async function onStep() {
    const t = map[pl.ty][pl.tx];
    if (inShop) { if (t === 'M') await exitShop(); return; }
    if (t === 'r') {
      map[pl.ty][pl.tx] = 'w'; G.flags['rare' + G.ch] = true; G.bonus++; sfx('level');
      const names = ['', 'FLORIDA MANGO HAZE', 'BAMA BLUE DREAM', 'DELTA KUSH', 'OZARK OG', 'ROUTE 66 DIESEL', 'PRAIRIE GOLD', 'ROCKY MOUNTAIN HIGH'];
      await say('You found a RARE STRAIN: ' + names[G.ch] + '! The whole crew gets +2 max HAZE and +1 LUCK.');
      return;
    }
    if (t === 'E' && G.flags['beat' + G.ch] && G.ch < 7) { await enterChapter(G.ch + 1); return; }
    if (t === 'w') {
      if (G.safe > 0) { G.safe--; return; }
      if (Math.random() < 0.11) {
        const n = Math.min(CH.group, 1 + (Math.random() < 0.5 ? 1 : 0) + (Math.random() < 0.3 ? 1 : 0));
        const keys = []; for (let i = 0; i < n; i++) keys.push(pick(CH.pool));
        await battle(keys, {});
      }
    }
  }
  // battle=true hides crafting supplies and ultimate fuel (those are used from the SMOKE menu)
  function invList(battle) { return ITEM_ORDER.filter(id => G.inv[id] > 0 && !(battle && (ITEMS[id].craft || ITEMS[id].ult))).map(id => ({ id, label: ITEMS[id].name, cost: 'x' + G.inv[id] })); }
  // apply an item to a party member; actor is the battle actor (optional)
  function applyItem(id, memberId, actor) {
    const it = ITEMS[id], st = stats(memberId), cur = G.members[memberId], nm = CREW[memberId].msg;
    if (it.party) {
      const list = actor ? B.party.filter(a => !a.ko).map(a => a.id) : G.party;
      list.forEach(mid => { const s2 = stats(mid), c = G.members[mid]; c.chill = Math.min(s2.maxChill, c.chill + Math.max(10, Math.round(s2.maxChill * it.party))); });
      if (it.cureAll && B) B.party.forEach(a => { a.par = 0; a.dry = 0; });
      return `The crew digs into the ${it.name}. Everyone recovers CHILL` + (it.cureAll ? ' and feels fine.' : '.');
    }
    if (it.revive) {
      if (!(actor && actor.ko)) return null;
      actor.ko = false; cur.chill = Math.max(1, Math.round(st.maxChill * it.revive));
      return `${nm} drinks the COLD BREW and gets back up!`;
    }
    if (actor && actor.ko) return null;
    if (it.cure) {
      if (actor) { actor.par = 0; actor.dry = 0; }
      return `${nm} uses EYE DROPS. Clear eyes, clear head.`;
    }
    if (it.healPct) { const b = cur.chill; cur.chill = Math.min(st.maxChill, cur.chill + Math.max(10, Math.round(st.maxChill * it.healPct))); return `${nm} eats the ${it.name}. +${cur.chill - b} CHILL.`; }
    if (it.hazePct) {
      const b = cur.haze; cur.haze = Math.min(st.maxHaze, cur.haze + Math.max(5, Math.round(st.maxHaze * it.hazePct)));
      const verb = it.cat === 'E-JUICE' ? 'vapes' : it.cat === 'CRAFTED' ? 'smokes' : 'drinks';
      let out = `${nm} ${verb} the ${it.name}. +${cur.haze - b} HAZE.`;
      if (it.cureDry && actor && actor.dry) { actor.dry = 0; out += ' Cottonmouth gone.'; }
      if (it.hotAdd && B) { B.hot = Math.min(100, B.hot + it.hotAdd); out += ` HOTBOX +${it.hotAdd}!`; }
      return out;
    }
    return null;
  }
  async function stashField() {
    while (true) {
      const list = invList();
      if (!list.length) { await say('Your stash is empty. Smoke spots sell snacks.'); return; }
      const j = await menu(list.map(l => l.label), { costs: list.map(l => l.cost) });
      if (j < 0) return;
      const id = list[j].id;
      const IT = ITEMS[id];
      if (IT.revive || IT.cure || IT.bomb) { await say('Save that for a fight.'); continue; }
      if (IT.craft) { await say(`Use ${IT.name} with CRAFT on the burner phone, or at the table in DA SHOP.`); continue; }
      if (IT.ult) { await say(`The ${IT.name} powers an ULTIMATE. Fill the HOTBOX in a fight and look under SMOKE.`); continue; }
      if (IT.party) { G.inv[id]--; sfx('heal'); itemPop(id); await say(applyItem(id, 'puf', null)); continue; }
      const who = G.party.length > 1 ? await menu(G.party.map(m => CREW[m].name), { costs: G.party.map(m => G.members[m].chill + '/' + stats(m).maxChill) }) : 0;
      if (who < 0) continue;
      G.inv[id]--; sfx('heal'); itemPop(id);
      await say(applyItem(id, G.party[who], null));
    }
  }
  function statLines(id) {
    const c = CREW[id], st = stats(id), cur = G.members[id];
    const sk = skillsOf(id).map(s => ' ' + s.name);
    return [c.full, c.role + '  LV ' + G.lv, 'CHILL ' + cur.chill + '/' + st.maxChill, 'HAZE  ' + cur.haze + '/' + st.maxHaze, 'HIT ' + st.hit + '  GUARD ' + st.guard, 'SPD ' + st.spd + '  LUCK ' + st.luck, c.weapon.name, ' ' + c.weapon.strain, ...sk];
  }
  async function phone() {
    sfx('ok');
    while (true) {
      ui.panel = { x: 4, y: 6, w: 76, h: 46, lines: ['BURNER', '$' + G.cash, 'LV ' + G.lv], head: true };
      const items = ['CREW', 'STASH', 'CRAFT', 'TEXTS'];
      if (G.party.length > 3) items.push('ORDER');
      items.push('CLOSE');
      const i = await menu(items, { x: 84, y: 6, w: 72 });
      ui.panel = null;
      const pickd = items[i];
      if (pickd === 'CREW') {
        const j = G.party.length > 1 ? await menu(G.party.map(id => CREW[id].name), {}) : 0;
        if (j < 0) continue;
        const id = G.party[j];
        ui.panel = { x: 4, y: 4, w: 152, h: 136, lines: statLines(id), dense: true };
        if (id === 'puf') ui.panel.lines.splice(2, 0, 'XP ' + G.xp + '/' + xpNeed());
        await waitAB(); ui.panel = null;
      } else if (pickd === 'STASH') await stashField();
      else if (pickd === 'CRAFT') await craftMenu();
      else if (pickd === 'TEXTS') await say(objective(), 'TEXTS');
      else if (pickd === 'ORDER') {
        const rest = G.party.filter(id => id !== 'puf');
        await say('Pick who fights next to Pufinton.', null, true);
        const a = await menu(rest.map(id => CREW[id].name + ' ' + CREW[id].role), {});
        if (a < 0) { ui.text = null; continue; }
        const rest2 = rest.filter((_, k) => k !== a);
        const b2 = await menu(rest2.map(id => CREW[id].name + ' ' + CREW[id].role), {});
        ui.text = null;
        if (b2 < 0) continue;
        const first = rest[a], second = rest2[b2];
        G.party = ['puf', first, second, ...rest.filter(id => id !== first && id !== second)];
        await say(`${CREW[first].name} and ${CREW[second].name} are up.`);
      } else return;
    }
  }

  // ================= battle =================
  const xpNeed = () => Math.round(8 * Math.pow(G.lv, 1.6));
  function makeFoe(key, lv) {
    const d = FOES[key], f = d.boss ? 1 : 1 + 0.25 * (lv - 1);
    const e = Object.assign({}, d, { key, lv, maxHp: Math.round(d.hp * f), hit: Math.round(d.hit * f), guard: Math.round(d.guard * f), spd: d.spd + (d.boss ? 0 : Math.floor(lv / 2)), stun: 0, burn: 0, flash: 0 });
    e.hp = e.maxHp; e.disp = e.hp;
    e.xpv = d.boss ? d.xp : Math.round(d.xp * (1 + 0.5 * (lv - 1)));
    e.cashv = d.boss ? d.cash : d.cash + lv * 2;
    return e;
  }
  function makeActor(id) { return { id, name: CREW[id].name, msg: CREW[id].msg, ko: G.members[id].chill <= 0, par: 0, dry: 0, pass: false, flash: 0 }; }
  const living = () => B.party.filter(m => !m.ko);
  const livingFoes = () => B.foes.filter(f => f.hp > 0);
  const hasItems = () => Object.keys(G.inv).some(k => G.inv[k] > 0);
  function foeLayout(i) {
    const n = B.foes.length, f = B.foes[i];
    const cx = n === 1 ? 80 : n === 2 ? [54, 114][i] : [80, 26, 134][i];
    const size = f.boss || n === 1 ? 48 : 32;
    return { cx, size, x: cx - size / 2, y: size === 48 ? 38 : 52 };
  }
  async function battle(keys, opts) {
    const lvMin = CH.lv[0], lvMax = CH.lv[1];
    const foes = keys.map(k => makeFoe(k, ri(lvMin, lvMax)));
    sfx('encounter');
    await flash();
    B = { foes, party: activeIds().map(makeActor), hot: 0, hotAnn: false, screen: 0, regen: 0, guardUp: 0, wall: 0, turn: 0, boss: !!opts.boss, shake: 0, chooser: -1 };
    state = 'battle'; setSong(opts.boss ? 'boss' : 'battle', TRANS[G.ch]);
    await wait(20);
    if (opts.boss) await say(foes[0].name + ' wants a fight!');
    else await say(foes.length === 1 ? 'A ' + foes[0].name + ' jumps out!' : foes.map(f => f.name).join(', ') + ' jump out!');
    while (true) {
      B.turn++;
      for (const f of livingFoes()) {
        if (f.rotate && B.turn > 1 && (B.turn - 1) % 3 === 0) {
          const o = ['INDICA', 'SATIVA', 'HYBRID']; f.strain = o[(o.indexOf(f.strain) + 1) % 3];
          await say(`${f.name} switches tactics. Now ${f.strain}!`);
        }
        if (f.key === 'kask' && !f.phase2 && f.hp <= f.maxHp / 2) {
          f.phase2 = true;
          await talk([['KASK', 'Enough. No more warnings.'], 'KASK is moving a lot faster now!']);
        }
      }
      const choice = await chooseAll();
      if (choice.run) {
        if (choice.sure) { G.members[choice.by.id].haze -= choice.cost; await say('DOT floors it! The crew peels out of there.'); await endBattle(); return 'ran'; }
        const avg = living().reduce((a, m) => a + stats(m.id).spd, 0) / Math.max(1, living().length);
        const top = Math.max(...livingFoes().map(f => f.spd));
        if (Math.random() < clamp(0.5 + 0.05 * (avg - top), 0.2, 0.9)) { await say('The crew slips away!'); await endBattle(); return 'ran'; }
        await say("Couldn't get away!");
        choice.acts = [];
      }
      const order = [];
      (choice.acts || []).forEach((a, i) => { if (a) order.push({ p: true, i, a, s: (a.t === 'item' ? 100 : 0) + stats(B.party[i].id).spd + rnd(0, 3) }); });
      B.foes.forEach(f => { if (f.hp > 0) order.push({ p: false, f, s: f.spd + rnd(0, 3) }); });
      order.sort((a, b) => b.s - a.s);
      for (const o of order) {
        if (o.p) { const m = B.party[o.i]; if (m.ko || !livingFoes().length) continue; await doAction(m, o.a); }
        else { if (o.f.hp <= 0 || !living().length) continue; await foeTurn(o.f); }
        if (!livingFoes().length) return await win();
        if (!living().length) return await lose();
        if (B.hot >= 100 && !B.hotAnn && living().length) {
          B.hotAnn = true;
          const u = ULTS.filter(k => G.inv[SKILLS[k].ult] > 0).map(k => SKILLS[k].full);
          await say('The HOTBOX is full! ULTIMATE moves are ready under SMOKE' + (u.length ? ': DRAGON EXHALE, ' + u.join(', ') + '.' : '. PUFINTON has DRAGON EXHALE. Craft more ultimates at DA SHOP.'));
        }
      }
      await roundEnd();
      if (!livingFoes().length) return await win();
    }
  }
  async function roundEnd() {
    const notes = [];
    livingFoes().forEach(f => {
      if (f.burn > 0) { const d = Math.max(3, Math.round(f.maxHp * 0.06)); f.hp = Math.max(0, f.hp - d); f.burn--; popup(f, d); notes.push(`${f.name} burns for ${d}.` + (f.hp <= 0 ? ` ${f.name} retreats!` : '')); }
    });
    if (B.regen > 0) { B.regen--; living().forEach(m => { const st = stats(m.id), c = G.members[m.id]; c.chill = Math.min(st.maxChill, c.chill + Math.round(st.maxChill * 0.12)); }); notes.push('The SLOW BURN heals the crew.'); }
    if (B.screen > 0 && --B.screen === 0) notes.push('The smoke screen clears.');
    if (B.guardUp > 0) B.guardUp--;
    if (B.wall > 0 && --B.wall === 0) notes.push('The shield wall drops.');
    B.party.forEach(m => {
      if (m.par > 0 && --m.par === 0 && !m.ko) notes.push(`${m.msg} calms down.`);
      if (m.dry > 0 && --m.dry === 0 && !m.ko) notes.push(`${m.msg}'s cottonmouth is gone.`);
    });
    if (notes.length) await say(notes.join(' '));
  }
  async function chooseAll() {
    const ms = B.party, acts = [];
    let i = 0;
    while (i < ms.length) {
      const m = ms[i];
      if (m.ko) { acts[i] = null; i++; continue; }
      B.chooser = i;
      const r = await chooseFor(m, i);
      if (r === 'back') { let j = i - 1; while (j >= 0 && ms[j].ko) j--; if (j >= 0) i = j; continue; }
      if (r.t === 'run') { B.chooser = -1; return { run: true, sure: !!r.sure, by: m, cost: r.cost || 0 }; }
      acts[i] = r; i++;
    }
    B.chooser = -1;
    return { acts };
  }
  function chooseFoe() {
    const alive = B.foes.map((f, i) => f.hp > 0 ? i : -1).filter(i => i >= 0);
    if (alive.length === 1) return Promise.resolve(alive[0]);
    let k = 0; ui.target = alive[0];
    return new Promise(res => {
      waiter = b => {
        if (b === 'left' || b === 'up') { k = (k + alive.length - 1) % alive.length; ui.target = alive[k]; sfx('blip'); }
        if (b === 'right' || b === 'down') { k = (k + 1) % alive.length; ui.target = alive[k]; sfx('blip'); }
        if (b === 'a') { waiter = null; ui.target = null; sfx('ok'); res(alive[k]); }
        if (b === 'b') { waiter = null; ui.target = null; sfx('blip'); res(-1); }
      };
    });
  }
  async function chooseAlly(koOnly) {
    const idx = B.party.map((m, i) => (koOnly ? m.ko : !m.ko) ? i : -1).filter(i => i >= 0);
    if (!idx.length) { await say(koOnly ? 'Nobody needs reviving.' : 'Nobody can use that.'); return -1; }
    if (idx.length === 1 && !koOnly && B.party.length === 1) return idx[0];
    const j = await menu(idx.map(i => B.party[i].name), { costs: idx.map(i => { const id = B.party[i].id; return G.members[id].chill + '/' + stats(id).maxChill; }) });
    return j < 0 ? -1 : idx[j];
  }
  async function chooseFor(m) {
    while (true) {
      const i = await menu(['FIGHT', 'SMOKE', 'STASH', 'RUN'], { layout: 'cmd', who: m });
      if (i < 0) return 'back';
      if (i === 0) {
        const w = CREW[m.id].weapon;
        if (w.kind === 'one' || w.kind === 'double') { const t = await chooseFoe(); if (t < 0) continue; return { t: 'fight', target: t }; }
        return { t: 'fight' };
      }
      if (i === 1) {
        if (m.dry) { await say(`${m.msg}'s mouth is too dry to smoke. (COTTONMOUTH)`); continue; }
        const list = skillsOf(m.id, true);
        const j = await menu(list.map(s => s.name), { costs: list.map(s => s.ult ? 'x' + G.inv[s.ult] : s.hot ? 'MAX' : String(s.cost)) });
        if (j < 0) continue;
        const s = list[j];
        if (!s.hot && G.members[m.id].haze < s.cost) { await say('Not enough HAZE. An ENERGY DRINK helps.'); continue; }
        if (s.fx === 'flee') { if (B.boss) { await say("Can't outrun this one."); continue; } return { t: 'run', sure: true, cost: s.cost }; }
        if (s.tgt === 'enemy') { const t = await chooseFoe(); if (t < 0) continue; return { t: 'skill', s, target: t }; }
        if (s.tgt === 'ally' || s.tgt === 'ko') { const a = await chooseAlly(s.tgt === 'ko'); if (a < 0) continue; return { t: 'skill', s, ally: a }; }
        return { t: 'skill', s };
      }
      if (i === 2) {
        const list = invList(true);
        if (!list.length) { await say('Nothing in the stash you can use in a fight.'); continue; }
        const j = await menu(list.map(l => l.label), { costs: list.map(l => l.cost) });
        if (j < 0) continue;
        const id = list[j].id;
        const a = ITEMS[id].party || ITEMS[id].bomb ? 0 : await chooseAlly(!!ITEMS[id].revive);
        if (a < 0) continue;
        return { t: 'item', id, ally: a };
      }
      if (i === 3) { if (B.boss) { await say("There's no running from this fight!"); continue; } return { t: 'run' }; }
    }
  }
  function calc(atk, power, def, m, luck) {
    const base = Math.max(1, atk * power * 2 - def);
    let d = base * m * rnd(0.85, 1);
    const crit = Math.random() < luck / 100;
    if (crit) d *= 1.5;
    return { d: Math.max(1, Math.round(d)), crit };
  }
  function popup(f, d) { const L = foeLayout(B.foes.indexOf(f)); popups.push({ x: L.cx, y: L.y + 8, s: String(d), life: 40 }); }
  function dmgFoe(m, f, power, strain) {
    if (f.hp <= 0) return '';
    const st = stats(m.id);
    const ml = strain ? mult(strain, f.strain) : 1.5;
    let pw = power, pre = '';
    if (m.pass) { pw *= 2; m.pass = false; pre = 'Double! '; }
    const r = calc(st.hit, pw, f.guard * (B.wall > 0 ? 1.6 : 1), ml, st.luck);
    f.hp = Math.max(0, f.hp - r.d); f.flash = 20; B.shake = 8; sfx('hit'); popup(f, r.d);
    B.hot = Math.min(100, B.hot + 6);
    let s = pre + (r.crit ? 'Big hit! ' : '') + (strain && ml > 1 ? 'Strain advantage! ' : '') + (ml < 1 ? 'Weak... ' : '') + `${f.name} took ${r.d}.`;
    if (f.hp <= 0) s += ` ${f.name} retreats!`;
    return s;
  }
  function hurt(e, m, power) {
    if (B.screen > 0 && Math.random() < 0.5) return `The smoke hides ${m.msg}. Missed!`;
    const st = stats(m.id), cur = G.members[m.id];
    const r = calc(e.hit, power, st.guard * (B.guardUp > 0 ? 1.5 : 1), 1, 3);
    cur.chill = Math.max(0, cur.chill - r.d); m.flash = 20; B.shake = 10; sfx('hurt');
    B.hot = Math.min(100, B.hot + 8);
    let s = (r.crit ? 'Ouch! ' : '') + `${m.msg} lost ${r.d}.`;
    if (cur.chill <= 0) { m.ko = true; m.par = 0; m.dry = 0; s += ` ${m.msg} is out of CHILL!`; }
    return s;
  }
  async function shootAt(targets, c, big) {
    sfx('puff');
    const n = big ? 12 : 4;
    for (let k = 0; k < n; k++) {
      const f = targets[k % targets.length]; if (!f) break;
      const L = foeLayout(B.foes.indexOf(f));
      const sx = 80 + rnd(-30, 30), sy = 104, tx = L.cx + rnd(-8, 8), ty = L.y + L.size / 2 + rnd(-6, 6), fr = big ? 30 : 22;
      puff(sx, sy, (tx - sx) / fr, (ty - sy) / fr, big ? rnd(5, 9) : rnd(3, 5), c, fr);
      await wait(big ? 2 : 3);
    }
    await wait(big ? 24 : 16);
  }
  async function doAction(m, act) {
    if (m.par > 0 && Math.random() < 0.35) { await say(`${m.msg} is too paranoid to move!`); return; }
    const cur = G.members[m.id];
    if (act.t === 'fight') {
      const w = CREW[m.id].weapon, head = `${m.msg} ${w.verb}`;
      let out = [];
      if (w.kind === 'all') { const fs = livingFoes(); await shootAt(fs, 2); out = fs.map(f => dmgFoe(m, f, w.power, w.strain)); }
      else if (w.kind === 'multi') {
        const n = ri(2, 3);
        for (let k = 0; k < n; k++) { const fs = livingFoes(); if (!fs.length) break; const f = pick(fs); await shootAt([f], 3); out.push(dmgFoe(m, f, w.power, w.strain)); }
      } else {
        let f = B.foes[act.target]; if (!f || f.hp <= 0) f = livingFoes()[0];
        await shootAt([f], 2);
        out.push(dmgFoe(m, f, w.power, w.strain));
        if (w.kind === 'double' && f.hp > 0) out.push(dmgFoe(m, f, w.power, w.strain));
      }
      await say(head + ' ' + out.filter(Boolean).join(' '));
      return;
    }
    if (act.t === 'item' && ITEMS[act.id].bomb) {
      if (!(G.inv[act.id] > 0)) { await say('The stash is out of those.'); return; }
      G.inv[act.id]--; sfx('boom'); itemPop(act.id); B.shake = 14;
      for (let k = 0; k < 22; k++) puff(rnd(10, 150), rnd(30, 90), rnd(-0.4, 0.4), rnd(-0.3, 0.1), rnd(5, 10), 3, 60);
      await wait(25);
      const hit = livingFoes().filter(f => !f.boss || Math.random() < 0.5);
      hit.forEach(f => { f.stun = Math.max(f.stun, 1); });
      await say(`${m.msg} throws a SMOKE BOMB! ` + (hit.length ? hit.map(f => f.name).join(', ') + (hit.length > 1 ? ' are' : ' is') + ' dazed!' : 'It did not faze them.'));
      return;
    }
    if (act.t === 'item') {
      const tgt = B.party[act.ally];
      if (!(G.inv[act.id] > 0)) { await say('The stash is out of those.'); return; }
      const res = applyItem(act.id, tgt.id, tgt);
      if (!res) { await say(`It would not help ${tgt.msg} right now.`); return; }
      G.inv[act.id]--; sfx('heal'); itemPop(act.id); await say(res);
      return;
    }
    const s = act.s;
    if (s.anim) return doUlt(m, act);
    if (s.hot) { if (B.hot < 100) { await say('The HOTBOX is not full.'); return; } B.hot = 0; B.hotAnn = false; }
    else { if (cur.haze < s.cost) { await say(`${m.msg} is out of HAZE.`); return; } cur.haze -= s.cost; }
    const head = `${m.msg} ${s.text}`;
    if (s.tgt === 'enemy') {
      let f = B.foes[act.target]; if (!f || f.hp <= 0) f = livingFoes()[0];
      await shootAt([f], 3);
      let out = '';
      if (s.power) out = dmgFoe(m, f, s.power, s.strain);
      if (s.stun && f.hp > 0 && Math.random() < s.stun) { f.stun = 1; out += ` ${f.name} is dazed!`; }
      if (s.burn && f.hp > 0) { f.burn = s.burn; out += ` ${f.name} is burning!`; }
      if (s.fx === 'jam') {
        const sure = f.key === 'drone' || f.key === 'warden';
        if (sure || Math.random() < 0.5) { f.stun = f.key === 'warden' ? 1 : 2; out = `${f.name} is jammed and can't act!`; } else out = 'The jam bounced off.';
      }
      if (s.fx === 'steal') {
        if (Math.random() < 0.7) { const id = pick(['chips', 'drink', 'burrito', 'drops', 'tea']); G.inv[id] = (G.inv[id] || 0) + 1; out = `Swiped some ${ITEMS[id].name}!`; } else out = 'Nothing in their pockets.';
      }
      await say(head + ' ' + out);
    } else if (s.tgt === 'all') {
      const fs = livingFoes();
      await shootAt(fs, s.hot ? 1 : 2, true);
      if (s.hot) await flash(2);
      const out = fs.map(f => { let t = dmgFoe(m, f, s.power, s.strain); if (s.stun && f.hp > 0 && Math.random() < s.stun) { f.stun = 1; t += ` ${f.name} is dazed!`; } return t; });
      await say(head + ' ' + out.join(' '));
    } else if (s.tgt === 'party') {
      sfx('puff');
      for (let k = 0; k < 8; k++) { puff(rnd(20, 140), rnd(10, 30), rnd(-0.2, 0.2), rnd(0.05, 0.2), rnd(4, 7), 2, 50); }
      if (s.fx === 'screen') { B.screen = 3; await say(head + ' The crew disappears into the smoke for 3 turns.'); }
      if (s.fx === 'heal') { living().forEach(t => { const st = stats(t.id), c = G.members[t.id]; c.chill = Math.min(st.maxChill, c.chill + Math.round(st.maxChill * s.pct)); }); sfx('heal'); await say(head + ' The crew recovers CHILL.'); }
      if (s.fx === 'regen') { B.regen = 3; await say(head + ' The crew will heal for 3 turns.'); }
      if (s.fx === 'cure') { living().forEach(t => { t.par = 0; t.dry = 0; }); B.guardUp = 3; await say(head + ' Statuses cleared, and GUARD is up for 3 turns.'); }
    } else if (s.tgt === 'ally') {
      const t = B.party[act.ally];
      if (t.ko) { await say(`${t.msg} is down.`); return; }
      t.pass = true; await say(`${m.msg} ${s.text} ${t.msg}. ${t.msg}'s next hit does double!`);
    } else if (s.tgt === 'ko') {
      const t = B.party[act.ally];
      if (!t.ko) { await say(`${t.msg} is already up.`); return; }
      t.ko = false; G.members[t.id].chill = Math.round(stats(t.id).maxChill * s.pct); sfx('heal');
      await say(`${head} ${t.msg} is back up!`);
    }
  }
  // ================= ULTIMATES =================
  const CINE_LEN = { cross: 170, bong: 190, blunt: 130, hurricane: 170, dragon: 120 };
  async function cinematic(kind) {
    B.cine = { kind, t: 0 }; sfx('ult');
    const len = CINE_LEN[kind];
    const hitAt = { cross: 112, bong: 140, blunt: 80, hurricane: 70, dragon: 60 }[kind];
    await wait(hitAt); sfx('boom'); B.shake = 22;
    await wait(len - hitAt);
    B.cine = null;
  }
  async function doUlt(m, act) {
    const s = act.s;
    if (B.hot < 100) { await say('The HOTBOX is not full.'); return; }
    if (s.ult && !(G.inv[s.ult] > 0)) { await say(`Out of ${ITEMS[s.ult].name}S.`); return; }
    B.hot = 0; B.hotAnn = false;
    if (s.ult) G.inv[s.ult]--;
    const show = cinematic(s.anim);
    await say(`${m.msg} ${s.text}`);
    await show;
    const fs = livingFoes(); let out = [];
    if (s.id === 'blunt') {
      let f = B.foes[act.target]; if (!f || f.hp <= 0) f = fs[0];
      out.push(dmgFoe(m, f, s.power, null));
    } else if (s.hits) {
      for (let k = 0; k < s.hits; k++) { const l = livingFoes(); if (!l.length) break; out.push(dmgFoe(m, pick(l), s.power, null)); }
      B.screen = Math.max(B.screen, 3); out.push('The crew hides in the leftover haze for 3 turns.');
    } else {
      out = fs.map(f => { let t = dmgFoe(m, f, s.power, s.strain); if (s.stun && f.hp > 0 && (!f.boss || Math.random() < 0.5)) { f.stun = 1; t += ` ${f.name} is seeing stars!`; } return t; });
    }
    if (s.heal) {
      B.party.forEach(a => { const st = stats(a.id), c = G.members[a.id]; if (a.ko) a.ko = false; c.chill = st.maxChill; a.par = 0; a.dry = 0; });
      sfx('heal'); out.push('A heavenly glow washes over the crew. Everyone is back to full CHILL!');
    }
    await say(out.filter(Boolean).join(' '));
  }
  // giant pixel title banner across the top
  function cineTitle(t, name) {
    const y = t < 12 ? -20 + t * 2 : 4;
    R(0, y, 160, 18, 0); R(0, y + 1, 160, 1, 2); R(0, y + 16, 160, 1, 2);
    txt(name, 80 - name.length * 4, y + 5, (tick >> 2) % 2 ? 3 : 2);
  }
  function rays(cx, cy, n, len, rot, c, th = 2) { for (let k = 0; k < n; k++) { const a = rot + k * Math.PI * 2 / n; stickPx(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, th, c); } }
  function ring(cx, cy, r, c) { for (let k = 0; k < 40; k++) { const a = k * Math.PI / 20; R(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r * 0.6 - 1, 3, 3, c); } }
  function drawCine() {
    const c = B.cine, t = c.t;
    const fx = B.foes.map((f, i) => f.hp > 0 ? foeLayout(i) : null).filter(Boolean);
    if (c.kind === 'cross') {
      R(0, 0, 160, 96, 0);
      for (let k = 0; k < 30; k++) R((hash(k, 3) % 160), (hash(k, 9) % 96), 1, 1, (k + (tick >> 3)) % 3 ? 1 : 3);
      const cy = t < 60 ? -40 + t * 1.6 : 56, cx = 80;
      const spin = t < 60 ? (60 - t) * 0.06 : 0;
      const arm = (a, len) => { const x1 = cx + Math.cos(a + spin) * len, y1 = cy + Math.sin(a + spin) * len; stickPx(cx, cy, x1, y1, 7, 0); stickPx(cx, cy, x1, y1, 4, 3); return [x1, y1]; };
      const tips = [arm(Math.PI, 46), arm(0, 46), arm(-Math.PI / 2, 34)]; arm(Math.PI / 2, 30);
      discPx(cx, cy, 5, 0); discPx(cx, cy, 3, 2);
      if (t > 62) tips.forEach(([x, y], i) => { if (t > 62 + i * 10) { discPx(x, y, 4 + ((tick >> 2) % 2), (tick >> 2) % 2 ? 2 : 3); if (tick % 2) puff(x, y, rnd(-0.3, 0.3), rnd(-0.8, -0.3), rnd(2, 4), 3, 30); } });
      if (t > 100) { const r = (t - 100) * 3; ring(cx, cy, r, 3); ring(cx, cy, r * 0.7, 2); rays(cx, cy, 8, Math.min(120, r * 1.4), t * 0.05, 2, 3); }
      if (t > 108 && t < 116) R(0, 0, 160, 96, 3);
      cineTitle(t, 'MIGHTY CROSS JOINT');
    }
    if (c.kind === 'bong') {
      R(0, 0, 160, 96, 0);
      const rise = t < 40 ? 96 - t * 1.8 : 24;
      const X = 62, Y = rise;
      R(X + 8, Y, 20, 48, 3); R(X + 10, Y, 16, 48, 1); R(X + 6, Y - 3, 24, 3, 3);
      R(X, Y + 44, 36, 26, 3); R(X + 2, Y + 46, 32, 22, 1);
      const water = Y + 56; R(X + 2, water, 32, Y + 68 - water, 2);
      stickPx(X + 30, Y + 52, X + 44, Y + 38, 3, 3); R(X + 40, Y + 33, 10, 6, 3); R(X + 41, Y + 34, 8, 3, 2);
      if (t > 40 && t < 130) {
        if (tick % 3 === 0) sfx('bubble');
        for (let k = 0; k < 6; k++) { const by = water + 8 - ((t * 2 + k * 11) % 14); R(X + 6 + k * 5, by, 3, 3, 3); }
        const fill = Math.min(44, (t - 40) * 0.6); R(X + 10, Y + 44 - fill, 16, fill, 3);
        if ((tick >> 2) % 2) discPx(X + 45, Y + 33, 3, 3);
      }
      if (t > 120) {
        rays(80, 30, 12, 140, t * 0.03, 1, 3); rays(80, 30, 12, 140, t * 0.03 + 0.26, 2, 1);
        const hy = 10 + Math.sin(t / 8) * 2; R(64, hy, 32, 3, 3); R(62, hy + 1, 2, 1, 3); R(96, hy + 1, 2, 1, 3);
      }
      if (t > 136) { for (let k = 0; k < 3; k++) puff(rnd(0, 160), rnd(20, 96), rnd(-1, 1), rnd(-0.6, 0), rnd(8, 14), 3, 50); }
      if (t > 138 && t < 146) R(0, 0, 160, 96, 3);
      cineTitle(t, 'GODLY BONG RIP');
    }
    if (c.kind === 'blunt') {
      if (t < 76) R(0, 0, 160, 96, 0);
      const a = t < 40 ? -2.4 : t < 80 ? -2.4 + (t - 40) * 0.075 : 0.6;
      const px = 30, py = 90, len = 110;
      const x1 = px + Math.cos(a) * len, y1 = py + Math.sin(a) * len;
      if (t >= 60 && t < 82) for (let k = 1; k < 4; k++) { const b = a - k * 0.12; stickPx(px, py, px + Math.cos(b) * len, py + Math.sin(b) * len, 2, 1); }
      stickPx(px, py, x1, y1, 12, 0); stickPx(px, py, x1, y1, 8, 1);
      for (let k = 2; k < 10; k++) { const q = k / 10; R(px + (x1 - px) * q - 1, py + (y1 - py) * q - 1, 2, 2, 0); }
      discPx(x1, y1, 6, (tick >> 2) % 2 ? 2 : 3);
      if (tick % 2) puff(x1, y1, rnd(-0.5, 0.5), rnd(-1, -0.3), rnd(2, 5), 3, 24);
      if (t > 80) { const L = fx[0] || { cx: 80, y: 40, size: 32 }; const r = Math.min(30, (t - 80) * 2); rays(L.cx, L.y + L.size / 2, 10, r + 10, 0, 3, 3); discPx(L.cx, L.y + L.size / 2, Math.max(1, 14 - (t - 80) / 3), 3); }
      if (t > 80 && t < 86) R(0, 0, 160, 96, 3);
      cineTitle(t, 'BLUNT FORCE');
    }
    if (c.kind === 'hurricane') {
      const cx = 20 + Math.min(120, t * 0.9), base = 92;
      for (let k = 0; k < 14; k++) {
        const y = base - k * 6, w = 6 + k * 3.2, a = tick * 0.25 + k * 0.7;
        const ox = Math.cos(a) * w * 0.4;
        ellipse(Math.round(cx + ox), y, Math.round(w), 2, k % 2 ? 3 : 2);
        if (tick % 4 === 0) puff(cx + ox + rnd(-w, w), y, rnd(-1.5, 1.5), rnd(-0.5, 0.2), rnd(2, 4), 3, 20);
      }
      if (t > 70) fx.forEach(L => { if ((tick >> 2) % 2) R(L.x, L.y, L.size, L.size, 3); });
      cineTitle(t, 'HAZE HURRICANE');
    }
    if (c.kind === 'dragon') {
      R(0, 0, 160, 96, 0);
      const hx = -30 + t * 2.2, hy = 50 + Math.sin(t / 6) * 6;
      for (let k = 12; k >= 0; k--) { const x = hx - k * 9, y = 50 + Math.sin((t - k * 4) / 6) * 8; discPx(x, y, 9 - k * 0.4, k % 2 ? 2 : 3); }
      R(hx, hy - 10, 18, 14, 3); R(hx + 18, hy - 6, 8, 6, 3); R(hx + 18, hy + 2, 8, 4, 3); R(hx + 8, hy - 8, 3, 3, 0); R(hx + 2, hy - 15, 3, 6, 2); R(hx + 9, hy - 16, 3, 7, 2);
      if (t > 50) for (let k = 0; k < 4; k++) puff(hx + 26, hy, rnd(2, 4), rnd(-0.6, 0.6), rnd(4, 8), (k % 2) + 2, 26);
      cineTitle(t, 'DRAGON EXHALE');
    }
  }
  function randMember() { const l = living(); return l.length ? pick(l) : null; }
  async function hitOne(e, pw, verb) { const t = randMember(); if (!t) return; await say(`${e.name} ${verb}! ` + hurt(e, t, pw)); }
  async function hitAll(e, pw, verb) { const out = living().map(t => hurt(e, t, pw)); await say(`${e.name} ${verb}! ` + out.join(' ')); }
  async function statusOne(e, st, verb) {
    const t = randMember(); if (!t) return;
    if (st === 'par') { t.par = 3; await say(`${e.name} ${verb} ${t.msg}! ${t.msg} feels PARANOID.`); }
    else { t.dry = 3; await say(`${e.name} ${verb} ${t.msg}! ${t.msg} gets COTTONMOUTH.`); }
  }
  async function steal(e, verb) {
    const have = Object.keys(G.inv).filter(k => G.inv[k] > 0);
    if (!have.length) return hitOne(e, 1, 'shoves');
    const id = pick(have); G.inv[id]--;
    await say(`${e.name} ${verb} and takes your ${ITEMS[id].name}!`);
  }
  function summon(key) {
    const f = makeFoe(key, CH.lv[1]);
    const slot = B.foes.findIndex(x => x.hp <= 0);
    if (slot >= 0) B.foes[slot] = f; else if (B.foes.length < 3) B.foes.push(f); else return false;
    return true;
  }
  const adds = e => B.foes.filter(f => f.hp > 0 && f !== e).length;
  const AI = {
    trooper: e => Math.random() < 0.3 ? statusOne(e, 'par', 'writes a ticket for') : hitOne(e, 1, 'swings a baton'),
    k9: e => Math.random() < 0.25 && hasItems() ? steal(e, 'sniffs out your stash') : hitOne(e, 1, 'pounces'),
    drone: e => Math.random() < 0.3 ? statusOne(e, 'dry', 'scans') : hitOne(e, 1.1, 'zaps'),
    riot: async e => { if (Math.random() < 0.3 && !B.wall) { B.wall = 2; await say(`${e.name} raises a SHIELD WALL! The cops' GUARD goes way up.`); } else await hitOne(e, 0.9, 'shield-bashes'); },
    agent: e => Math.random() < 0.35 && hasItems() ? steal(e, 'bumps into you') : hitOne(e, 1.2, 'tries to bust you'),
    async crane(e) {
      if (e.tele) { e.tele = false; return hitOne(e, 2.2, 'lunges with the CUFFS'); }
      if (B.turn % 4 === 3) { e.tele = true; return say('CRANE reaches for his cuffs...'); }
      if (e.hp < e.maxHp * 0.5 && (e.heals || 0) < 2 && Math.random() < 0.4) { e.heals = (e.heals || 0) + 1; e.hp = Math.min(e.maxHp, e.hp + 20); return say('CRANE radios for backup. A trooper tosses him a donut. +20!'); }
      if (Math.random() < 0.35) return statusOne(e, 'par', 'yells through a MEGAPHONE at');
      const t = randMember(); let s = 'CRANE does a BATON COMBO! ' + hurt(e, t, 0.75); if (!t.ko) s += ' ' + hurt(e, t, 0.75); return say(s);
    },
    async hollis(e) {
      if (B.turn % 3 === 0 && adds(e) < 2) { summon('k9'); return say('SGT. HOLLIS whistles. A K-9 UNIT bounds in!'); }
      if (Math.random() < 0.3) return statusOne(e, 'par', 'points a RADAR GUN at');
      const t = randMember(); let s = 'HOLLIS swings his FLASHLIGHT twice! ' + hurt(e, t, 0.7); if (!t.ko) s += ' ' + hurt(e, t, 0.7); return say(s);
    },
    async marlowe(e) {
      const r = Math.random();
      if (r < 0.25 && hasItems()) return steal(e, 'shouts SEIZE IT');
      if (r < 0.6) return hitAll(e, 0.7, 'fires the WATER CANNON');
      if (r < 0.8) { const t = randMember(); t.par = 3; t.dry = 3; return say(`MARLOWE serves ${t.msg} a SEARCH WARRANT! PARANOID and COTTONMOUTH.`); }
      return hitOne(e, 1.3, 'swings a boat hook');
    },
    async warden(e) {
      if (e.tele) { e.tele = false; return hitAll(e, 1.5, 'OVERCHARGES'); }
      if (B.turn % 4 === 3) { e.tele = true; return say('WARDEN DRONE glows red. It is charging up...'); }
      if (B.turn % 5 === 0 && adds(e) < 2) { summon('drone'); return say('WARDEN DRONE launches a DRONE!'); }
      if (Math.random() < 0.3) { living().forEach(t => { t.dry = 2; }); return say('WARDEN DRONE fires a BLACKOUT BEAM! The whole crew gets COTTONMOUTH.'); }
      return hitOne(e, 1.2, 'fires a laser');
    },
    async voss(e) {
      if (B.turn % 3 === 0) { const o = ['SATIVA', 'INDICA', 'HYBRID']; e.strain = o[(o.indexOf(e.strain) + 1) % 3]; return say(`VOSS changes his disguise. Now ${e.strain}!`); }
      const r = Math.random();
      if (r < 0.2) { living().forEach(t => { t.par = 2; }); return say('VOSS plays back a WIRETAP. The whole crew feels PARANOID.'); }
      if (r < 0.4 && hasItems()) return steal(e, 'picks your pocket');
      return hitOne(e, 1.5, 'throws a hard jab');
    },
    async combine(e) {
      if (e.tele) { e.tele = false; return hitAll(e, 1.4, 'swings the THRESHER'); }
      if (B.turn % 3 === 2) { e.tele = true; return say('THE COMBINE revs its engine. The blades start spinning...'); }
      if (Math.random() < 0.5) return hitAll(e, 0.75, 'HARVESTS everything in its path');
      const t = randMember(); t.dry = 2; return say('THE COMBINE fires a GRAIN BLAST! ' + hurt(e, t, 1.2) + (t.ko ? '' : ` ${t.msg} gets COTTONMOUTH.`));
    },
    async kask(e) {
      const n = e.phase2 && Math.random() < 0.6 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        if (!living().length) return;
        if (e.tele && B.turn > e.teleTurn) { e.tele = false; await hitOne(e, 2.1, 'executes the TAKEDOWN'); continue; }
        if (!e.tele && B.turn % 4 === 3) { e.tele = true; e.teleTurn = B.turn; await say('KASK gives the ARREST ORDER. Something big is coming next turn...'); continue; }
        if (B.turn % 5 === 0 && adds(e) < 1) { summon('riot'); await say('KASK calls in a RIOT COP!'); continue; }
        if (e.hp < e.maxHp * 0.35 && !e.healed) { e.healed = true; e.hp = Math.min(e.maxHp, e.hp + 200); await say('KASK steadies herself. +200.'); continue; }
        if (Math.random() < 0.3) await statusOne(e, 'par', 'stares down');
        else await hitOne(e, 1.2, 'strikes');
      }
    }
  };
  async function foeTurn(f) {
    if (f.stun > 0) { f.stun--; await say(`${f.name} is dazed in the smoke...`); return; }
    await AI[f.key](f);
  }
  async function gainXp(n) {
    G.xp += n;
    while (G.xp >= xpNeed()) {
      G.xp -= xpNeed(); G.lv++;
      G.party.forEach(id => { const st = stats(id); G.members[id].chill = st.maxChill; G.members[id].haze = st.maxHaze; });
      sfx('level');
      await say(`The crew reached LV ${G.lv}! CHILL and HAZE refilled.`);
      for (const id of G.party) for (const [k, lv, flag] of CREW[id].skills) if (lv === G.lv && (!flag || G.flags[flag])) await say(`${CREW[id].msg} learned ${SKILLS[k].name}!`);
    }
  }
  async function win() {
    await wait(20);
    const xp = B.foes.reduce((a, f) => a + f.xpv, 0), cash = B.foes.reduce((a, f) => a + f.cashv, 0);
    G.cash += cash;
    await say(B.boss ? `${B.foes[0].name} is beaten! Got ${xp} XP and $${cash}.` : `The Task Force retreats! Got ${xp} XP and $${cash}.`);
    if (!B.boss && Math.random() < 0.3) { const id = pick(['chips', 'drink', 'chips', 'burrito', 'drops']); G.inv[id] = (G.inv[id] || 0) + 1; await say('They dropped some ' + ITEMS[id].name + '!'); }
    if (xp) await gainXp(xp);
    await endBattle();
    return 'win';
  }
  async function endBattle() {
    await flash(2);
    G.party.forEach(id => { if (G.members[id].chill <= 0) G.members[id].chill = 1; });
    B = null; G.safe = 3; state = 'world'; setSong('world', TRANS[G.ch]);
  }
  async function lose() {
    await say('The whole crew is out of CHILL...');
    await flash(2); B = null;
    const lost = Math.floor(G.cash / 2); G.cash -= lost;
    state = 'card'; setSong(null);
    const met = G.flags['met' + G.ch];
    await card(`The Task Force takes $${lost} and lets you go with a warning. This time.\n\nYou wake up ${met ? 'at the smoke spot.' : 'back where you started.'}`, 'BUSTED.');
    G.party.forEach(id => { const st = stats(id); G.members[id].chill = st.maxChill; G.members[id].haze = st.maxHaze; });
    G.safe = 3;
    const p = met ? CH.spot : CH.start;
    pl.tx = p[0]; pl.ty = p[1]; pl.dir = p[2]; pl.moving = false; pl.prog = 0;
    state = 'world'; setSong('world', TRANS[G.ch]);
    return 'lose';
  }

  // ================= update =================
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function update() {
    tick++;
    while (pq.length) {
      const b = pq.shift();
      if (waiter) { waiter(b); continue; }
      if (state === 'world' && !busy && !pl.moving) {
        if (b === 'a') interact();
        if (b === 'start') run(phone);
      }
    }
    if (state === 'mini' && MG) stepMini();
    if (ui.reveal) ui.reveal.t++;
    if (ui.pop && ++ui.pop.t > 70) ui.pop = null;
    if (B && B.cine) B.cine.t++;
    for (let i = timers.length - 1; i >= 0; i--) if (--timers[i].f <= 0) { const t = timers.splice(i, 1)[0]; t.res(); }
    if (ui.text && ui.text.n < ui.text.total) ui.text.n += ui.text.card ? 1 : 2;
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.x += p.vx; p.y += p.vy; if (--p.life <= 0) puffs.splice(i, 1); }
    for (let i = popups.length - 1; i >= 0; i--) { popups[i].y -= 0.3; if (--popups[i].life <= 0) popups.splice(i, 1); }
    if (B) {
      if (B.shake) B.shake--;
      B.foes.forEach(f => { if (f.flash) f.flash--; f.disp += (f.hp - f.disp) * 0.15; });
      B.party.forEach(m => { if (m.flash) m.flash--; });
    }
    if (state === 'world' && !busy && !waiter) {
      if (pl.moving) {
        pl.prog += 2;
        if (pl.prog % 8 === 0) pl.frame ^= 1;
        if (pl.prog >= 16) {
          const [dx, dy] = DIRS[pl.dir]; pl.tx += dx; pl.ty += dy; pl.moving = false; pl.prog = 0;
          run(onStep);
        }
      } else {
        const d = ['up', 'down', 'left', 'right'].find(k => held[k]);
        if (d) { pl.dir = d; const [dx, dy] = DIRS[d]; if (walkable(pl.tx + dx, pl.ty + dy)) pl.moving = true; }
      }
    }
  }

  // ================= render =================
  function drawWorld() {
    const [dx, dy] = DIRS[pl.dir];
    const px = pl.tx * 16 + (pl.moving ? dx * pl.prog : 0), py = pl.ty * 16 + (pl.moving ? dy * pl.prog : 0);
    const mw = map[0].length * 16, mh = map.length * 16;
    const camX = Math.round(clamp(px - 72, 0, mw - W)), camY = Math.round(clamp(py - 64, 0, mh - H));
    const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16);
    for (let ty = y0; ty <= y0 + 9; ty++) for (let tx = x0; tx <= x0 + 10; tx++) {
      if (!map[ty] || tx >= map[ty].length) continue;
      drawTile(map[ty][tx], tx * 16 - camX, ty * 16 - camY, tx, ty);
    }
    npcs().forEach(n => {
      const x = n.x * 16 - camX, y = n.y * 16 - camY;
      if (n.look) drawChar(n.look, 'down', ((tick >> 5) + n.x) % 4 === 0 ? 1 : 0, x, y);
      else { ctx.save(); drawFoeSprite(n.foes[0], x, y, 16); ctx.restore(); }
      if (n.kind === 'host' && !G.flags['met' + G.ch] && (tick >> 4) % 2) { R(x + 7, y - 7, 2, 4, 0); R(x + 7, y - 2, 2, 1, 0); }
    });
    drawChar('puf', pl.dir, pl.moving ? pl.frame : 0, px - camX, py - camY);
    const under = map[pl.ty][pl.tx];
    if ((under === 'w' || under === 'r') && !pl.moving) R(px - camX + 2, py - camY + 13, 12, 3, 2);
  }
  function ellipse(cx, cy, rx, ry, c) { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2)); R(cx - w, cy + dy, 2 * w, 1, c); } }
  function drawFoeSprite(key, X, Y, size) {
    const s = size / 48;
    const P = (x, y, w, h, c) => R(X + x * s, Y + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
    const d = FOES[key];
    if (d && d.look) {
      drawChar(d.look, 'down', 0, X, Y, size / 16);
      if (d.shield) { P(2, 18, 20, 28, 0); P(4, 20, 16, 24, 2); P(4, 28, 16, 3, 3); }
      if (key === 'crane') { P(38, 24, 8, 5, 1); P(44, 22, 4, 9, 1); }
      if (key === 'marlowe') { P(0, 42, 48, 6, 0); P(2, 43, 44, 4, 1); }
      return;
    }
    if (key === 'k9') {
      const wag = (tick >> 3) % 2;
      P(3, 22 - wag * 2, 6, 2, 0);
      P(8, 22, 26, 14, 0); P(14, 23, 14, 9, 2); P(18, 25, 6, 2, 3);
      P(30, 12, 14, 13, 0); P(31, 7, 3, 6, 0); P(38, 7, 3, 6, 0);
      P(37, 16, 2, 2, 3); P(42, 20, 3, 2, 1);
      [10, 16, 26, 31].forEach(o => P(o, 35, 4, 9, 0));
      return;
    }
    if (key === 'drone' || key === 'warden') {
      const big = key === 'warden';
      const b = Math.round(Math.sin(tick / 12) * 2), sp = (tick >> 2) % 2;
      const yy = b;
      P(4 + sp * 2, yy + 10, 16 - sp * 4, 2, 0); P(28 + sp * 2, yy + 10, 16 - sp * 4, 2, 0);
      P(11, yy + 12, 2, 4, 0); P(35, yy + 12, 2, 4, 0);
      P(10, yy + 15, 28, 3, 0);
      P(13, yy + 17, 22, 16, 0); P(14, yy + 18, 20, 14, big ? 1 : 2);
      P(19, yy + 21, 10, 8, 0); P(21, yy + 23, 6, 4, big && (tick >> 3) % 2 ? 3 : 1); P(23, yy + 24, 2, 2, 3);
      P(16, yy + 33, 2, 6, 0); P(30, yy + 33, 2, 6, 0);
      if (big) { P(23, yy + 2, 2, 8, 0); P(21, yy, 6, 3, 1); P(6, yy + 36, 36, 3, 0); }
      return;
    }
    if (key === 'combine') {
      const t = (tick >> 2) % 2;
      P(2, 10, 34, 24, 0); P(3, 11, 32, 22, 1); P(8, 16, 22, 2, 0); P(8, 22, 22, 2, 0);
      P(30, 2, 16, 20, 0); P(32, 4, 12, 8, 2);
      P(8, 2, 5, 8, 0);
      P(0, 32, 48, 10, 0); for (let i = 0; i < 6; i++) P(2 + i * 8 + t * 2, 33, 3, 8, 3);
      P(6, 40, 12, 8, 0); P(28, 40, 12, 8, 0); P(10, 42, 4, 4, 2); P(32, 42, 4, 4, 2);
    }
  }
  function bar(x, y, w, frac, c) { R(x, y, w, 5, 0); R(x + 1, y + 1, Math.max(0, Math.round((w - 2) * clamp(frac, 0, 1))), 3, c); }

  // ================= item icons (16-unit grid, any scale) =================
  // a thick line made of squares: joints, stems, swinging blunts
  function stickPx(x0, y0, x1, y1, th, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) { const t = i / n; R(x0 + (x1 - x0) * t - th / 2, y0 + (y1 - y0) * t - th / 2, th, th, c); }
  }
  function discPx(cx, cy, r, c) { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy))); R(cx - w, cy + dy, 2 * w + 1, 1, c); } }
  function drawIcon(icon, X, Y, s) {
    const P = (x, y, w, h, c) => R(X + x * s, Y + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
    const L = (x0, y0, x1, y1, th, c) => stickPx(X + x0 * s, Y + y0 * s, X + x1 * s, Y + y1 * s, Math.max(1, th * s), c);
    const D = (cx, cy, r, c) => discPx(X + cx * s, Y + cy * s, r * s, c);
    const blink = (tick >> 3) % 2;
    switch (icon) {
      case 'gummy':
        P(4, 1, 3, 3, 0); P(9, 1, 3, 3, 0); P(4, 3, 8, 5, 0); P(3, 7, 10, 7, 0); P(3, 13, 4, 2, 0); P(9, 13, 4, 2, 0);
        P(5, 2, 1, 1, 2); P(10, 2, 1, 1, 2); P(5, 4, 6, 3, 2); P(4, 8, 8, 5, 2); P(4, 13, 2, 1, 2); P(10, 13, 2, 1, 2);
        P(6, 5, 1, 1, 0); P(9, 5, 1, 1, 0); P(7, 9, 2, 3, 3); break;
      case 'brownie':
        P(2, 5, 12, 9, 0); P(3, 6, 10, 7, 1); P(3, 6, 10, 2, 0); P(4, 6, 2, 1, 3); P(9, 7, 2, 1, 3); P(5, 10, 1, 1, 0); P(9, 11, 1, 1, 0); P(12, 5, 2, 2, 3); break;
      case 'cookie':
        D(8, 8, 7, 0); D(8, 8, 6, 3); [[5, 5], [10, 6], [7, 9], [11, 10], [5, 11]].forEach(([a, b]) => P(a, b, 2, 2, 0)); P(8, 4, 1, 1, 2); P(4, 8, 1, 1, 2); P(12, 8, 1, 1, 1); break;
      case 'papers':
        P(5, 1, 6, 3, 0); P(6, 1, 4, 2, 3); P(3, 3, 10, 11, 0); P(4, 4, 8, 9, 2); P(4, 4, 8, 3, 3); P(6, 9, 4, 2, 0); break;
      case 'cone':
        for (let i = 0; i < 11; i++) P(3 + i * 0.4, 2 + i, 10 - i * 0.8, 1, 0);
        for (let i = 1; i < 10; i++) P(4 + i * 0.4, 2 + i, 8 - i * 0.8, 1, 3);
        P(3, 1, 10, 2, 0); P(4, 1, 8, 1, 2); P(7, 13, 2, 2, 1); break;
      case 'wrap':
        L(3, 12, 13, 4, 4, 0); L(3, 12, 13, 4, 2.4, 2); for (let i = 1; i < 5; i++) P(3 + i * 2, 11 - i * 1.6, 1, 1, 0); P(12, 3, 2, 2, 1); break;
      case 'spoon': case 'bowl':
        L(7, 9, 14, 6, 3, 0); L(7, 9, 14, 6, 1.4, 2); D(5, 9, 4, 0); D(5, 9, 3, 2);
        if (icon === 'bowl') { D(5, 8, 2, 3); P(4, 7, 1, 1, 2); P(6, 8, 1, 1, 0); if (blink) P(4, 3, 2, 2, 3); } else D(5, 9, 1, 0);
        P(10, 7, 1, 1, 3); break;
      case 'bong': case 'bongp':
        P(5, 0, 6, 1, 0); P(6, 1, 4, 11, 0); P(7, 1, 2, 10, 3); P(3, 10, 10, 5, 0); P(4, 11, 8, 3, 3); P(4, 12, 8, 2, 2);
        L(10, 11, 13, 8, 1.6, 0); P(12, 6, 3, 2, 0); P(12, 6, 3, 1, icon === 'bongp' ? 2 : 1);
        if (icon === 'bongp' && blink) { P(13, 3, 2, 2, 3); P(12, 1, 1, 1, 3); }
        P(7, 12 - ((tick >> 3) % 3), 1, 1, 3); break;
      case 'screen':
        D(8, 8, 6, 0); D(8, 8, 5, 3); for (let i = 4; i <= 12; i += 2) { P(i, 3, 1, 10, 1); P(3, i, 10, 1, 1); } break;
      case 'juice': case 'juice2': case 'chaser': {
        const big = icon === 'chaser';
        P(7, 0, 2, 1, 0); P(6, 1, 4, 3, 0); P(7, 2, 2, 1, 1);
        P(big ? 3 : 5, 4, big ? 10 : 6, 11, 0); P(big ? 4 : 6, 5, big ? 8 : 4, 9, icon === 'juice2' ? 3 : 2);
        P(big ? 5 : 6, 8, big ? 6 : 4, 3, icon === 'juice2' ? 1 : 3);
        if (big) { D(4, 3, 2, 3); D(12, 2, 2, 3); D(8, 1, 2, 3); }
      } break;
      case 'grinder':
        P(2, 4, 12, 10, 0); P(3, 5, 10, 8, 3); P(3, 8, 10, 1, 0); for (let i = 3; i < 13; i += 2) P(i, 3, 1, 1, 0); P(4, 6, 2, 1, 2); P(5, 10, 6, 1, 2); if (blink) P(12, 1, 1, 3, 3); break;
      case 'lighter':
        P(5, 6, 6, 9, 0); P(6, 7, 4, 7, 2); P(5, 3, 6, 3, 0); P(6, 4, 4, 1, 1); P(9, 2, 2, 2, 0);
        P(7, blink ? 0 : 1, 2, 3, 3); P(7, 2, 1, 1, 1); break;
      case 'bomb':
        D(7, 10, 5, 0); D(7, 10, 4, 1); P(4, 7, 2, 2, 3); L(9, 5, 13, 1, 1.4, 0); if (blink) { P(12, 0, 3, 1, 3); P(13, -1, 1, 3, 3); } break;
      case 'box':
        P(4, 2, 3, 4, 3); P(9, 1, 3, 5, 1); P(4, 2, 3, 1, 0); P(2, 6, 12, 8, 0); P(3, 7, 10, 6, 2); P(1, 4, 14, 3, 0); P(2, 5, 12, 1, 3); P(6, 9, 4, 2, 3); break;
      case 'joint':
        L(2, 13, 13, 3, 2.6, 0); L(2, 13, 13, 3, 1.2, 3); P(2, 12, 2, 2, 1); P(12, 2, 2, 2, blink ? 2 : 3); if (blink) P(14, 0, 1, 1, 3); break;
      case 'blunt':
        L(2, 13, 13, 3, 3.8, 0); L(2, 13, 13, 3, 2.2, 1); for (let i = 1; i < 5; i++) P(3 + i * 2, 11 - i * 1.8, 1, 1, 0); P(12, 2, 2, 2, blink ? 2 : 3); break;
      case 'cross':
        L(1, 8, 15, 8, 2.6, 0); L(8, 2, 8, 15, 2.6, 0); L(1, 8, 15, 8, 1.2, 3); L(8, 2, 8, 15, 1.2, 3);
        P(0, 7, 2, 2, blink ? 2 : 3); P(14, 7, 2, 2, blink ? 3 : 2); P(7, 1, 2, 2, blink ? 2 : 3); P(7, 14, 2, 2, 1); break;
    }
  }
  function drawBattle() {
    const sh = B.shake ? (B.shake % 4 < 2 ? 2 : -2) : 0;
    ctx.save(); ctx.translate(sh, 0);
    R(-4, 0, 168, 96, 3);
    for (let x = 0; x < 160; x += 6) R(x + ((tick >> 4) % 6), 46, 3, 1, 2);
    ellipse(80, 88, 74, 5, 2);
    B.foes.forEach((f, i) => {
      if (f.hp <= 0 && !f.flash) return;
      if (f.flash && (tick >> 2) % 2) return;
      const L = foeLayout(i);
      drawFoeSprite(f.key, L.x, L.y, L.size);
    });
    ctx.restore();
    B.foes.forEach((f, i) => {
      if (f.hp <= 0) return;
      const L = foeLayout(i);
      bar(L.cx - 15, 90, 30, f.disp / f.maxHp, 2);
      if (ui.target === i && (tick >> 3) % 2) { R(L.cx - 3, L.y - 8, 7, 1, 0); R(L.cx - 2, L.y - 7, 5, 1, 0); R(L.cx - 1, L.y - 6, 3, 1, 0); R(L.cx, L.y - 5, 1, 1, 0); }
      if (f.stun) txt('Z', L.cx + L.size / 2 - 4, L.y - 2, 1);
    });
    puffs.forEach(drawPuff);
    popups.forEach(p => { txt(p.s, p.x - p.s.length * 4 + 1, p.y + 1, 3); txt(p.s, p.x - p.s.length * 4, p.y, 1); });
    B.party.forEach((m, i) => {
      const x = 1 + i * 53, st = stats(m.id), c = G.members[m.id];
      if (m.flash && (tick >> 2) % 2) return;
      box(x, 0, 52, 28);
      const tags = []; if (m.ko) tags.push('KO'); if (m.par) tags.push('PAR'); if (m.dry) tags.push('DRY');
      const label = tags.length && (tick >> 6) % 2 ? tags[(tick >> 7) % tags.length] : m.name;
      txt(label, x + 5, 5, B.chooser === i ? 1 : 0);
      bar(x + 5, 14, 42, c.chill / st.maxChill, 2);
      bar(x + 5, 20, 42, c.haze / st.maxHaze, 1);
    });
    if (B.cine) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 160, 96); ctx.clip(); ctx.translate(sh, 0); drawCine(); puffs.forEach(drawPuff); ctx.restore(); }
    txt('HOT', 2, 30, B.hot >= 100 && (tick >> 3) % 2 ? 1 : 0);
    R(28, 31, 130, 6, 0); R(29, 32, Math.round(128 * B.hot / 100), 4, B.hot >= 100 ? 1 : 2);
  }
  function palm(x, y, c) {
    R(x, y, 3, 60, c);
    R(x - 22, y - 2, 47, 5, c); R(x - 18, y + 3, 6, 3, c); R(x + 15, y + 3, 6, 3, c); R(x - 10, y - 8, 22, 3, c); R(x - 4, y - 11, 10, 3, c);
  }
  function drawTitle() {
    R(0, 0, 160, 144, 0);
    for (let i = 0; i < 9; i++) { const y = 46 + i * 3; const w = Math.round(2 * Math.sqrt(Math.max(0, 26 * 26 - (y - 72) ** 2))); if (i % 3 !== 2) R(80 - w / 2, y, w, 2, 1); }
    R(0, 72, 160, 72, 2);
    for (let y = 76; y < 144; y += 5) { const o = ((tick >> 3) + y) % 10; for (let x = -10 + o; x < 160; x += 22) R(x, y, 8, 1, 0); }
    for (let y = 75; y < 100; y += 4) { const w = 30 - (y - 75); R(80 - w / 2, y, w, 1, 1); }
    palm(16, 70, 0); palm(140, 60, 0);
    R(0, 128, 160, 16, 0);
    txt('12/11', 21, 10, 1, 24); txt('12/11', 19, 8, 3, 24);
    txt('JOURNEY TO THE WEST', 4, 36, 2);
    if (!ui.menu && (tick >> 5) % 2) txt('PRESS A', 52, 132, 3);
    if (ui.menu) txt('A STONER RPG', 32, 132, 2);
  }
  function drawUI() {
    const p = ui.panel;
    if (p) {
      box(p.x, p.y, p.w, p.h);
      const lh = p.dense ? 10 : 11;
      p.lines.forEach((l, i) => txt(l, p.x + 8, p.y + 7 + i * lh, p.head && i === 0 ? 1 : 0));
    }
    const m = ui.menu;
    if (m) {
      if (m.layout === 'cmd') {
        box(0, 96, 160, 48);
        const w = m.who, st = stats(w.id), c = G.members[w.id];
        txt(w.name, 8, 102, 1);
        R(8, 115, 5, 5, 2); txt(c.chill + '/' + st.maxChill, 16, 114, 0);
        R(8, 127, 5, 5, 1); txt(c.haze + '/' + st.maxHaze, 16, 126, 0);
        R(84, 100, 1, 40, 0);
        m.items.forEach((it, i) => { txt(it, 100, 101 + i * 10, 0); if (i === m.idx) cursor(90, 101 + i * 10); });
      } else {
        if (m.info) {
          const id = m.info[m.idx], it = ITEMS[id];
          box(0, 0, 160, 94);
          txt(m.title || '', 8, 7, 1); const cs = '$' + G.cash; txt(cs, 152 - cs.length * 8, 7, 0);
          R(6, 17, 148, 1, 1);
          const bob = Math.round(Math.sin(tick / 10) * 2);
          R(8, 24, 36, 36, 1); R(9, 25, 34, 34, 0);
          drawIcon(it.icon, 10, 26 + bob, 2);
          const have = it.key ? (hasKey(id) ? 'OWN' : '') : (G.inv[id] ? 'x' + G.inv[id] : '');
          if (have) txt(have, 26 - have.length * 4, 66, 1);
          wrap(it.desc || '', 13).slice(0, 6).forEach((l, i) => txt(l, 50, 24 + i * 11, 0));
        }
        const top_ = m.x !== undefined;
        const rows = top_ ? m.items.length : 3;
        const x = top_ ? m.x : 0, y = top_ ? m.y : 96, w = m.w || 160;
        const h = top_ ? rows * 12 + 12 : 48;
        box(x, y, w, h);
        const first = clamp(m.idx - rows + 1, 0, Math.max(0, m.items.length - rows));
        for (let i = 0; i < rows && first + i < m.items.length; i++) {
          const idx = first + i, yy = y + 8 + i * 12;
          txt(m.items[idx], x + 16, yy, 0);
          if (m.costs) { const c = m.costs[idx]; txt(c, x + w - 8 - c.length * 8, yy, 1); }
          if (idx === m.idx) cursor(x + 6, yy);
        }
        if (first > 0) R(x + w / 2 - 2, y + 3, 4, 1, 0);
        if (first + rows < m.items.length) R(x + w / 2 - 2, y + h - 4, 4, 1, 0);
      }
    }
    if (ui.target !== null && B && B.foes[ui.target]) {
      const f = B.foes[ui.target];
      box(0, 96, 160, 48);
      txt(f.name, 8, 104, 0); txt(f.strain + '  LV ' + f.lv, 8, 116, 1); txt('A: GO  B: BACK', 8, 128, 0);
    }
    if (ui.reveal) {
      const r = ui.reveal, k = Math.min(1, r.t / 14);
      R(0, 0, 160, 96, 0);
      rays(80, 50, 12, 110, r.t * 0.02, 1, 3);
      discPx(80, 50, Math.round(28 * k), 2); discPx(80, 50, Math.round(25 * k), 0);
      const sc = 1 + 2 * k, bob = Math.round(Math.sin(r.t / 7) * 3);
      drawIcon(r.icon, 80 - 8 * sc, 50 - 8 * sc + bob, sc);
      for (let i = 0; i < 6; i++) { const a = r.t * 0.05 + i * Math.PI / 3, sx = 80 + Math.cos(a) * 38, sy = 50 + Math.sin(a) * 30; if ((r.t >> 2) % 3 !== i % 3) { R(sx, sy - 2, 1, 5, 3); R(sx - 2, sy, 5, 1, 3); } }
      if (r.t > 10) txt('NEW ITEM!', 44, 4, (r.t >> 3) % 2 ? 3 : 2);
    }
    if (ui.pop) {
      const p = ui.pop, y = 70 - Math.min(30, p.t * 0.8);
      if (p.t < 60 || (p.t >> 1) % 2) { R(64, y - 2, 32, 32, 0); R(65, y - 1, 30, 30, 3); drawIcon(p.icon, 64, y - 2, 2); }
    }
    const t = ui.text;
    if (t) {
      let left = Math.floor(t.n);
      const done = t.n >= t.total;
      if (t.card) {
        R(0, 0, 160, 144, 0);
        let y0 = 12;
        if (t.title) { txt(t.title, Math.round(80 - t.title.length * 8), 12, 1, 16); y0 = 40; }
        t.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; txt(s, 8, y0 + i * 11, 3); });
        if (done && (tick >> 4) % 2) { R(146, 134, 7, 1, 2); R(147, 135, 5, 1, 2); R(148, 136, 3, 1, 2); R(149, 137, 1, 1, 2); }
      } else {
        box(0, 96, 160, 48);
        if (t.name) { const w = t.name.length * 8 + 12; box(2, 84, w, 14); txt(t.name, 8, 88, 1); }
        t.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; txt(s, 8, 104 + i * 12, 0); });
        if (done && (tick >> 4) % 2) { R(146, 134, 7, 1, 0); R(147, 135, 5, 1, 0); R(148, 136, 3, 1, 0); R(149, 137, 1, 1, 0); }
      }
    }
    if (ui.flash) R(0, 0, 160, 144, 0);
    if (ui.fade > 0) { const hh = Math.ceil(ui.fade * 6); for (let y = 0; y < 144; y += 6) R(0, y, 160, hh, 0); }
  }
  function render() {
    if (state === 'title') drawTitle();
    else if (state === 'world') drawWorld();
    else if (state === 'battle' && B) drawBattle();
    else if (state === 'mini') drawMini();
    else if (state === 'boot') { R(0, 0, 160, 144, 0); txt('LOADING', 52, 68, 3); }
    else R(0, 0, 160, 144, 0);
    if (state !== 'battle') puffs.forEach(drawPuff);
    drawUI();
  }

  // ================= boot =================
  async function title() {
    state = 'title'; setPal(1); setSong(null);
    await new Promise(res => { waiter = b => { if (b === 'a' || b === 'start') { waiter = null; sfx('ok'); res(); } }; });
    setSong('world');
    const saved = readSave();
    const opts = saved ? ['CONTINUE', 'NEW TRIP'] : ['NEW TRIP'];
    let i = -1;
    while (i < 0) i = await menu(opts, { x: 40, y: 92, w: 80 });
    if (opts[i] === 'CONTINUE') {
      applyState(saved); state = 'world'; setSong('world', TRANS[G.ch]);
      await wait(10);
      await say(`${CH.state}, ${CH.place}. ` + objective());
    } else { G = freshGame(); await enterChapter(1); }
  }
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(100, now - last); last = now;
    while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
    render();
    requestAnimationFrame(frame);
  }
  function start(data) {
    const go = () => {
      if (data && data.G) { applyState(data); state = 'world'; setSong('world', TRANS[G.ch]); }
      else run(title);
    };
    const fontLoad = document.fonts && document.fonts.load ? document.fonts.load('8px "Press Start 2P"') : Promise.resolve();
    Promise.race([fontLoad, new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(go);
  }

  if (TEST) {
    window.__1211 = {
      get G() { return G; }, set G(v) { G = v; }, get state() { return state; }, get B() { return B; }, get map() { return map; }, get busy() { return busy; }, get waiter() { return waiter; },
      pl, CHAPTERS, FOES, CREW, freshGame, loadChapter, enterChapter, buildMap, walkable, npcs, update, render, pq, run, battle, hostTalk, npcTalk, bossTalk, phone, onStep, interact, join, stats, title, gainXp, BLOCK, ui
    };
    return;
  }
  requestAnimationFrame(frame);
  if (location.hash === '#dev') window.__dev = { get G() { return G; }, set G(v) { G = v; }, pl, get state() { return state; }, get map() { return map; }, get inShop() { return inShop; }, get B() { return B; }, get busy() { return busy; }, get waiter() { return !!waiter; }, get MG() { return MG; }, run, enterShop, battle, enterChapter, loadChapter, freshGame, CHAPTERS, buildMap, BLOCK, shopSpot, ITEMS, SKILLS, ui, walkable, npcs, save };
  if (window.claude && window.claude.hot && typeof window.claude.hot.snapshot === 'function') {
    try { window.claude.hot.snapshot(() => (G && (state === 'world' || state === 'battle')) ? { G, pos: inShop ? { x: inShop.x, y: inShop.y, dir: inShop.dir } : { x: pl.tx, y: pl.ty, dir: pl.dir } } : {}); } catch (e) {}
  }
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
})();
