/* 12/11 — 16-bit edition. Animated cutscenes. */
'use strict';
let SC = null;            // current scene: { draw(t) }
let fadeA = 0;            // 0 = clear, 1 = black
let letterbox = 0;        // 0..1 bar amount
const tweens = [];
function tween(o, to, n) {
  const from = {}; for (const k in to) from[k] = o[k];
  return new Promise(res => tweens.push({ o, from, to, n, f: 0, res }));
}
function stepTweens() {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.f++;
    const k = ease(Math.min(1, tw.f / tw.n));
    for (const p in tw.to) tw.o[p] = lerp(tw.from[p], tw.to[p], k);
    if (tw.f >= tw.n) { tweens.splice(i, 1); tw.res(); }
  }
}
const fadeO = { get a() { return fadeA; }, set a(v) { fadeA = v; } };
const fadeTo = (a, n = 30) => tween(fadeO, { a }, n);
const lbO = { get a() { return letterbox; }, set a(v) { letterbox = v; } };
function scene(draw) { SC = { draw, t0: tick }; state = 'scene'; ui.panel = null; }
async function caption(text, frames = 120) {
  ui.caption = { text, n: 0, a: 0 };
  await tween(ui.caption, { a: 1 }, 15);
  await wait(frames);
  await tween(ui.caption, { a: 0 }, 15);
  ui.caption = null;
}
function drawCaption() {
  const c = ui.caption; if (!c) return;
  c.n = Math.min(c.text.length, c.n + 0.6);
  alpha(c.a, () => { const lines = c.text.split('\n'); lines.forEach((l, i) => otxt(l.slice(0, Math.max(0, Math.floor(c.n) - lines.slice(0, i).join('').length)), W / 2, 78 + i * 14 - lines.length * 7, '#f6e7c1', 8, 'center')); });
}
function drawLetterbox() {
  if (letterbox <= 0) return;
  const h = Math.round(16 * letterbox);
  R(0, 0, W, h, '#000'); R(0, H - h, W, h, '#000');
}
function sirenGlow(x, y, t, r = 40, a = 0.12) {
  const on = (t >> 3) % 2;
  alpha(a, () => disc(x, y, r, on ? '#ff2a3a' : '#2a5aff'));
  alpha(a * 1.6, () => disc(x, y, Math.max(4, r / 3 | 0), on ? '#ff6a7a' : '#6a8aff'));
}
function drawCopCar(x, y, t, flip) {
  ctx.save(); if (flip) { ctx.translate(x * 2 + 64, 0); ctx.scale(-1, 1); }
  const P = (a, b, w, h, c) => R(x + a, y + b, w, h, c);
  P(0, -18, 64, 12, OUT); P(1, -17, 62, 10, '#f0f0f4'); P(1, -12, 62, 4, '#1e2a50');
  P(14, -26, 32, 9, OUT); P(15, -25, 30, 8, '#f0f0f4'); P(17, -24, 11, 6, '#2a3a5a'); P(31, -24, 12, 6, '#2a3a5a');
  P(24, -29, 12, 3, OUT); const on = (t >> 3) % 2; P(25, -28, 5, 2, on ? '#ff3030' : '#601010'); P(30, -28, 5, 2, on ? '#202060' : '#3050ff');
  for (const wx of [12, 50]) { P(wx - 6, -8, 12, 12, OUT); P(wx - 5, -7, 10, 10, '#1a1a1a'); P(wx - 2, -4, 4, 4, '#8a8a90'); }
  P(2, -15, 10, 2, '#e8c84a');
  ctx.restore();
  sirenGlow(x + 32, y - 28, t, 22, 0.25);
}

// ---------- OPENING (Chapter 1 intro) ----------
async function opening() {
  setTheme(1);
  fadeA = 1; letterbox = 1; setSong(null);
  scene(() => R(0, 0, W, H, '#000'));
  await wait(20);
  await caption('DECEMBER 11.  5:58 AM.\nPALMETTO KEY, FLORIDA.', 110);
  // --- living room, TV news ---
  const tv = { ticker: 0 };
  scene(t => {
    R(0, 0, W, H, '#0e0818');
    const fl = 0.75 + 0.25 * Math.sin(t / 3) * ((t >> 4) % 5 === 0 ? 1 : 0.2);
    alpha(0.18 * fl, () => { ctx.fillStyle = '#7ab8ff'; ctx.beginPath(); ctx.moveTo(110, 40); ctx.lineTo(210, 40); ctx.lineTo(320, 180); ctx.lineTo(0, 180); ctx.fill(); });
    // window blinds with dawn
    R(236, 22, 60, 58, '#1a1028'); for (let i = 0; i < 9; i++) R(238, 24 + i * 6, 56, 3, mix('#2a1838', '#ff8a5a', 0.15 + i * 0.03));
    // TV
    R(104, 30, 112, 74, OUT); R(106, 32, 108, 70, '#2a2a34'); R(110, 36, 100, 60, '#0a1830');
    bands(110, 36, 100, 60, ['#10285a', '#1a3a7a'], 6);
    drawPortrait('anchor', 136, 44, !!ui.text && ui.text.name === 'NEWS', false);
    R(110, 78, 100, 9, '#c81e2a'); txt('BREAKING', 113, 80, '#fff', 8);
    R(110, 87, 100, 9, '#f0f0f0');
    ctx.save(); ctx.beginPath(); ctx.rect(110, 87, 100, 9); ctx.clip();
    tv.ticker = (tv.ticker + 0.8) % 900;
    txt('THC AND THCa FEDERALLY ILLEGAL AS OF 6:00 AM  •  ALL STATES COMPLY EXCEPT COLORADO  •  TASK FORCE RAIDS BEGIN  •', 210 - tv.ticker, 89, '#141428', 8);
    ctx.restore();
    if ((t >> 2) % 9 === 0) alpha(0.15, () => R(110, 36 + (t % 60), 100, 2, '#fff'));
    R(150, 104, 20, 6, '#2a2a34'); R(130, 110, 60, 3, '#3a2a3a');
    // couch + Pufinton from behind
    R(40, 140, 240, 40, '#3a1e3a'); R(30, 128, 260, 16, '#4a2848'); R(30, 128, 260, 3, '#5a3458');
    drawChar('puf', 'up', 0, 152, 118, 2);
    R(40, 150, 240, 30, '#3a1e3a');
    alpha(0.25, () => R(0, 0, W, H, '#3a6aff'));
  });
  await fadeTo(0, 40);
  sfx('tv');
  await talk([['NEWS', 'Good morning. As of six a.m., THC and THCa are federally illegal in all fifty states.'], ['NEWS', 'Every governor has agreed to enforce the ban. Every governor except one.'], ['NEWS', 'Colorado has refused. A federal Task Force under Commander Vera Kask begins raids this morning.']]);
  await talk([['PUFINTON', '...Six a.m.?'], ['PUFINTON', 'Kenny opens the shop at six.']]);
  await fadeTo(1, 25);
  // --- dawn raid at the smoke shop ---
  const a = { van: -90, puf: -40, pufOn: 0, box1: 70, box2: 170, cam: 0, kenny: 0 };
  scene(t => {
    bands(0, 0, W, 100, ['#2a1a4a', '#8a3a6a', '#ff8a5a', '#ffc07a'], 14);
    alpha(0.9, () => disc(250, 96, 14, '#fff0b0'));
    R(0, 92, W, 14, '#5a8aa8'); for (let i = 0; i < 12; i++) R(((i * 31 + t * 0.2) % W), 96 + (i % 3) * 3, 10, 1, '#a8d8f0');
    // palms far
    for (let i = 0; i < 5; i++) { const x = 10 + i * 72; R(x, 50, 3, 50, '#2a1a3a'); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 14; j++) R(x + k * j, 50 + j * j / 16, 3, 2, '#2a1a3a'); }
    // shop building
    R(40, 46, 150, 92, OUT); R(42, 48, 146, 90, '#f4bccc'); for (let i = 52; i < 136; i += 5) R(42, i, 146, 1, '#e8a8bc');
    R(38, 40, 158, 10, OUT); R(40, 42, 154, 6, '#2ab8b0');
    R(60, 56, 110, 20, '#1a0f24'); const on = (t >> 4) % 6 !== 0; otxt('SMOKE SHOP', 115, 62, on ? '#ff5fae' : '#5a2a44', 8, 'center'); if (on) alpha(0.2, () => R(56, 52, 118, 28, '#ff5fae'));
    R(98, 92, 34, 46, OUT); R(100, 94, 30, 44, '#2a1408'); R(104, 100, 22, 14, '#f0f0f0'); txt('CLOSED', 105, 104, '#c81e2a', 8);
    R(52, 92, 36, 26, OUT); R(54, 94, 32, 22, '#3a5a8a'); R(142, 92, 36, 26, OUT); R(144, 94, 32, 22, '#3a5a8a');
    // street
    R(0, 138, W, 42, '#5c5a6c'); for (let i = 0; i < W; i += 40) R(i + 10, 158, 20, 2, '#f0d050'); R(0, 138, W, 2, '#8a8898');
    drawCopCar(236, 160, t, true);
    // troopers carrying boxes
    const tr = (x, fr) => { drawChar('trooper', 'right', fr, x, 112); R(x + 3, 118, 12, 9, OUT); R(x + 4, 119, 10, 7, '#c8a060'); R(x + 4, 122, 10, 1, '#8a6a3a'); };
    a.box1 += 0.45; if (a.box1 > 330) a.box1 = -20; a.box2 += 0.45; if (a.box2 > 330) a.box2 = -20;
    tr(a.box1, (t >> 3) % 3); tr(a.box2, ((t >> 3) + 1) % 3);
    drawChar('crane', 'left', 0, 196, 114);
    drawChar('kenny', a.kenny ? 'left' : 'down', 0, 134, 114);
    drawVan(a.van, 162, 1, -t / 4, true);
    if (a.pufOn) drawChar('puf', 'right', a.pufWalk ? (t >> 3) % 3 : 0, a.puf, 120);
  });
  setSong('tense');
  await fadeTo(0, 40);
  sfx('siren');
  await wait(40);
  sfx('engine');
  await tween(a, { van: 10 }, 90);
  await wait(20); sfx('thud');
  a.pufOn = 1; a.puf = 64; a.pufWalk = 1;
  await tween(a, { puf: 100 }, 50); a.pufWalk = 0;
  await talk([['CRANE', 'This shop is closed by order of the Task Force. Effective 12/11.']]);
  a.kenny = 1;
  await talk([['KENNY', 'Puf! They took the whole shop. Even the glass!'], ['PUFINTON', 'Six years of shifts...'], ['CRANE', 'McDaniels. "Pufinton." I know that van.'], ['CRANE', "Don't even think about leaving the island. My bridge is closed."]]);
  await fadeTo(1, 30);
  // --- title reveal ---
  const tt = { y: -60, sub: 0 };
  scene(t => {
    bands(0, 0, W, 110, ['#1a0e3a', '#6a2a6a', '#ff6a5a', '#ffc87a'], 16);
    const sy = 110 - Math.min(40, (t - SC.t0) * 0.15);
    alpha(0.35, () => disc(160, sy, 50, '#ffe0a0')); disc(160, sy, 30, '#fff0c0');
    for (let i = 0; i < 6; i++) R(160 - 34, sy - 20 + i * 8, 68, 2, mix('#ff8a5a', '#ffc87a', i / 6));
    R(0, 110, W, 70, '#1a2a5a');
    for (let y = 112; y < 180; y += 4) { const o = ((t >> 2) + y * 3) % 40; for (let x = -40 + o; x < W; x += 40) R(x, y, 14 - (y - 110) / 8, 1, '#ff9a6a'); }
    alpha(0.4, () => { for (let y = 112; y < 140; y += 3) { const w = 60 - (y - 112) * 2; R(160 - w / 2, y, w, 1, '#ffe0a0'); } });
    for (const [x, hh] of [[24, 80], [290, 70], [52, 54]]) { R(x, 180 - hh, 4, hh, '#100820'); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 22; j++) R(x + k * j, 180 - hh + j * j / 22, 4, 3, '#100820'); }
    otxt('12/11', 162, tt.y + 3, '#8a2b6d', 40, 'center');
    otxt('12/11', 160, tt.y, '#f6e7c1', 40, 'center');
    alpha(tt.sub, () => otxt('THE LONG WAY WEST', 160, 92, '#36d6c3', 8, 'center'));
  });
  setSong('title');
  await fadeTo(0, 40);
  await tween(tt, { y: 34 }, 60);
  sfx('level');
  await tween(tt, { sub: 1 }, 30);
  await wait(90);
  await card('His friends call him Pufinton. He is 31, broke, and done hiding.\n\nColorado is 1,900 miles away.', 'CHAPTER 1');
  await fadeTo(1, 30);
  await tween(lbO, { a: 0 }, 1);
}

// ---------- route map (chapter progress) ----------
const ROUTE = [[268, 132, 'FL'], [232, 112, 'AL'], [200, 116, 'MS'], [176, 88, 'AR'], [138, 84, 'OK'], [128, 58, 'KS'], [76, 54, 'CO']];
function drawRouteMap(n, k, t) {
  R(0, 0, W, H, '#1b1033');
  R(40, 26, 240, 128, OUT); R(42, 28, 236, 124, '#f0dcb0');
  for (let i = 0; i < 18; i++) R(42 + (hash(i, 9) % 230), 28 + (hash(i, 3) % 118), 3, 2, '#e0c898');
  R(42, 28, 236, 2, '#d8c090'); otxt('THE ROUTE', 160, 34, '#8a2b6d', 8, 'center');
  ROUTE.forEach(([x, y, s], i) => {
    if (i < ROUTE.length - 1) { const [x2, y2] = ROUTE[i + 1]; const steps = 16; for (let j = 0; j < steps; j += 2) R(lerp(x, x2, j / steps), lerp(y, y2, j / steps), 2, 2, i < n - 1 ? '#c8323a' : '#9a8a6a'); }
    const done = i < n - 1, cur = i === n - 1;
    disc(x + 1, y + 1, 5, OUT); disc(x + 1, y + 1, 4, i === 6 ? '#36d6c3' : done ? '#c8323a' : cur ? '#ffd040' : '#c8b890');
    txt(s, x - 6, y + 8, '#3a2a1a', 8);
  });
  const i0 = Math.max(0, n - 2), [ax, ay] = ROUTE[i0], [bx, by] = ROUTE[n - 1];
  const vx = lerp(ax, bx, k), vy = lerp(ay, by, k);
  R(vx - 6, vy - 12, 14, 8, OUT); R(vx - 5, vy - 11, 12, 6, '#2f9a90'); R(vx - 5, vy - 8, 12, 1, '#e8e0c8');
  otxt('COLORADO', 76, 42, '#0e6a5a', 8, 'center');
}

// ---------- road trip scene between chapters ----------
async function roadScene(n) {
  setTheme(n); const T = THEMES[n];
  letterbox = 1; fadeA = 1;
  const r = { k: 0 };
  scene(t => drawRouteMap(n, r.k, t));
  setSong('drive', TRANS[n]);
  await fadeTo(0, 25);
  await tween(r, { k: 1 }, 80);
  await wait(30);
  await fadeTo(1, 20);
  const v = { x: -80, speed: 3, smoke: 0, stopped: 0, sign: 400, walkers: n === 7 };
  const SC_road = t => {
    const sp = v.stopped ? 0 : v.speed;
    v.scroll = (v.scroll || 0) + sp; v.sign -= sp;
    bands(0, 0, W, 120, T.sky, 14);
    for (let i = 0; i < 4; i++) { const cx = ((i * 97 - v.scroll * 0.05) % (W + 80) + W + 80) % (W + 80) - 40; alpha(0.7, () => { ellipse(cx, 20 + i * 12, 24, 4, '#fff'); ellipse(cx + 12, 17 + i * 12, 12, 4, '#fff'); }); }
    // far layer
    const far = T.far;
    for (let i = -1; i < 8; i++) {
      const x = i * 50 - (v.scroll * 0.15) % 50;
      if (n === 7 || n === 4) { for (let j = 0; j < 46; j++) R(x + 25 - j * 0.9, 66 + j, j * 1.8 + 1, 1, j < 8 && n === 7 ? '#f4f8fc' : far); }
      else { R(x, 100, 50, 14, far); R(x + 10, 92, 14, 10, shade(far, 0.9)); }
    }
    // mid layer (trees)
    R(0, 112, W, 20, T.ground2);
    for (let i = -1; i < 10; i++) {
      const x = i * 40 - (v.scroll * 0.5) % 40;
      if (T.tree === 'palm') { R(x + 18, 86, 3, 30, T.trunk); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 12; j++) R(x + 19 + k * j, 86 + j * j / 14, 3, 2, T.leaf); }
      else { R(x + 18, 104, 3, 12, T.trunk); for (let j = 0; j < 4; j++) R(x + 14 - j * 2 + 3, 82 + j * 6, 10 + j * 4 - 6, 7, T.leaf); }
    }
    if (n === 6) for (let x = 0; x < W; x += 3) R(x, 114 + ((x + Math.round(v.scroll)) % 5), 2, 12, '#e8c050');
    if (n === 2) for (let x = -10; x < W; x += 9) R(x + ((-v.scroll * 0.5) % 9), 120, 3, 3, '#f8f8f4');
    // road
    R(0, 132, W, 30, T.path); R(0, 132, W, 2, shade(T.path, 1.3)); R(0, 160, W, 2, T.pathD);
    for (let x = -40; x < W + 40; x += 40) R(x - (v.scroll % 40), 146, 20, 2, T.line);
    R(0, 162, W, 18, T.ground);
    // state sign
    if (v.sign > -60 && v.sign < W + 20) { R(v.sign + 28, 116, 3, 24, '#6a6a72'); R(v.sign, 92, 64, 26, OUT); R(v.sign + 1, 93, 62, 24, '#2a6a3a'); txt('WELCOME TO', v.sign + 4, 97, '#f0f0e8', 8); txt(CHAPTERS[n].state.slice(0, 7), v.sign + 4, 107, '#ffe14a', 8); }
    // van or walkers
    if (v.walkers) {
      G.party.slice(0, 4).forEach((id, i) => { const lk = CREW[id].look; drawChar(lk, 'right', (t >> 3) % 3, 150 - i * 22, 128); });
    } else {
      const bob = v.stopped ? 0 : ((t >> 2) % 2);
      drawVan(v.x, 158 - bob, 1, v.stopped ? 0 : -v.scroll / 6, true);
      if (!v.stopped && t % 6 === 0) puff(v.x - 4, 152, -1.5, -0.2, 3, '#c8c8d0', 30);
      if (v.smoke && t % 4 === 0) puff(v.x + 58, 128, rnd(-0.3, 0.3), -0.6, 5, '#6a6a70', 60);
    }
    if (n === 3 && v.lights) { sirenGlow(30, 130, t, 70); }
  };
  scene(SC_road);
  await fadeTo(0, 25);
  sfx('engine');
  if (!v.walkers) await tween(v, { x: 128 }, 70); else await wait(40);
  await wait(50);
  if (n === 3) v.lights = 1;
  await CHAPTERS[n].intro();
  if (SCANNER[n]) { await fadeTo(1, 20); await scannerScene(n); await fadeTo(1, 1); scene(SC_road); await fadeTo(0, 20); }
  if (n === 6) { v.smoke = 1; sfx('thud'); await tween(v, { speed: 0 }, 60); v.stopped = 1; await wait(60); }
  await fadeTo(1, 30);
  letterbox = 0;
}

// ---------- Task Force scanner chatter (chapters 4 to 7) ----------
async function scannerScene(n) {
  letterbox = 1;
  scene(t => {
    R(0, 0, W, H, '#07040e');
    for (let y = 0; y < H; y += 3) R(0, y, W, 1, '#0d0818');
    // command room wall of screens
    for (let i = 0; i < 5; i++) { const x = 8 + i * 62; R(x, 18, 56, 36, OUT); R(x + 1, 19, 54, 34, (t + i * 20) % 90 < 4 ? '#3a6a8a' : '#10203a'); for (let k = 0; k < 4; k++) R(x + 4, 23 + k * 7, 20 + hash(i, k + (t >> 5)) % 26, 2, '#36d6c3'); }
    R(8, 18 + 40, 304, 2, '#ff3a4a');
    otxt('TASK FORCE  //  SECURE CHANNEL', W / 2, 64, (t >> 4) % 2 ? '#ff5a5a' : '#ffe14a', 8, 'center');
    const talking = !!ui.text && (ui.text.name === 'KASK' || ui.text.name === 'VOSS');
    drawPortraitBig(ui.text && ui.text.name === 'VOSS' ? 'voss' : 'kask', 128, 74, 1.3, false);
    for (let i = 0; i < 24; i++) { const hgt = talking ? 2 + Math.abs(Math.sin(t / 3 + i)) * 10 : 1; R(20 + i * 3, 110 - hgt, 2, hgt, '#7affc0'); R(240 + i * 3, 110 - hgt, 2, hgt, '#7affc0'); }
    sirenGlow(10, 100, t, 50, 0.08); sirenGlow(310, 100, t + 8, 50, 0.08);
  });
  sfx('blip');
  await fadeTo(0, 20);
  await talk(SCANNER[n]);
  await fadeTo(1, 20);
}
// ---------- true ending: the Seven Seeds ----------
async function seedsScene() {
  setTheme(7); letterbox = 1;
  const g = { k: 0 };
  const cols = ['#ffb040', '#6a8aff', '#36d6c3', '#4ac84a', '#ff6a3a', '#ffe14a', '#e8f0ff'];
  scene(t => {
    bands(0, 0, W, 100, ['#3a4a9a', '#7a8ad0', '#c8d0f0'], 12);
    for (let i = 0; i < 5; i++) { const x = i * 80 - 20, hh = 40 + (i % 2) * 12; for (let j = 0; j < hh; j++) R(x + 40 - j * 0.9, 96 - hh + j, j * 1.8 + 1, 1, j < 10 ? '#f4f8fc' : '#6a7ab0'); }
    R(0, 96, W, 84, '#e8eef6'); R(0, 108, W, 20, '#6a4a3a'); for (let x = 0; x < W; x += 6) R(x, 108 + (hash(x, 3) % 4), 4, 2, '#8a6a4a');
    for (let i = 0; i < 7; i++) {
      const x = 34 + i * 42, base = 116, grow = clamp(g.k * 8 - i * 0.6, 0, 1), hgt = Math.round(grow * 30);
      R(x - 4, base, 9, 3, '#4a3020');
      if (hgt > 0) {
        R(x, base - hgt, 2, hgt, '#3a8a3a');
        for (let j = 0; j < 3 && hgt > 8 + j * 8; j++) { const ly = base - 8 - j * 8; R(x - 6 + j, ly, 6 - j, 2, cols[i]); R(x + 2, ly, 6 - j, 2, cols[i]); }
        if (grow >= 1) { R(x - 1, base - hgt - 3, 4, 4, cols[i]); if ((t + i * 9) % 40 < 20) R(x, base - hgt - 5, 1, 1, '#ffffff'); }
      }
    }
    if (t % 4 === 0) puff(rnd(0, W), rnd(0, 110), rnd(-0.2, 0.2), 0.3, 1, '#ffffff', 120);
  });
  await fadeTo(0, 40);
  await card('Seven states. Seven rare strains, carried in a sandwich bag the whole way.\n\nThe crew digs seven holes in the first soft ground past the Line.', 'THE SEVEN SEEDS');
  sfx('level');
  await tween(g, { k: 1 }, 200);
  await talk([['POPS', 'Florida Mango Haze. Bama Blue Dream. Delta Kush. Ozark OG.'], ['WREN', 'Route 66 Diesel. Prairie Gold. Rocky Mountain High.'], ['PUFINTON', 'Every state that tried to stop us, growing in one garden.'], ['JEAN', 'Then we come back every spring. All of us.']]);
  await card('They call it the Seven Seeds garden. In a year, people come from every state to see it.\n\nThere is a sign at the gate. It says: FOR ANYONE STILL RUNNING.', 'TRUE ENDING');
}
// ---------- VS splash before a boss ----------
async function vsSplash(boss) {
  const prev = state;
  const s = { k: 0, f: 0 };
  sfx('sting');
  const look = FOES[boss] && FOES[boss].look;
  SC = { t0: tick, draw: t => {
    R(0, 0, W, H, '#0b0616');
    const k = s.k;
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(176, 0); ctx.lineTo(144, H); ctx.lineTo(0, H); ctx.clip();
    bands(0, 0, W, H, ['#1a3a6a', '#36d6c3'], 10); for (let i = 0; i < 30; i++) R((i * 37 + t * 6) % W, (i * 23) % H, 18, 1, '#a0fff0');
    ctx.save(); ctx.translate(lerp(-120, 0, k), 0); drawPortraitBig('puf', 20, 30, 2.2); ctx.restore();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(180, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(148, H); ctx.clip();
    bands(0, 0, W, H, ['#5a0e1e', '#ff3a4a'], 10); for (let i = 0; i < 30; i++) R(W - (i * 41 + t * 6) % W, (i * 29) % H, 18, 1, '#ffb0b0');
    ctx.save(); ctx.translate(lerp(140, 0, k), 0);
    if (look) drawPortraitBig(look, 196, 30, 2.2, true); else drawBeast(boss, 196, 34, 110, t);
    ctx.restore(); ctx.restore();
    R(176, 0, 4, H, '#fff');
    const vs = 1 + (1 - k) * 2;
    otxt('VS', 162, 80 - 8 * vs + 8, '#ffe14a', Math.round(16 * vs), 'center');
    alpha(k, () => { otxt('PUFINTON', 70, 150, '#fff', 8, 'center'); otxt(FOES[boss].name, 250, 150, '#fff', 8, 'center'); });
    if (s.f > 0) alpha(s.f, () => R(0, 0, W, H, '#fff'));
  } };
  state = 'scene';
  await tween(s, { k: 1 }, 24);
  s.f = 1; sfx('hit'); await tween(s, { f: 0 }, 12);
  await wait(60);
  state = prev; SC = null;
}
function drawPortraitBig(look, x, y, sc, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawPortrait(look, 0, 0, false, flip); ctx.restore();
}

// ---------- ending ----------
async function endingScene() {
  setTheme(7); letterbox = 1; fadeA = 1;
  const e = { x: -40, sun: 150 };
  scene(t => {
    bands(0, 0, W, 120, ['#2a2a6a', '#c86a8a', '#ffc08a', '#fff0c0'], 16);
    disc(160, e.sun, 22, '#fff4c0');
    for (let i = 0; i < 6; i++) { const x = i * 64 - 20, hh = 52 + (i % 3) * 10; for (let j = 0; j < hh; j++) { R(x + 32 - j * 0.9, 120 - hh + j, j * 1.8 + 1, 1, j < 12 ? '#f4f8fc' : '#5a6a9a'); R(x + 32, 120 - hh + j, j * 0.9 + 1, 1, j < 12 ? '#d8e0f0' : '#4a5a88'); } }
    R(0, 120, W, 60, '#e8eef6'); R(0, 140, W, 16, '#9a8a7a');
    R(220, 104, 3, 38, '#6a4a2a'); R(196, 88, 54, 20, OUT); R(197, 89, 52, 18, '#2a6a3a'); txt('WELCOME', 200, 92, '#f0f0e8', 8); txt('COLORADO', 200, 100, '#ffe14a', 8);
    G.party.slice(0, 6).forEach((id, i) => drawChar(CREW[id].look, 'right', e.walk ? (t >> 3) % 3 : 0, e.x - i * 20, 122));
    if (t % 3 === 0) puff(rnd(0, W), rnd(0, 120), rnd(-0.3, 0.3), 0.4, 1, '#ffffff', 120);
  });
  setSong('end');
  await fadeTo(0, 50);
  e.walk = 1;
  await Promise.all([tween(e, { x: 250 }, 260), tween(e, { sun: 70 }, 260)]);
  e.walk = 0;
}
async function creditsRoll() {
  const lines = ['12/11', 'THE LONG WAY WEST', '', 'CREATED BY', 'RASSIR', '', 'STORY', 'RASSIR', '', 'CAST', 'PUFINTON  McDANIELS', 'DOT RAMSEY', 'BAYOU JEAN', 'WREN', 'STRIKE DELGADO', 'POPS HAVERTY', 'MANGO  KENNY  LURLEEN', 'EARL  MOSS  DEE  JUNE  ROSA', '', 'AND THE TASK FORCE', 'CRANE  HOLLIS  MARLOWE', 'VOSS  CMDR. VERA KASK', '', 'THANKS FOR PLAYING'];
  const c = { y: H + 10 };
  scene(t => {
    R(0, 0, W, H, '#0b0616');
    for (let i = 0; i < 40; i++) R((hash(i, 1) % W), (hash(i, 2) % H), 1, 1, (t + i * 7) % 60 < 30 ? '#fff' : '#6a6a8a');
    lines.forEach((l, i) => { const y = c.y + i * 16; if (y > -10 && y < H) otxt(l, W / 2, y, i === 0 ? '#ff5fae' : (l === l.toUpperCase() && ['CREATED BY', 'STORY', 'CAST', 'AND THE TASK FORCE'].includes(l)) ? '#36d6c3' : '#f6e7c1', i === 0 ? 16 : 8, 'center'); });
  });
  await fadeTo(0, 30);
  await tween(c, { y: -lines.length * 16 + 70 }, 900);
  await wait(120);
  await fadeTo(1, 40);
}
