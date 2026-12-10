/* 12/11 — 16-bit edition. World, UI, battles and main loop. */
'use strict';

// ================= state =================
let G = null, CH = CHAPTERS[1], map = [];
const pl = { tx: 6, ty: 19, dir: 'up', moving: false, prog: 0, frame: 0, wf: 0 };
let trail = [];
const SAVE_KEY = '1211-16bit-save-v1';
function freshGame() {
  return { ch: 1, lv: 1, xp: 0, cash: 10, inv: { chips: 2, burrito: 0, gumbo: 0, drink: 1, tea: 0, drops: 0, brew: 0 }, keys: {}, party: ['puf'], members: { puf: { chill: 30, haze: 10 } }, flags: {}, safe: 0, bonus: 0 };
}
function stats(id) {
  const c = CREW[id], L = G.lv - 1, b = c.base, g = c.grow, K = G.keys || {};
  return { maxChill: b[0] + g[0] * L, maxHaze: b[1] + g[1] * L + G.bonus * 2, hit: b[2] + g[2] * L + (K.grinder ? 2 : 0), guard: b[3] + g[3] * L, spd: b[4] + g[4] * L, luck: b[5] + g[5] * L + G.bonus + (K.lighter ? 3 : 0) };
}
function activeIds() { return G.party.slice(0, 3); }
const duoUnlocked = () => !!(G.flags.duo || G.ch >= 5);
function duosFor(id) {
  if (!duoUnlocked() || !B || B.hot < 50) return [];
  const up = B.party.filter(m => !m.ko).map(m => m.id);
  return Object.keys(DUOS).filter(k => { const p = DUOS[k].pair; return p.includes(id) && p.every(x => up.includes(x)); })
    .map(k => Object.assign({ id: k, duo: true, cost: 0 }, DUOS[k], { name: DUOS[k].name }));
}
function skillsOf(id, inBattle) {
  const list = CREW[id].skills.filter(([k, lv, flag]) => G.lv >= lv && (!flag || G.flags[flag])).map(([k]) => Object.assign({ id: k }, SKILLS[k]));
  if (inBattle && B && B.hot >= 100) {
    if (id === 'puf') list.push(Object.assign({ id: 'dragon' }, SKILLS.dragon));
    ULTS.forEach(k => { if (G.inv[SKILLS[k].ult] > 0) list.push(Object.assign({ id: k }, SKILLS[k])); });
  }
  if (inBattle && B) list.push(...duosFor(id));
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
  placeStorefront(n, m);
  return m;
}
function loadChapter(n) { if (G.ch !== n) G.heat = 0; G.ch = n; CH = CHAPTERS[n]; setTheme(n); map = buildMap(n); inShop = null; }
function resetTrail() { trail = []; for (let i = 0; i < 60; i++) trail.push({ x: pl.tx * 16, y: pl.ty * 16, dir: pl.dir }); }
function npcs() {
  if (inShop) return SHOP_NPCS.slice();
  const out = [];
  if (CH.host) out.push(Object.assign({ kind: 'host' }, CH.host));
  if (CH.npc) out.push(Object.assign({ kind: 'npc' }, CH.npc));
  if (CH.boss && !G.flags['beat' + G.ch]) out.push(Object.assign({ kind: 'boss' }, CH.boss));
  return out;
}
function npcAt(x, y) { return npcs().find(n => n.x === x && n.y === y); }
const BLOCK = new Set(['~', 'P', 'f', 'X', '#', 'R', 'N', 'D', 'K', 'k', 'T', 'V', 'W', 'm', 'S', '^', 'o', 'Q', 'b', 'h', 'L', 'O', 'C']);
function walkable(x, y) {
  if (!map[y] || x < 0 || x >= map[y].length) return false;
  if (BLOCK.has(map[y][x])) return false;
  return !npcAt(x, y);
}
function save() {
  const pos = inShop ? { x: inShop.x, y: inShop.y, dir: inShop.dir } : { x: pl.tx, y: pl.ty, dir: pl.dir };
  try { localStorage.setItem(G.ep === 'vegas' ? VEGAS_KEY : SAVE_KEY, JSON.stringify({ G, pos })); return true; } catch (e) { return false; }
}
function readSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function applyState(data) {
  G = data.G; G.keys = G.keys || {}; loadChapter(G.ch);
  pl.tx = data.pos.x; pl.ty = data.pos.y; pl.dir = data.pos.dir || 'down'; pl.moving = false; pl.prog = 0;
  resetTrail();
}

// ================= UI primitives =================
let state = 'boot', tick = 0, busy = false, B = null;
const ui = { qte: null, text: null, menu: null, panel: null, flash: 0, target: null, caption: null, banner: null };
const timers = [], puffs = [], popups = [], sparks = [];
const wait = f => new Promise(res => timers.push({ f, res }));
const NAME_LOOK = { PUFINTON: 'puf', MANGO: 'mango', KENNY: 'kenny', CRANE: 'crane', DOT: 'dot', LURLEEN: 'lurleen', HOLLIS: 'hollis', JEAN: 'jean', EARL: 'earl', MARLOWE: 'marlowe', WREN: 'wren', MOSS: 'moss', STRIKE: 'strike', DEE: 'dee', VOSS: 'voss', POPS: 'pops', JUNE: 'june', ROSA: 'rosa', KASK: 'kask', NEWS: 'anchor' };
function wrap(text, n = 30) {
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
  const battleBox = state === 'battle';
  const look = name && NAME_LOOK[name];
  const lines = wrap(text, battleBox ? 37 : (name ? 30 : 36));
  for (let i = 0; i < lines.length; i += 3) await showText(lines.slice(i, i + 3), { name, look, battle: battleBox });
  if (!keep) ui.text = null;
}
async function talk(lines) { for (const l of lines) { if (typeof l === 'string') await say(l); else await say(l[1], l[0]); } }
async function card(text, title) {
  const lines = wrap(text, 34);
  const per = title ? 8 : 10;
  for (let i = 0; i < lines.length; i += per) await showText(lines.slice(i, i + per), { card: true, title: i === 0 ? title : null });
  ui.text = null;
}
function menu(items, o = {}) {
  ui.menu = Object.assign({ items, idx: o.start || 0 }, o);
  return new Promise(res => {
    waiter = b => {
      const m = ui.menu, n = m.items.length;
      if (m.layout === 'cmd') {
        if (b === 'up' || b === 'down') { m.idx = m.idx ^ 1; sfx('blip'); }
        if (b === 'left' || b === 'right') { m.idx = m.idx ^ 2; sfx('blip'); }
      } else {
        if (b === 'up' || b === 'left') { m.idx = (m.idx + n - 1) % n; sfx('blip'); }
        if (b === 'down' || b === 'right') { m.idx = (m.idx + 1) % n; sfx('blip'); }
      }
      if (b === 'a') { waiter = null; ui.menu = null; sfx('ok'); res(m.idx); }
      if (b === 'b' && !m.noBack) { waiter = null; ui.menu = null; sfx('blip'); res(-1); }
    };
  });
}
// ================= timed hits =================
// A bar sweeps left to right. Press A in the green to hit harder (or, when an enemy attacks, to brace and take less).
function qte(kind, label) {
  if (TEST || !G || G.flags.noTimed || !B) return Promise.resolve(1);
  const def = kind === 'def';
  const q = { kind, label: label || (def ? 'BRACE! PRESS A' : 'TIMED HIT! PRESS A'), t: 0, dur: def ? 36 : 44, lo: def ? 0.72 : 0.68, hi: def ? 0.9 : 0.88, done: false };
  ui.qte = q;
  return new Promise(res => {
    q.finish = pressed => {
      if (q.done) return;
      q.done = true; waiter = null;
      const pos = q.t / q.dur, mid = (q.lo + q.hi) / 2;
      let mul = 1;
      if (pressed && pos >= q.lo && pos <= q.hi) {
        const perfect = Math.abs(pos - mid) < 0.035;
        if (def) { mul = perfect ? 0.3 : 0.5; q.result = perfect ? 'PERFECT BLOCK!' : 'BLOCKED!'; q.col = '#36d6c3'; }
        else { mul = perfect ? 1.4 : 1.2; q.result = perfect ? 'PERFECT!' : 'NICE!'; q.col = perfect ? '#ffe14a' : '#7affc0'; if (perfect) B.hot = Math.min(100, B.hot + 6); }
        sfx(perfect ? 'crit' : 'ok');
      } else { q.result = pressed ? (pos < q.lo ? 'TOO EARLY' : 'TOO LATE') : 'MISSED IT'; q.col = '#a8a0c8'; }
      q.mark = pos;
      wait(16).then(() => { if (ui.qte === q) ui.qte = null; });
      res(mul);
    };
    waiter = b => { if (b === 'a') q.finish(true); };
  });
}
function drawQte() {
  const q = ui.qte; if (!q || state !== 'battle') return;
  const x = 96, y = 54, w = 128;
  win(56, y - 5, 208, 32, q.kind === 'def' ? ['#1a3a4a', '#0a1a2a'] : ['#2a1a5a', '#140c30']);
  stxt(q.done ? q.result : q.label, x + w / 2, y, q.done ? q.col : '#ffe14a', 8, 'center');
  R(x, y + 12, w, 8, OUT); R(x + 1, y + 13, w - 2, 6, '#2a1a3a');
  R(x + 1 + Math.round(q.lo * (w - 2)), y + 13, Math.round((q.hi - q.lo) * (w - 2)), 6, q.kind === 'def' ? '#36d6c3' : '#7affc0');
  const mx = (q.lo + q.hi) / 2; R(x + 1 + Math.round(mx * (w - 2)), y + 13, 1, 6, '#ffffff');
  const pos = q.done ? q.mark : q.t / q.dur;
  R(x + Math.round(pos * (w - 2)), y + 10, 3, 12, OUT); R(x + 1 + Math.round(pos * (w - 2)), y + 11, 1, 10, q.done ? q.col : '#ff5fae');
}
async function brace(e) { B.defMul = await qte('def', e.name + '! BRACE (A)'); }
// ================= heat =================
// Every fight in a state raises HEAT. More heat, more patrols, tougher squads, more cash. A session at the smoke spot cools it off.
const heatOf = () => (G && G.heat) || 0;
async function addHeat(n) {
  const before = heatOf(); G.heat = clamp(before + n, 0, 100);
  if (before < 50 && G.heat >= 50) await say('UNKNOWN: Scanners are lighting up with your name. Lay low at the smoke spot to cool off.', 'BURNER');
  if (before < 80 && G.heat >= 80) await say('UNKNOWN: You are WANTED in ' + CH.state + '. Bigger squads, but they carry more cash.', 'BURNER');
}
function drawHeat() {
  if (state !== 'world' || inShop || !G || (ui.banner && ui.banner.a > 0)) return;
  const h = heatOf(), wanted = h >= 80;
  if (h <= 0 && !G.flags.heatSeen) return;
  G.flags.heatSeen = true;
  const x = 4, y = 4;
  win(x, y, 100, 20, wanted && (tick >> 4) % 2 ? ['#6a1020', '#2a0610'] : ['#2a1a5a', '#140c30']);
  stxt(wanted ? 'WANTED' : 'HEAT', x + 6, y + 6, wanted ? '#ff5a5a' : '#ffe14a');
  const bx = x + (wanted ? 58 : 42), bw = 100 - (bx - x) - 6;
  R(bx, y + 7, bw, 6, OUT); R(bx + 1, y + 8, bw - 2, 4, '#2a1a3a');
  R(bx + 1, y + 8, Math.round((bw - 2) * h / 100), 4, h >= 80 ? '#ff3a4a' : h >= 50 ? '#ff8a3a' : '#ffe14a');
}
function waitAB() { return new Promise(res => { waiter = b => { if (b === 'a' || b === 'b') { waiter = null; sfx('blip'); res(); } }; }); }
async function flash(times = 3) { for (let i = 0; i < times; i++) { ui.flash = 1; await wait(4); ui.flash = 0; await wait(4); } }
function win(x, y, w, h, tint) {
  R(x + 1, y, w - 2, h, OUT); R(x, y + 1, w, h - 2, OUT);
  R(x + 1, y + 1, w - 2, h - 2, '#cfc4e8');
  R(x + 2, y + 2, w - 4, h - 4, OUT);
  bands(x + 3, y + 3, w - 6, h - 6, tint || ['#3a2a7a', '#1a1040'], Math.max(2, Math.min(8, h / 6 | 0)));
  R(x + 3, y + 3, w - 6, 1, 'rgba(255,255,255,0.18)');
}
function cursor(x, y) { const o = (tick >> 3) % 2; R(x + o, y, 6, 7, OUT); R(x + o + 1, y + 1, 3, 5, '#ff5fae'); R(x + o + 4, y + 2, 1, 3, '#ff5fae'); R(x + o + 1, y + 1, 1, 1, '#ffd0e8'); }
function puff(x, y, vx, vy, r, c, life) { puffs.push({ x, y, vx, vy, r, c, life, max: life }); }
function drawPuff(p) {
  const k = 1 - p.life / p.max, r = Math.max(1, Math.round(p.r * (0.6 + 0.8 * k)));
  alpha(Math.min(1, (p.life / p.max) * 1.6), () => { disc(p.x, p.y, r + 1, shade(p.c, 0.7)); disc(p.x, p.y, r, p.c); disc(p.x - r / 3, p.y - r / 3, Math.max(1, r / 2 | 0), shade(p.c, 1.15)); });
}
function spark(x, y, c) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sparks.push({ x, y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, c, life: 16 }); } }
async function run(fn) { busy = true; try { await fn(); } finally { busy = false; } }

// ================= world scripts =================
function objective() {
  const n = G.ch, C = CH;
  if (C.objective) return C.objective();
  if (!G.flags['met' + n]) return (C.arrive[0][1] || '').replace(/^\*bzzt\*\n/, '');
  if (!G.flags['beat' + n]) return `${C.host.name}: Get past ${C.boss.name} to leave ${C.state}. Aim for about LV ${C.rec} first. You are LV ${G.lv}.`;
  if (n < 7) return `${C.host.name}: The road out of ${C.state} is open. Keep going west.`;
  return 'You made it. Colorado. The Line is behind you.';
}
async function enterChapter(n) {
  loadChapter(n);
  pl.tx = CH.start[0]; pl.ty = CH.start[1]; pl.dir = CH.start[2]; pl.moving = false; pl.prog = 0;
  resetTrail();
  setSong(null);
  if (n === 1) await CH.intro(); else await roadScene(n);
  SC = null; letterbox = 0;
  state = 'world'; setSong('world', TRANS[n]);
  ui.banner = { a: 0, title: CH.state, sub: CH.place };
  await fadeTo(0, 30);
  tween(ui.banner, { a: 1 }, 20).then(() => wait(120)).then(() => tween(ui.banner, { a: 0 }, 30));
  await wait(20);
  await talk(CH.arrive);
  save();
}
async function session() {
  sfx('puff');
  ui.warm = 1;
  for (let k = 0; k < 18; k++) { puff(rnd(80, 240), rnd(70, 120), rnd(-0.2, 0.2), rnd(-0.6, -0.3), rnd(4, 9), '#e8e0f0', 80); await wait(3); }
  await wait(40);
  G.party.forEach(id => { const st = stats(id); G.members[id].chill = st.maxChill; G.members[id].haze = st.maxHaze; });
  const cooled = heatOf() > 0; G.heat = 0;
  const ok = save();
  const others = G.party.filter(id => id !== 'puf');
  const flavor = others.length ? SESSION_LINES[pick(others)] + ' ' : '';
  sfx('heal'); ui.warm = 0;
  await say(flavor + 'Everyone is restored.' + (cooled ? ' You laid low, and the HEAT is gone.' : '') + (ok ? ' Spot saved.' : ' (This browser blocked saving.)'));
}
async function shop() {
  const ids = CH.shop;
  while (true) {
    ui.panel = { x: 8, y: 8, w: 96, h: 26, lines: ['$' + G.cash] };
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
    const i = await menu(['SESSION', 'SNACKS', 'TALK', 'LEAVE'], { x: 204, y: 8, w: 108 });
    ui.text = null;
    if (i === 0) await session();
    else if (i === 1) await shop();
    else if (i === 2) { G.flags.tip = (G.flags.tip || 0) + 1; await say(CH.tips[G.flags.tip % CH.tips.length], CH.host.name); }
    else { await say(CH.host.bye, CH.host.name); return; }
  }
}
async function npcTalk() {
  const N = CH.npc, k = 'npc' + G.ch;
  if (!G.flags[k]) {
    G.flags[k] = true;
    await talk(N.first);
    if (N.gift) { G.inv[N.gift[0]] = (G.inv[N.gift[0]] || 0) + N.gift[1]; sfx('ok'); await say('Got ' + N.gift[1] + ' ' + ITEMS[N.gift[0]].name + '.'); }
    if (N.job) await offerJob(N);
  } else if (N.job && await jobTalk(N)) {
    // handled by the job
  } else {
    G.flags.nt = (G.flags.nt || 0) + 1;
    await say(N.lines[G.flags.nt % N.lines.length], N.name);
  }
}
// ---- side jobs: knock out a number of one foe type for an NPC ----
const jobKey = () => 'job' + G.ch;
async function offerJob(N) {
  await talk(N.job.ask);
  G.flags[jobKey()] = 'on'; G.kills = G.kills || {}; G.kills[jobKey()] = 0;
  sfx('ok'); await say(`SIDE JOB: ${N.job.title}. Beat ${N.job.n} ${FOES[N.job.foe].name}S. Check TEXTS on the burner for progress.`);
}
async function jobTalk(N) {
  const st = G.flags[jobKey()], have = (G.kills && G.kills[jobKey()]) || 0;
  if (!st) { await offerJob(N); return true; }
  if (st === 'paid') return false;
  if (have < N.job.n) { await say(`${have} of ${N.job.n} ${FOES[N.job.foe].name}S so far. Keep at it!`, N.name); return true; }
  await talk(N.job.done);
  const r = N.job.reward, got = [];
  for (const k in r.inv || {}) { G.inv[k] = (G.inv[k] || 0) + r.inv[k]; got.push(r.inv[k] + ' ' + ITEMS[k].name); }
  if (r.cash) { G.cash += r.cash; got.push('$' + r.cash); }
  G.flags[jobKey()] = 'paid'; sfx('level');
  await say('SIDE JOB DONE! Got ' + got.join(', ') + '.');
  return true;
}
function jobLine() {
  const N = CH.npc; if (!N || !N.job || G.flags[jobKey()] !== 'on') return '';
  const have = Math.min(N.job.n, (G.kills && G.kills[jobKey()]) || 0);
  return ` SIDE JOB ${N.job.title}: ${have}/${N.job.n} ${FOES[N.job.foe].name}S` + (have >= N.job.n ? `. Go see ${N.name}!` : '.');
}
async function bossTalk() {
  const Bo = CH.boss;
  if (!G.flags['met' + G.ch]) { await talk(Bo.block); return; }
  await talk(Bo.pre);
  await vsSplash(Bo.foes[0]);
  const r = await battle(Bo.foes.slice(), { boss: true });
  if (r !== 'win') return;
  G.flags['beat' + G.ch] = true;
  await talk(Bo.post);
  if (CH.afterBoss) await CH.afterBoss();
  if (G.ch === 7) { await ending(); return; }
  if (G.ch === 8) { await vegasEnding(); return; }
  save();
}
async function ending() {
  G.flags.done = true; save();
  await fadeTo(1, 40);
  await endingScene();
  const rare = [1, 2, 3, 4, 5, 6, 7].filter(n => G.flags['rare' + n]).length;
  await card('At dawn the crew walks across the Colorado line. Nobody stops them.\n\nThe snow is quiet. Somebody starts laughing, and then everybody is.', 'THE LINE');
  if (G.flags.forgave && G.flags.strikeSaved) await card('Strike crosses last, carrying everyone\'s bags and a bruise shaped like a Task Force baton. He says it is the least he can do. Nobody argues. Nobody calls him a snitch ever again.');
  else if (G.flags.forgave) await card('Strike crosses last, carrying everyone\'s bags. He says it is the least he can do. Nobody argues.');
  else if (G.flags.strikeReturned) await card('Strike walks the crew to the Line, shakes Puf\'s hand, and drives back to Oklahoma with the alley crew. He leaves the back room unlocked. Always.');
  else await card('Back in Oklahoma, Strike reopens the alley. He leaves the back room unlocked. Always.');
  if (G.flags.kaskReveal) await card('Commander Kask files her report: SUBJECTS NOT LOCATED. Then she turns off a phone with a 719 number and drops it in the snow.');
  await card('Dot drives tourists through the mountains in a borrowed truck. Jean opens a gumbo spot in Denver with a line around the block.\n\nWren rebuilds the network for the next person who has to run.');
  await card('Pops grows something legal for the first time in fifty years and complains that it feels wrong.\n\nMango, Kenny, Lurleen, Earl, Moss, Dee, June and Rosa all get a postcard.');
  await card('And Pufinton sits on a porch in the mountains, takes a slow hit, and for the first time since 12/11 he is not looking over his shoulder.');
  if (rare === 7) { G.flags.trueEnd = true; await fadeTo(1, 30); await seedsScene(); }
  await fadeTo(1, 30);
  await creditsRoll();
  await card(`You found ${rare} of 7 rare strains.\nParty LV ${G.lv}.\n\n` + (rare === 7 ? 'TRUE ENDING: THE SEVEN SEEDS.\n\nThanks for playing.' : 'Find all 7 rare strains for the true ending.\n\nThanks for playing.'), 'THE END');
  await title();
}
async function interact() {
  const dx = { left: -1, right: 1 }[pl.dir] || 0, dy = { up: -1, down: 1 }[pl.dir] || 0;
  const x = pl.tx + dx, y = pl.ty + dy;
  const n = npcAt(x, y);
  if (shopInteract(x, y, n)) return;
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
  if (t === 'v' && CH.vision) { await CH.vision(pl.tx, pl.ty); return; }
  if (t === 'r') {
    map[pl.ty][pl.tx] = 'w'; G.flags['rare' + G.ch] = true; G.bonus++; sfx('level');
    for (let i = 0; i < 3; i++) spark(pl.tx * 16 + 8, pl.ty * 16, ['#ff6af0', '#ffe14a', '#36d6c3'][i]);
    const names = ['', 'FLORIDA MANGO HAZE', 'BAMA BLUE DREAM', 'DELTA KUSH', 'OZARK OG', 'ROUTE 66 DIESEL', 'PRAIRIE GOLD', 'ROCKY MOUNTAIN HIGH'];
    await say('You found a RARE STRAIN: ' + names[G.ch] + '! The whole crew gets +2 max HAZE and +1 LUCK.');
    return;
  }
  if (t === 'E' && G.flags['beat' + G.ch] && G.ch < 7) { await fadeTo(1, 30); await enterChapter(G.ch + 1); return; }
  if (t === 'w') {
    if (G.safe > 0) { G.safe--; return; }
    const h = heatOf();
    if (Math.random() < 0.08 + h * 0.0009) {
      const cap = Math.min(3, CH.group + (h >= 50 ? 1 : 0));
      const n = Math.min(cap, 1 + (Math.random() < 0.5 ? 1 : 0) + (Math.random() < 0.3 ? 1 : 0) + (h >= 50 && Math.random() < 0.4 ? 1 : 0));
      const keys = []; for (let i = 0; i < n; i++) keys.push(pick(CH.pool));
      if (h >= 80 && keys.length < 3 && Math.random() < 0.4) keys.push(G.ch >= 3 ? pick(['agent', 'riot']) : 'trooper');
      await battle(keys, {});
    }
  }
}
// battle=true hides crafting supplies and ultimate fuel (ultimates live under SMOKE)
function invList(battle) { return ITEM_ORDER.filter(id => G.inv[id] > 0 && !(battle && (ITEMS[id].craft || ITEMS[id].ult))).map(id => ({ id, label: ITEMS[id].name, cost: 'x' + G.inv[id] })); }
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
  if (it.cure) { if (actor) { actor.par = 0; actor.dry = 0; } return `${nm} uses EYE DROPS. Clear eyes, clear head.`; }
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
    if (IT.craft) { await say(`Use ${IT.name} with CRAFT on the burner phone, or at the rolling table in DA SHOP.`); continue; }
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
  const sk = skillsOf(id).map(s => '  ' + s.name);
  return [c.full, c.role + '  LV ' + G.lv, 'CHILL ' + cur.chill + '/' + st.maxChill + '   HAZE ' + cur.haze + '/' + st.maxHaze, 'HIT ' + st.hit + '  GUARD ' + st.guard + '  SPD ' + st.spd + '  LUCK ' + st.luck, 'WEAPON: ' + c.weapon.name + ' (' + c.weapon.strain + ')', 'SMOKE:', ...sk];
}
async function phone() {
  sfx('ok');
  while (true) {
    ui.panel = { x: 8, y: 8, w: 144, h: 52, lines: ['BURNER PHONE', '$' + G.cash + '  HEAT ' + heatOf(), 'LV ' + G.lv + '  ' + CH.state], head: true };
    const items = ['CREW', 'STASH', 'CRAFT', 'TEXTS'];
    if (G.party.length > 3) items.push('ORDER');
    items.push(G.flags.noTimed ? 'TIMED: OFF' : 'TIMED: ON');
    items.push('CLOSE');
    const i = await menu(items, { x: 204, y: 8, w: 108 });
    ui.panel = null;
    const pickd = items[i];
    if (pickd === 'CREW') {
      const j = G.party.length > 1 ? await menu(G.party.map(id => CREW[id].name), { x: 204, y: 8, w: 108 }) : 0;
      if (j < 0) continue;
      const id = G.party[j];
      ui.panel = { x: 8, y: 8, w: 304, h: 164, lines: statLines(id), dense: true, look: CREW[id].look };
      if (id === 'puf') ui.panel.lines.splice(2, 0, 'XP ' + G.xp + '/' + xpNeed());
      await waitAB(); ui.panel = null;
    } else if (pickd === 'STASH') await stashField();
    else if (pickd === 'CRAFT') await craftMenu();
    else if (pickd === 'TEXTS') await say(objective() + jobLine(), 'TEXTS');
    else if (pickd && pickd.startsWith('TIMED')) { G.flags.noTimed = !G.flags.noTimed; await say(G.flags.noTimed ? 'Timed hits are OFF. Attacks and hits land at normal strength.' : 'Timed hits are ON. Press A in the green for bonus damage and blocks.'); }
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
  const e = Object.assign({}, d, { key, lv, maxHp: Math.round(d.hp * f), hit: Math.round(d.hit * f), guard: Math.round(d.guard * f), spd: d.spd + (d.boss ? 0 : Math.floor(lv / 2)), stun: 0, burn: 0, flash: 0, lunge: 0, enter: 0 });
  e.hp = e.maxHp; e.disp = e.hp;
  e.xpv = d.boss ? d.xp : Math.round(d.xp * (1 + 0.5 * (lv - 1)));
  e.cashv = d.boss ? d.cash : d.cash + lv * 2;
  return e;
}
function makeActor(id) { return { id, name: CREW[id].name, msg: CREW[id].msg, ko: G.members[id].chill <= 0, par: 0, dry: 0, pass: false, flash: 0, lunge: 0 }; }
const living = () => B.party.filter(m => !m.ko);
const livingFoes = () => B.foes.filter(f => f.hp > 0);
const hasItems = () => Object.keys(G.inv).some(k => G.inv[k] > 0);
function foeLayout(i) {
  const n = B.foes.length, f = B.foes[i];
  const big = f.boss;
  const humanoid = !!FOES[f.key].look;
  const sc = big ? 3 : 2;
  const w = humanoid ? 16 * sc : (big ? 96 : 60), h = humanoid ? 24 * sc : (big ? 96 : 60);
  const slots = n === 1 ? [[84, 124]] : n === 2 ? [[62, 112], [112, 124]] : [[84, 104], [40, 116], [128, 124]];
  const [cx, base] = slots[i] || slots[0];
  return { cx, base, w, h, x: cx - w / 2, y: base - h, sc, humanoid, mid: base - h / 2 };
}
function partyPos(i) { return { x: 222 + i * 26, y: 52 + i * 12 }; }
async function battle(keys, opts) {
  const lvMin = CH.lv[0], lvMax = CH.lv[1];
  const foes = keys.map(k => makeFoe(k, ri(lvMin, lvMax) + (!opts.boss && heatOf() >= 80 ? 1 : 0)));
  sfx('encounter');
  await flash();
  ui.panel = null;
  B = { atkMul: 1, defMul: 1, foes, party: activeIds().map(makeActor), hot: 0, hotAnn: false, screen: 0, regen: 0, guardUp: 0, wall: 0, turn: 0, boss: !!opts.boss, shake: 0, chooser: -1, intro: 0 };
  state = 'battle'; setSong(opts.boss ? 'boss' : 'battle', TRANS[G.ch]);
  tween(B, { intro: 1 }, 30);
  await wait(30);
  if (opts.boss) await say(foes[0].name + ' wants a fight!');
  else await say(foes.length === 1 ? 'A ' + foes[0].name + ' jumps out!' : foes.map(f => f.name).join(', ') + ' jump out!');
  if (!TEST && !G.flags.qteTip) {
    G.flags.qteTip = true;
    await say('TIMED HITS! When the bar pops up, press A as the marker crosses the green. Attacking: hit harder. Getting hit: brace and take less. Nail the white line for a PERFECT.');
  }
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
        if (G.flags.left_strike && !B.strikeCame) {
          B.strikeCame = true;
          sfx('boom'); B.shake = 16;
          const d = Math.round(f.maxHp * 0.12); f.hp = Math.max(1, f.hp - d); f.stun = 1; f.flash = 20; popup(f, d, '#ffe14a');
          B.foes.forEach(o => { if (o !== f && o.hp > 0) { o.hp = 0; } });
          await talk(['A bowling ball comes screaming up the trail and takes KASK off her feet!', ['STRIKE', 'You really thought I was going to let you finish this without me?'], ['STRIKE', 'The alley crew cleared the backup. We are square now, Puf. Go get her.'], `KASK took ${d} and is dazed!`]);
          G.flags.strikeReturned = true;
        }
      }
    }
    const choice = await chooseAll();
    if (choice.run) {
      if (choice.sure) { G.members[choice.by.id].haze -= choice.cost; await say('DOT floors it! The crew peels out of there.'); await endBattle(); await addHeat(4); return 'ran'; }
      const avg = living().reduce((a, m) => a + stats(m.id).spd, 0) / Math.max(1, living().length);
      const top = Math.max(...livingFoes().map(f => f.spd));
      if (Math.random() < clamp(0.5 + 0.05 * (avg - top), 0.2, 0.9)) { await say('The crew slips away!'); await endBattle(); await addHeat(4); return 'ran'; }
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
      if (!livingFoes().length) return await winBattle();
      if (!living().length) return await lose();
      if (B.hot >= 50 && B.hot < 100 && !B.duoAnn && living().length && duoUnlocked() && activeIds().some(id => duosFor(id).length)) {
        B.duoAnn = true;
        await say('The HOTBOX is half full! DUO MOVES are ready under SMOKE.');
      }
      if (B.hot >= 100 && !B.hotAnn && living().length) {
        B.hotAnn = true;
        const u = ULTS.filter(k => G.inv[SKILLS[k].ult] > 0).map(k => SKILLS[k].full);
        await say('The HOTBOX is full! ULTIMATES are ready under SMOKE' + (u.length ? ': DRAGON EXHALE, ' + u.join(', ') + '.' : '. PUFINTON has DRAGON EXHALE. Craft more at DA SHOP.'));
      }
    }
    await roundEnd();
    if (!livingFoes().length) return await winBattle();
  }
}
async function roundEnd() {
  const notes = [];
  livingFoes().forEach(f => {
    if (f.burn > 0) { const d = Math.max(3, Math.round(f.maxHp * 0.06)); f.hp = Math.max(0, f.hp - d); f.burn--; popup(f, d, '#ff8a3a'); notes.push(`${f.name} burns for ${d}.` + (f.hp <= 0 ? ` ${f.name} retreats!` : '')); }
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
      const j = await menu(list.map(s => s.name), { costs: list.map(s => s.duo ? 'DUO' : s.ult ? 'x' + G.inv[s.ult] : s.hot ? 'MAX' : String(s.cost)) });
      if (j < 0) continue;
      const s = list[j];
      if (!s.hot && !s.duo && G.members[m.id].haze < s.cost) { await say('Not enough HAZE. An ENERGY DRINK helps.'); continue; }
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
function popup(f, d, c = '#fff') { const L = foeLayout(B.foes.indexOf(f)); popups.push({ x: L.cx, y: L.y + 6, s: String(d), life: 50, vy: -2.2, c }); }
function popupParty(m, d, c = '#ff6a6a') { const P = partyPos(B.party.indexOf(m)); popups.push({ x: P.x + 16, y: P.y + 4, s: String(d), life: 50, vy: -2.2, c }); }
function dmgFoe(m, f, power, strain) {
  if (f.hp <= 0) return '';
  const st = stats(m.id);
  const ml = strain ? mult(strain, f.strain) : 1.5;
  let pw = power, pre = '';
  if (m.pass) { pw *= 2; m.pass = false; pre = 'Double! '; }
  pw *= B.atkMul || 1;
  const r = calc(st.hit, pw, f.guard * (B.wall > 0 ? 1.6 : 1), ml, st.luck);
  f.hp = Math.max(0, f.hp - r.d); f.flash = 20; B.shake = r.crit ? 14 : 8; sfx(r.crit ? 'crit' : 'hit'); popup(f, r.d, r.crit ? '#ffe14a' : ml > 1 ? '#7affc0' : '#fff');
  const L = foeLayout(B.foes.indexOf(f)); spark(L.cx, L.mid, ml > 1 ? '#7affc0' : '#ffffff');
  B.hot = Math.min(100, B.hot + 6);
  let s = pre + (r.crit ? 'Big hit! ' : '') + (strain && ml > 1 ? 'Strain advantage! ' : '') + (ml < 1 ? 'Weak... ' : '') + `${f.name} took ${r.d}.`;
  if (f.hp <= 0) { s += ` ${f.name} retreats!`; f.ko = 0; }
  return s;
}
function hurt(e, m, power) {
  if (B.screen > 0 && Math.random() < 0.5) return `The smoke hides ${m.msg}. Missed!`;
  const st = stats(m.id), cur = G.members[m.id];
  const r = calc(e.hit, power * (B.defMul || 1), st.guard * (B.guardUp > 0 ? 1.5 : 1), 1, 3);
  cur.chill = Math.max(0, cur.chill - r.d); m.flash = 20; B.shake = 10; sfx('hurt'); popupParty(m, r.d);
  B.hot = Math.min(100, B.hot + 8);
  let s = (r.crit ? 'Ouch! ' : '') + `${m.msg} lost ${r.d}.`;
  if (cur.chill <= 0) { m.ko = true; m.par = 0; m.dry = 0; s += ` ${m.msg} is out of CHILL!`; }
  return s;
}
async function lungeActor(m) { await tween(m, { lunge: 1 }, 6); tween(m, { lunge: 0 }, 10); }
async function lungeFoe(f) { await tween(f, { lunge: 1 }, 7); tween(f, { lunge: 0 }, 10); }
const SMOKE_C = { 1: '#e8e0f0', 2: '#b8f0e0', 3: '#ffd0f0' };
async function shootAt(targets, c, big, from) {
  sfx(big ? 'whoosh' : 'puff');
  const P = from ? partyPos(B.party.indexOf(from)) : { x: 240, y: 90 };
  const n = big ? 16 : 5;
  const col = typeof c === 'string' ? c : SMOKE_C[c] || '#e8e0f0';
  for (let k = 0; k < n; k++) {
    const f = targets[k % targets.length]; if (!f) break;
    const L = foeLayout(B.foes.indexOf(f));
    const sx = P.x + rnd(-4, 4), sy = P.y + 14 + rnd(-4, 4), tx = L.cx + rnd(-10, 10), ty = L.mid + rnd(-10, 10), fr = big ? 26 : 18;
    puff(sx, sy, (tx - sx) / fr, (ty - sy) / fr, big ? rnd(5, 10) : rnd(3, 6), col, fr + 6);
    await wait(big ? 2 : 3);
  }
  await wait(big ? 20 : 14);
}
async function doAction(m, act) {
  B.atkMul = 1;
  if (m.par > 0 && Math.random() < 0.35) { await say(`${m.msg} is too paranoid to move!`); return; }
  const cur = G.members[m.id];
  if (act.t === 'fight') {
    const w = CREW[m.id].weapon, head = `${m.msg} ${w.verb}`;
    let out = [];
    B.atkMul = await qte('atk');
    await lungeActor(m);
    if (w.kind === 'all') { const fs = livingFoes(); await shootAt(fs, 2, false, m); out = fs.map(f => dmgFoe(m, f, w.power, w.strain)); }
    else if (w.kind === 'multi') {
      const n = ri(2, 3);
      for (let k = 0; k < n; k++) { const fs = livingFoes(); if (!fs.length) break; const f = pick(fs); await shootAt([f], '#f0f0ff', false, m); out.push(dmgFoe(m, f, w.power, w.strain)); }
    } else {
      let f = B.foes[act.target]; if (!f || f.hp <= 0) f = livingFoes()[0];
      await shootAt([f], 2, false, m);
      out.push(dmgFoe(m, f, w.power, w.strain));
      if (w.kind === 'double' && f.hp > 0) { await wait(8); out.push(dmgFoe(m, f, w.power, w.strain)); }
    }
    B.atkMul = 1;
    await say(head + ' ' + out.filter(Boolean).join(' '));
    return;
  }
  if (act.t === 'item' && ITEMS[act.id].bomb) {
    if (!(G.inv[act.id] > 0)) { await say('The stash is out of those.'); return; }
    G.inv[act.id]--; sfx('boom'); itemPop(act.id); B.shake = 14;
    for (let k = 0; k < 26; k++) puff(rnd(10, 170), rnd(50, 120), rnd(-0.5, 0.5), rnd(-0.4, 0.1), rnd(7, 13), '#d8d8e8', 70);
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
    G.inv[act.id]--; sfx('heal'); itemPop(act.id); const P = partyPos(act.ally); spark(P.x + 16, P.y + 20, '#7affc0'); await say(res);
    return;
  }
  const s = act.s;
  if (s.duo) return doDuo(m, act);
  if (s.anim) return doUlt(m, act);
  if (s.hot) { if (B.hot < 100) { await say('The HOTBOX is not full.'); return; } B.hot = 0; B.hotAnn = false; }
  else { if (cur.haze < s.cost) { await say(`${m.msg} is out of HAZE.`); return; } cur.haze -= s.cost; }
  const head = `${m.msg} ${s.text}`;
  B.atkMul = s.power && !s.hot ? await qte('atk') : 1;
  await lungeActor(m);
  if (s.tgt === 'enemy') {
    let f = B.foes[act.target]; if (!f || f.hp <= 0) f = livingFoes()[0];
    await shootAt([f], s.fx === 'jam' ? '#7affc0' : s.burn ? '#ff8a3a' : 3, false, m);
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
    if (s.hot) { B.dragon = 60; sfx('crit'); }
    await shootAt(fs, s.hot ? '#ff7a3a' : 2, true, m);
    if (s.hot) await flash(2);
    const out = fs.map(f => { let t = dmgFoe(m, f, s.power, s.strain); if (s.stun && f.hp > 0 && Math.random() < s.stun) { f.stun = 1; t += ` ${f.name} is dazed!`; } return t; });
    await say(head + ' ' + out.join(' '));
  } else if (s.tgt === 'party') {
    sfx('puff');
    for (let k = 0; k < 14; k++) { puff(rnd(200, 316), rnd(60, 130), rnd(-0.2, 0.2), rnd(-0.3, -0.1), rnd(5, 9), s.fx === 'heal' ? '#ffe0b0' : '#e0e0f0', 60); }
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
async function doDuo(m, act) {
  const s = act.s;
  const partner = B.party.find(x => x.id === s.pair.find(p => p !== m.id));
  if (!partner || partner.ko) { await say(`${s.name} needs both of them standing.`); return; }
  if (B.hot < 50) { await say('The HOTBOX needs to be at least half full for a DUO MOVE.'); return; }
  B.hot -= 50; B.hotAnn = false; B.duoAnn = false;
  sfx('sting'); B.shake = 10;
  ui.banner2 = { a: 1, text: s.name };
  tween(ui.banner2, { a: 0 }, 70);
  await Promise.all([lungeActor(m), lungeActor(partner)]);
  if (s.tgt === 'all' || s.tgt === 'enemy') {
    let fs = livingFoes();
    if (s.tgt === 'enemy') { let f = B.foes[act.target]; if (!f || f.hp <= 0) f = fs[0]; fs = [f]; }
    B.atkMul = await qte('atk');
    await shootAt(fs, s.col, true, m);
    await flash(1);
    const out = fs.map(f => {
      let t = dmgFoe(m, f, s.power, null);
      if (f.hp > 0 && s.stun && Math.random() < s.stun) { f.stun = 1; t += ` ${f.name} is dazed!`; }
      if (f.hp > 0 && s.jam) { f.stun = Math.max(f.stun, f.boss ? 0 : 1); if (!f.boss) t += ` ${f.name} is jammed!`; }
      if (f.hp > 0 && s.burn) { f.burn = s.burn; t += ` ${f.name} is burning!`; }
      return t;
    });
    B.atkMul = 1;
    if (s.steal) { const id = pick(['brownie', 'mint', 'gummies', 'bomb', 'tea']); G.inv[id] = (G.inv[id] || 0) + 1; out.push(`Swiped a ${ITEMS[id].name}!`); }
    await say(s.text + ' ' + out.join(' '));
    return;
  }
  sfx('heal');
  for (let k = 0; k < 18; k++) puff(rnd(200, 316), rnd(60, 130), rnd(-0.2, 0.2), rnd(-0.4, -0.1), rnd(5, 9), '#ffe0b0', 60);
  const notes = [];
  if (s.revive) B.party.forEach(t => { if (t.ko) { t.ko = false; G.members[t.id].chill = Math.round(stats(t.id).maxChill * s.revive); notes.push(`${t.msg} is back up!`); } });
  if (s.heal) { living().forEach(t => { const st = stats(t.id), c = G.members[t.id]; c.chill = Math.min(st.maxChill, c.chill + Math.round(st.maxChill * s.heal)); }); notes.push('The crew recovers CHILL.'); }
  if (s.cure) { living().forEach(t => { t.par = 0; t.dry = 0; }); notes.push('Statuses cleared.'); }
  if (s.regen) { B.regen = 3; notes.push('Healing for 3 turns.'); }
  if (s.guard) { B.guardUp = 3; notes.push('GUARD up for 3 turns.'); }
  if (s.screen) { B.screen = 3; notes.push('Smoke screen for 3 turns.'); }
  await say(s.text + ' ' + notes.join(' '));
}
function randMember() { const l = living(); return l.length ? pick(l) : null; }
async function hitOne(e, pw, verb) { const t = randMember(); if (!t) return; await brace(e); await lungeFoe(e); const s = hurt(e, t, pw); B.defMul = 1; await say(`${e.name} ${verb}! ` + s); }
async function hitAll(e, pw, verb) { await brace(e); await lungeFoe(e); const out = living().map(t => hurt(e, t, pw)); B.defMul = 1; await say(`${e.name} ${verb}! ` + out.join(' ')); }
async function statusOne(e, st, verb) {
  const t = randMember(); if (!t) return;
  await lungeFoe(e);
  if (st === 'par') { t.par = 3; await say(`${e.name} ${verb} ${t.msg}! ${t.msg} feels PARANOID.`); }
  else { t.dry = 3; await say(`${e.name} ${verb} ${t.msg}! ${t.msg} gets COTTONMOUTH.`); }
}
async function steal(e, verb) {
  const have = Object.keys(G.inv).filter(k => G.inv[k] > 0);
  if (!have.length) return hitOne(e, 1, 'shoves');
  const id = pick(have); G.inv[id]--;
  await lungeFoe(e);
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
    const t = randMember(); await brace(e); await lungeFoe(e); let s = 'CRANE does a BATON COMBO! ' + hurt(e, t, 0.75); if (!t.ko) { await wait(8); s += ' ' + hurt(e, t, 0.75); } B.defMul = 1; return say(s);
  },
  async hollis(e) {
    if (B.turn % 3 === 0 && adds(e) < 2) { summon('k9'); return say('SGT. HOLLIS whistles. A K-9 UNIT bounds in!'); }
    if (Math.random() < 0.3) return statusOne(e, 'par', 'points a RADAR GUN at');
    const t = randMember(); await brace(e); await lungeFoe(e); let s = 'HOLLIS swings his FLASHLIGHT twice! ' + hurt(e, t, 0.7); if (!t.ko) { await wait(8); s += ' ' + hurt(e, t, 0.7); } B.defMul = 1; return say(s);
  },
  async marlowe(e) {
    const r = Math.random();
    if (r < 0.25 && hasItems()) return steal(e, 'shouts SEIZE IT');
    if (r < 0.6) return hitAll(e, 0.7, 'fires the WATER CANNON');
    if (r < 0.8) { const t = randMember(); t.par = 3; t.dry = 3; await lungeFoe(e); return say(`MARLOWE serves ${t.msg} a SEARCH WARRANT! PARANOID and COTTONMOUTH.`); }
    return hitOne(e, 1.3, 'swings a boat hook');
  },
  async warden(e) {
    if (e.tele) { e.tele = false; return hitAll(e, 1.5, 'OVERCHARGES'); }
    if (B.turn % 4 === 3) { e.tele = true; return say('WARDEN DRONE glows red. It is charging up...'); }
    if (B.turn % 5 === 0 && adds(e) < 2) { summon('drone'); return say('WARDEN DRONE launches a DRONE!'); }
    if (Math.random() < 0.3) { living().forEach(t => { t.dry = 2; }); await lungeFoe(e); return say('WARDEN DRONE fires a BLACKOUT BEAM! The whole crew gets COTTONMOUTH.'); }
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
    const t = randMember(); t.dry = 2; await brace(e); await lungeFoe(e); const gs = hurt(e, t, 1.2); B.defMul = 1; return say('THE COMBINE fires a GRAIN BLAST! ' + gs + (t.ko ? '' : ` ${t.msg} gets COTTONMOUTH.`));
  },
  async kask(e) {
    const n = e.phase2 && Math.random() < 0.6 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      if (!living().length) return;
      if (e.tele && B.turn > e.teleTurn) {
        e.tele = false;
        if (G.flags.forgave && G.party.includes('strike') && !B.strikeSaved) {
          B.strikeSaved = true; G.flags.strikeSaved = true;
          await lungeFoe(e); sfx('hit'); B.shake = 12; B.hot = Math.min(100, B.hot + 40);
          await talk(['KASK executes the TAKEDOWN... and STRIKE dives in front of it!', ['STRIKE', 'Told you I would make it right, Puf.'], 'Strike shakes it off. The crew is fired up. HOTBOX +40!']);
          continue;
        }
        await hitOne(e, 2.1, 'executes the TAKEDOWN'); continue;
      }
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
    if (B) B.party.forEach((m, i) => { const P = partyPos(i); spark(P.x + 16, P.y + 20, '#ffe14a'); });
    await say(`The crew reached LV ${G.lv}! CHILL and HAZE refilled.`);
    for (const id of G.party) for (const [k, lv, flag] of CREW[id].skills) if (lv === G.lv && (!flag || G.flags[flag])) await say(`${CREW[id].msg} learned ${SKILLS[k].name}!`);
  }
}
async function winBattle() {
  await wait(24);
  B.won = 1;
  const hotCash = !B.boss && heatOf() >= 80;
  const xp = B.foes.reduce((a, f) => a + f.xpv, 0), cash = Math.round(B.foes.reduce((a, f) => a + f.cashv, 0) * (hotCash ? 1.5 : 1));
  G.cash += cash;
  await say(B.boss ? `${B.foes[0].name} is beaten! Got ${xp} XP and $${cash}.` : `The Task Force retreats! Got ${xp} XP and $${cash}.`);
  if (!B.boss && Math.random() < 0.3) { const id = pick(['chips', 'drink', 'chips', 'burrito', 'drops']); G.inv[id] = (G.inv[id] || 0) + 1; await say('They dropped some ' + ITEMS[id].name + '!'); }
  if (CH.npc && CH.npc.job && G.flags[jobKey()] === 'on') {
    const n = B.foes.filter(f => f.key === CH.npc.job.foe).length;
    if (n) {
      G.kills[jobKey()] = (G.kills[jobKey()] || 0) + n;
      if (G.kills[jobKey()] >= CH.npc.job.n && !G.flags[jobKey() + 'told']) { G.flags[jobKey() + 'told'] = true; await say(`SIDE JOB ${CH.npc.job.title} is done! Go see ${CH.npc.name}.`); }
    }
  }
  if (xp) await gainXp(xp);
  const wasBoss = B.boss;
  await endBattle();
  if (!wasBoss) await addHeat(7);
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
  setSong('tense');
  scene(t => { R(0, 0, W, H, '#05030a'); sirenGlow(80, 90, t, 90); sirenGlow(240, 90, t + 8, 90); });
  sfx('siren');
  const met = G.flags['met' + G.ch];
  await card(`The Task Force takes $${lost} and lets you go with a warning. This time.\n\nYou wake up ${met ? 'at the smoke spot.' : 'back where you started.'}`, 'BUSTED.');
  SC = null;
  G.party.forEach(id => { const st = stats(id); G.members[id].chill = st.maxChill; G.members[id].haze = st.maxHaze; });
  G.safe = 3; G.heat = Math.min(heatOf(), 30);
  const p = met ? CH.spot : CH.start;
  pl.tx = p[0]; pl.ty = p[1]; pl.dir = p[2]; pl.moving = false; pl.prog = 0; resetTrail();
  state = 'world'; setSong('world', TRANS[G.ch]);
  return 'lose';
}

// ================= update =================
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function update() {
  tick++;
  pollPad();
  while (pq.length) {
    const b = pq.shift();
    if (waiter) { waiter(b); continue; }
    if (state === 'world' && !busy && !pl.moving) {
      if (b === 'a') interact();
      if (b === 'start') run(phone);
    }
  }
  for (let i = timers.length - 1; i >= 0; i--) if (--timers[i].f <= 0) { const t = timers.splice(i, 1)[0]; t.res(); }
  stepTweens();
  if (ui.qte && !ui.qte.done && ++ui.qte.t >= ui.qte.dur) ui.qte.finish(false);
  shopUpdate();
  if (ui.text && ui.text.n < ui.text.total) { ui.text.n += ui.text.card ? 1 : 1.5; if (tick % 3 === 0 && !ui.text.card) sfx('type'); }
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.x += p.vx; p.y += p.vy; if (--p.life <= 0) puffs.splice(i, 1); }
  for (let i = popups.length - 1; i >= 0; i--) { const p = popups[i]; p.y += p.vy; p.vy = Math.min(p.vy + 0.18, 0.6); if (--p.life <= 0) popups.splice(i, 1); }
  for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.x += p.vx; p.y += p.vy; p.vx *= 0.9; p.vy *= 0.9; if (--p.life <= 0) sparks.splice(i, 1); }
  if (B) {
    if (B.shake) B.shake--;
    if (B.dragon) B.dragon--;
    B.foes.forEach(f => { if (f.flash) f.flash--; f.disp += (f.hp - f.disp) * 0.15; });
    B.party.forEach(m => { if (m.flash) m.flash--; });
  }
  if (state === 'world' && !busy && !waiter) {
    if (pl.moving) {
      pl.prog += 2;
      if (pl.prog % 8 === 0) pl.wf = (pl.wf + 1) % 4;
      const [dx, dy] = DIRS[pl.dir];
      trail.push({ x: pl.tx * 16 + dx * pl.prog, y: pl.ty * 16 + dy * pl.prog, dir: pl.dir }); if (trail.length > 80) trail.shift();
      if (pl.prog >= 16) {
        pl.tx += dx; pl.ty += dy; pl.moving = false; pl.prog = 0;
        run(onStep);
      }
    } else {
      const d = ['up', 'down', 'left', 'right'].find(k => held[k]);
      if (d) { pl.dir = d; const [dx, dy] = DIRS[d]; if (walkable(pl.tx + dx, pl.ty + dy)) pl.moving = true; }
    }
  }
}

// ================= render =================
const WF = [0, 1, 0, 2];
function drawWorld() {
  const [dx, dy] = DIRS[pl.dir];
  const px = pl.tx * 16 + (pl.moving ? dx * pl.prog : 0), py = pl.ty * 16 + (pl.moving ? dy * pl.prog : 0);
  const mw = map[0].length * 16, mh = map.length * 16;
  const camX = Math.round(mw <= W ? (mw - W) / 2 : clamp(px + 8 - W / 2, 0, mw - W));
  const camY = Math.round(mh <= H ? (mh - H) / 2 : clamp(py + 8 - H / 2, 0, mh - H));
  R(0, 0, W, H, '#0b0616');
  const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16);
  for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0; tx <= x0 + 20; tx++) {
    if (!map[ty] || tx < 0 || tx >= map[ty].length) continue;
    drawFloor(map[ty][tx], tx * 16 - camX, ty * 16 - camY, tx, ty);
  }
  // characters list
  const chars = [];
  npcs().forEach(n => chars.push({ row: n.y, y: n.y * 16, draw: () => {
    const x = n.x * 16 - camX, y = n.y * 16 - camY;
    shadow(x + 8, y + 15, 6);
    if (n.look) drawChar(n.look, 'down', ((tick >> 5) + n.x) % 6 === 0 ? 1 : 0, x, y - 8);
    else { drawBeast(n.foes[0], x - 8, y - 16, 32, tick); }
    if (n.kind === 'host' && !G.flags['met' + G.ch]) { const b = Math.round(Math.sin(tick / 8) * 2); R(x + 5, y - 22 + b, 6, 10, OUT); R(x + 6, y - 21 + b, 4, 6, '#ffe14a'); R(x + 6, y - 14 + b, 4, 2, '#ffe14a'); }
    if (n.kind === 'boss') { const b = Math.round(Math.sin(tick / 10) * 1); R(x + 4, y - 20 + b, 8, 8, OUT); R(x + 5, y - 19 + b, 6, 6, '#ff3a4a'); R(x + 7, y - 18 + b, 2, 3, '#fff'); R(x + 7, y - 14 + b, 2, 1, '#fff'); }
  } }));
  const fol = G.party.slice(1, 4);
  fol.forEach((id, i) => {
    const tr = trail[Math.max(0, trail.length - 1 - 9 * (i + 1))] || { x: px, y: py, dir: pl.dir };
    chars.push({ row: Math.floor((tr.y + 15) / 16), y: tr.y - 0.1 * (i + 1), draw: () => { const x = tr.x - camX, y = tr.y - camY; shadow(x + 8, y + 15, 6); drawChar(CREW[id].look, tr.dir, pl.moving ? WF[(pl.wf + i + 1) % 4] : 0, x, y - 8); } });
  });
  chars.push({ row: Math.floor((py + 15) / 16), y: py, draw: () => {
    const x = px - camX, y = py - camY;
    shadow(x + 8, y + 15, 6);
    drawChar('puf', pl.dir, pl.moving ? WF[pl.wf] : 0, x, y - 8);
    const under = map[pl.ty][pl.tx];
    if ((under === 'w' || under === 'r')) for (let i = 0; i < 6; i++) R(x + 1 + i * 2.6, y + 10 + (i % 2), 2, 6, i % 2 ? TH.grass : TH.grassD);
    if (tick % 50 === 0 && !pl.moving) puff(px + 14, py - 2, 0.1, -0.3, 2, '#d8d8e0', 50);
  } });
  chars.sort((a, b) => a.y - b.y);
  for (let ty = y0 - 1; ty <= y0 + 13; ty++) {
    if (map[ty]) for (let tx = x0; tx <= x0 + 20; tx++) {
      if (tx < 0 || tx >= map[ty].length) continue;
      const t = map[ty][tx];
      if (!FLAT.has(t)) drawObj(t, tx * 16 - camX, ty * 16 - camY, tx, ty);
    }
    chars.filter(c => c.row === ty).forEach(c => c.draw());
  }
  chars.filter(c => c.row < y0 - 1 || c.row > y0 + 13).forEach(c => c.draw());
  puffs.forEach(p => drawPuff({ ...p, x: p.x - camX, y: p.y - camY }));
  sparks.forEach(p => R(p.x - camX, p.y - camY, 2, 2, p.c));
  // ambient grade
  const grade = { florida: ['#ffb070', 0.06], alabama: ['#ff8a40', 0.07], mississippi: ['#4a7a5a', 0.1], arkansas: ['#1a3a4a', 0.16], oklahoma: ['#ff7a3a', 0.08], kansas: ['#3a3a5a', 0.12], colorado: ['#5a8aff', 0.08], vegas: ['#1a0a4a', 0.2] }[TH.name];
  if (grade) alpha(grade[1], () => R(0, 0, W, H, grade[0]));
  if (TH.name === 'arkansas' || TH.name === 'mississippi') for (let i = 0; i < 10; i++) { const fx = (hash(i, 7) % W + Math.sin(tick / 40 + i) * 20 + W) % W, fy = (hash(i, 11) % H + Math.cos(tick / 50 + i) * 14 + H) % H; if ((tick + i * 13) % 80 < 50) R(fx, fy, 1, 1, '#e8ff8a'); }
  if (TH.name === 'colorado') for (let i = 0; i < 40; i++) { const sx = (hash(i, 5) % W + tick * 0.3 + Math.sin(tick / 30 + i) * 6) % W, sy = (hash(i, 9) % H + tick * (0.5 + (i % 3) * 0.2)) % H; R(sx, sy, 1, 1, '#ffffff'); }
  worldTrip();
  if (ui.warm) alpha(0.25, () => R(0, 0, W, H, '#ff9a4a'));
  // location banner
  const bn = ui.banner;
  if (bn && bn.a > 0) alpha(bn.a, () => { win(80, 10, 160, 34, ['#5a1a4a', '#2a0a2a']); otxt(bn.title, 160, 16, '#ffe14a', 8, 'center'); otxt(bn.sub, 160, 30, '#f6e7c1', 8, 'center'); });
}
function drawFoe(f, i, t) {
  const L = foeLayout(i);
  const intro = B.intro;
  const lx = Math.round(L.x + f.lunge * 14 - (1 - intro) * 120);
  shadow(L.cx + f.lunge * 14 - (1 - intro) * 120, L.base, L.w / 2.6);
  if (f.hp <= 0 && !f.flash) return;
  if (f.flash && (t >> 2) % 2) { ctx.save(); ctx.filter = 'brightness(3)'; }
  const bob = Math.round(Math.sin(t / 14 + i) * 1);
  if (L.humanoid) drawChar(FOES[f.key].look, 'right', f.lunge > 0.3 ? 1 : 0, lx, L.y + bob, L.sc);
  else drawBeast(f.key, lx, L.y, L.w, t + i * 7);
  if (f.key === 'riot') { R(lx + 26, L.y + 16, 14, 30, OUT); R(lx + 27, L.y + 17, 12, 28, '#6a8ab0'); R(lx + 27, L.y + 26, 12, 3, '#e8e8f0'); alpha(0.4, () => R(lx + 28, L.y + 18, 3, 26, '#ffffff')); }
  if (f.key === 'crane') { R(lx + 30, L.y + 40, 12, 3, '#c8c8d0'); disc(lx + 44, L.y + 41, 3, '#c8c8d0'); }
  if (f.flash && (t >> 2) % 2) ctx.restore();
  if (f.tele && (t >> 3) % 2) alpha(0.35, () => disc(L.cx, L.mid, L.w / 2, '#ff2a2a'));
  if (B.wall > 0 && f.hp > 0) alpha(0.25, () => R(L.x - 4, L.y - 4, L.w + 8, L.h + 8, '#6aa0ff'));
}
function bar(x, y, w, frac, c, c2) { R(x, y, w, 5, OUT); R(x + 1, y + 1, w - 2, 3, '#2a1a3a'); const fw = Math.max(0, Math.round((w - 2) * clamp(frac, 0, 1))); R(x + 1, y + 1, fw, 3, c); R(x + 1, y + 1, fw, 1, c2 || shade(c, 1.3)); }
function drawBattle() {
  const t = tick;
  const sh = B.shake ? (B.shake % 4 < 2 ? 2 : -2) : 0;
  ctx.save(); ctx.translate(sh, B.shake ? (B.shake % 3) - 1 : 0);
  drawBackdrop(G.ch, t);
  if (B.screen > 0) alpha(0.25, () => R(180, 40, 140, 100, '#e8e8f0'));
  B.foes.forEach((f, i) => drawFoe(f, i, t));
  // party
  B.party.forEach((m, i) => {
    const P = partyPos(i), x = P.x - m.lunge * 16 + (1 - B.intro) * 120;
    shadow(x + 16, P.y + 48, 12);
    if (m.flash && (t >> 2) % 2) return;
    const look = CREW[m.id].look;
    if (m.ko) { ctx.save(); ctx.translate(x + 16, P.y + 40); ctx.rotate(-Math.PI / 2); drawChar(look, 'left', 0, -24, -16, 2); ctx.restore(); return; }
    const chosen = B.chooser === i;
    drawChar(look, 'left', m.lunge > 0.3 ? 1 : (chosen ? WF[(t >> 3) % 4] : 0), x, P.y + (chosen ? 0 : Math.round(Math.sin(t / 16 + i))), 2);
    if (chosen) { R(x + 12, P.y - 12 + ((t >> 3) % 2), 8, 4, OUT); R(x + 13, P.y - 11 + ((t >> 3) % 2), 6, 2, '#ffe14a'); }
    if (m.par && (t >> 4) % 2) otxt('?', x + 30, P.y - 6, '#ff9aff');
    if (m.dry && (t >> 4) % 2) otxt('~', x - 4, P.y - 6, '#ffe14a');
  });
  if (B.dragon) alpha(B.dragon / 60, () => { bands(0, 0, W, H, ['#ff3a1a', '#ffb040', '#ff3a1a'], 6); });
  if (B.cine) drawCine(); else puffs.forEach(drawPuff);
  sparks.forEach(p => R(p.x, p.y, 2, 2, p.c));
  ctx.restore();
  B.foes.forEach((f, i) => {
    if (f.hp <= 0) return;
    const L = foeLayout(i);
    bar(L.cx - 16, L.base + 4, 32, f.disp / f.maxHp, '#ff4a5a');
    if (ui.target === i) { const b = (t >> 3) % 2; R(L.cx - 4, L.y - 12 + b, 9, 2, OUT); R(L.cx - 3, L.y - 10 + b, 7, 2, '#ff5fae'); R(L.cx - 1, L.y - 8 + b, 3, 2, '#ff5fae'); }
    if (f.stun) otxt('Zz', L.cx + L.w / 2 - 4, L.y - 4 - ((t >> 4) % 2) * 2, '#ffe14a');
    if (f.burn) alpha(0.5, () => R(L.cx - 6 + ((t >> 2) % 3), L.y + 4, 4, 6, '#ff8a3a'));
  });
  popups.forEach(p => otxt(p.s, p.x, p.y, p.c, 8, 'center'));
  // HUD
  win(4, 128, 312, 48);
  B.party.forEach((m, i) => {
    const y = 133 + i * 14, st = stats(m.id), c = G.members[m.id];
    const tags = []; if (m.ko) tags.push('KO'); if (m.par) tags.push('PAR'); if (m.dry) tags.push('DRY'); if (m.pass) tags.push('x2');
    stxt(m.name, 168, y, B.chooser === i ? '#ffe14a' : m.ko ? '#8a7a9a' : '#ffffff');
    if (tags.length) txt(tags.join(' '), 168 + m.name.length * 8 + 4, y, '#ff9aff');
    bar(242, y, 44, c.chill / st.maxChill, '#5ae07a'); txt(String(c.chill), 290, y, '#c8ffd0', 8);
    bar(242, y + 6, 44, c.haze / st.maxHaze, '#7aa8ff');
  });
  R(160, 132, 1, 40, '#6a5a9a');
  const m = ui.menu;
  if (!(m && (m.layout === 'cmd' || !m.x)) && ui.target === null) {
    stxt('HOTBOX', 12, 134, B.hot >= 100 && (t >> 3) % 2 ? '#ff7a3a' : '#f6e7c1');
    bar(12, 146, 140, B.hot / 100, B.hot >= 100 ? '#ff7a3a' : '#ffb040');
    if (B.screen) txt('SMOKE SCREEN ' + B.screen, 12, 158, '#c8c8f0');
    else if (B.regen) txt('SLOW BURN ' + B.regen, 12, 158, '#ffd0a0');
  }
}
function drawTitleScreen() {
  const t = tick;
  bands(0, 0, W, 110, ['#1a0e3a', '#6a2a6a', '#ff6a5a', '#ffc87a'], 16);
  alpha(0.35, () => disc(160, 84, 50, '#ffe0a0')); disc(160, 84, 30, '#fff0c0');
  for (let i = 0; i < 6; i++) R(126, 66 + i * 8, 68, 2, mix('#ff8a5a', '#ffc87a', i / 6));
  R(0, 110, W, 70, '#1a2a5a');
  for (let y = 112; y < 180; y += 4) { const o = ((t >> 2) + y * 3) % 40; for (let x = -40 + o; x < W; x += 40) R(x, y, 14 - (y - 110) / 8, 1, '#ff9a6a'); }
  for (const [x, hh] of [[24, 80], [290, 70], [52, 54]]) { R(x, 180 - hh, 4, hh, '#100820'); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 22; j++) R(x + k * j, 180 - hh + j * j / 22, 4, 3, '#100820'); }
  drawVan(196, 172, 1, -t / 5, true);
  if (t % 8 === 0) puff(194, 164, -1, -0.2, 3, '#c8c8d0', 30);
  puffs.forEach(drawPuff);
  otxt('12/11', 162, 37, '#8a2b6d', 40, 'center');
  otxt('12/11', 160, 34, '#f6e7c1', 40, 'center');
  otxt('JOURNEY TO THE WEST', 160, 92, '#36d6c3', 8, 'center');
  otxt('A ROAD TRIP RPG BY RASSIR', 160, 104, '#ffd0a0', 8, 'center');
  if (!ui.menu && (t >> 5) % 2) otxt('PRESS START', 92, 140, '#ffffff', 8, 'center');
}
function drawUI() {
  const p = ui.panel;
  if (p) {
    win(p.x, p.y, p.w, p.h);
    let tx = p.x + 10;
    if (p.look) { drawPortrait(p.look, p.x + 10, p.y + 10, false); tx = p.x + 66; }
    const lh = p.dense ? 13 : 12;
    p.lines.forEach((l, i) => stxt(l, tx, p.y + 10 + i * lh, p.head && i === 0 ? '#ffe14a' : '#ffffff'));
  }
  const m = ui.menu;
  if (m) {
    if (m.info) drawShopInfo(m);
    if (m.layout === 'cmd') {
      win(4, 128, 156, 48);
      const w = m.who;
      m.items.forEach((it, i) => { const cx = 22 + (i >> 1) * 70, cy = 138 + (i & 1) * 18; stxt(it, cx, cy, i === m.idx ? '#ffe14a' : '#ffffff'); if (i === m.idx) cursor(cx - 12, cy); });
    } else {
      const inBattle = state === 'battle';
      const top_ = m.x !== undefined;
      const rows = top_ ? m.items.length : 3;
      const x = top_ ? m.x : (inBattle ? 4 : 4), y = top_ ? m.y : (inBattle ? 128 : 124), w = m.w || (inBattle ? 156 : 312);
      const h = top_ ? rows * 14 + 12 : (inBattle ? 48 : 52);
      win(x, y, w, h);
      const first = clamp(m.idx - rows + 1, 0, Math.max(0, m.items.length - rows));
      for (let i = 0; i < rows && first + i < m.items.length; i++) {
        const idx = first + i, yy = y + 8 + i * 14;
        stxt(m.items[idx], x + 20, yy, idx === m.idx ? '#ffe14a' : '#ffffff');
        if (m.costs) { const c = m.costs[idx]; stxt(c, x + w - 10, yy, '#36d6c3', 8, 'right'); }
        if (idx === m.idx) cursor(x + 8, yy);
      }
      if (first > 0) R(x + w / 2 - 3, y + 3, 6, 2, '#ffe14a');
      if (first + rows < m.items.length) R(x + w / 2 - 3, y + h - 5, 6, 2, '#ffe14a');
    }
  }
  if (ui.target !== null && B && B.foes[ui.target]) {
    const f = B.foes[ui.target];
    win(4, 128, 156, 48);
    stxt(f.name, 14, 135, '#ffe14a'); stxt(f.strain + '  LV ' + f.lv, 14, 149, '#ffffff'); txt('A:GO  B:BACK', 14, 162, '#a8a0c8');
  }
  const t = ui.text;
  if (t) {
    let left = Math.floor(t.n);
    const done = t.n >= t.total;
    if (t.card) {
      alpha(0.86, () => R(0, 0, W, H, '#0b0616'));
      let y0 = 26;
      if (t.title) { otxt(t.title, W / 2, 22, '#ff5fae', 16, 'center'); y0 = 52; }
      t.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; stxt(s, 24, y0 + i * 13, '#f6e7c1'); });
      if (done && (tick >> 4) % 2) R(300, 166, 6, 4, '#ff5fae');
    } else if (t.battle) {
      win(4, 4, 312, 42, ['#2a1a5a', '#140c30']);
      t.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; stxt(s, 12, 10 + i * 11, '#ffffff'); });
      if (done && (tick >> 4) % 2) R(302, 38, 6, 3, '#ffe14a');
    } else {
      win(4, 124, 312, 54);
      let tx = 14;
      if (t.look) { R(8, 127, 50, 48, OUT); drawPortrait(t.look, 9, 128, !done); tx = 66; }
      else if (t.name === 'BURNER' || t.name === 'TEXTS') { R(8, 127, 50, 48, OUT); R(9, 128, 48, 46, '#241338'); R(22, 132, 22, 38, OUT); R(23, 133, 20, 36, '#3a3a4a'); R(25, 136, 16, 22, '#7affc0'); R(29, 162, 8, 4, '#2a2a34'); if ((tick >> 4) % 2) R(27, 140, 12, 2, '#1a5a3a'); tx = 66; }
      if (t.name) { const w = t.name.length * 8 + 14; win(tx - 4, 112, w, 15, ['#8a2b6d', '#4a1040']); stxt(t.name, tx + 3, 116, '#ffe14a'); }
      t.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; stxt(s, tx, 132 + i * 14, '#ffffff'); });
      if (done && (tick >> 4) % 2) { R(302, 168, 7, 2, '#ffe14a'); R(303, 170, 5, 1, '#ffe14a'); R(304, 171, 3, 1, '#ffe14a'); }
    }
  }
  drawHeat();
  drawQte();
  const b2 = ui.banner2;
  if (b2 && b2.a > 0 && state === 'battle') alpha(Math.min(1, b2.a * 2), () => { R(0, 92, W, 22, '#0b0616'); R(0, 93, W, 20, '#ff5fae'); R(0, 95, W, 16, '#2a0a3a'); otxt('DUO MOVE: ' + b2.text, W / 2, 99, '#ffe14a', 8, 'center'); });
  drawCaption();
  if (ui.flash) R(0, 0, W, H, '#ffffff');
}
function render() {
  ctx.setTransform(S, 0, 0, S, 0, 0);
  if (state === 'title') drawTitleScreen();
  else if (state === 'world') drawWorld();
  else if (state === 'battle' && B) drawBattle();
  else if (state === 'scene' && SC) { SC.draw(tick); puffs.forEach(drawPuff); }
  else if (state === 'mini') drawMini();
  else if (state === 'boot') { R(0, 0, W, H, '#0b0616'); otxt('LOADING', W / 2, 84, '#f6e7c1', 8, 'center'); }
  else R(0, 0, W, H, '#0b0616');
  drawLetterbox();
  drawShopOverlays();
  drawUI();
  if (fadeA > 0) alpha(fadeA, () => R(0, 0, W, H, '#000'));
}

// ================= boot =================
async function title() {
  state = 'title'; SC = null; fadeA = 0; letterbox = 0; setTheme(1); setSong('title');
  await new Promise(res => { waiter = b => { if (b === 'a' || b === 'start') { waiter = null; sfx('ok'); res(); } }; });
  const saved = readSave(), vsave = readVegasSave();
  const opts = (saved ? ['CONTINUE', 'NEW TRIP'] : ['NEW TRIP']).concat(['VEGAS EPISODE']);
  let i = -1;
  while (true) {
    i = await menu(opts, { x: 96, y: 112, w: 128 });
    if (i < 0) continue;
    if (opts[i] !== 'VEGAS EPISODE') break;
    if (!vsave) { await fadeTo(1, 30); await startVegas(); return; }
    const j = await menu(['CONTINUE VEGAS', 'START OVER', 'BACK'], { x: 96, y: 112, w: 128 });
    if (j === 0) { await fadeTo(1, 30); applyState(vsave); state = 'world'; setSong('world'); await fadeTo(0, 30); await say('LAS VEGAS. ' + objective()); return; }
    if (j === 1) { await fadeTo(1, 30); await startVegas(); return; }
  }
  await fadeTo(1, 30);
  if (opts[i] === 'CONTINUE') {
    applyState(saved); state = 'world'; setSong('world', TRANS[G.ch]);
    await fadeTo(0, 30);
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
    get G() { return G; }, set G(v) { G = v; }, get state() { return state; }, set state(v) { state = v; }, get B() { return B; }, get map() { return map; }, get busy() { return busy; }, get waiter() { return waiter; },
    pl, CHAPTERS, FOES, CREW, freshGame, loadChapter, enterChapter, buildMap, walkable, npcs, update, render, pq, run, battle, hostTalk, npcTalk, bossTalk, phone, onStep, interact, join, stats, title, gainXp, BLOCK, ui, resetTrail, frame, start, held, get fadeA() { return fadeA; }
  };
} else {
  requestAnimationFrame(frame);
  if (window.claude && window.claude.hot && typeof window.claude.hot.snapshot === 'function') {
    try { window.claude.hot.snapshot(() => (G && (state === 'world' || state === 'battle')) ? { G, pos: inShop ? { x: inShop.x, y: inShop.y, dir: inShop.dir } : { x: pl.tx, y: pl.ty, dir: pl.dir } } : {}); } catch (e) {}
  }
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
}
