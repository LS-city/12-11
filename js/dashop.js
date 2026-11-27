/* 12/11 — 16-bit edition. DA SHOP: the market, the mini-games (ROLL IT UP, PACK IT) and the ULTIMATE moves. */
'use strict';

const hasKey = k => !!(G && G.keys && G.keys[k]);

// ================= helpers =================
function stickPx(x0, y0, x1, y1, th, c) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i++) { const t = i / n; R(x0 + (x1 - x0) * t - th / 2, y0 + (y1 - y0) * t - th / 2, th, th, c); }
}
function rays(cx, cy, n, len, rot, c, th = 2) { for (let k = 0; k < n; k++) { const a = rot + k * Math.PI * 2 / n; stickPx(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, th, c); } }
function ringPx(cx, cy, r, c, sq = 0.6) { for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; R(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r * sq - 1, 3, 3, c); } }
function sparkle(x, y, c, s = 2) { R(x - s, y, 2 * s + 1, 1, c); R(x, y - s, 1, 2 * s + 1, c); }

// ================= item icons (16-unit grid, any scale) =================
function drawIcon(icon, X, Y, s) {
  const P = (x, y, w, h, c) => R(X + x * s, Y + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
  const L = (x0, y0, x1, y1, th, c) => stickPx(X + x0 * s, Y + y0 * s, X + x1 * s, Y + y1 * s, Math.max(1, th * s), c);
  const D = (cx, cy, r, c) => disc(X + cx * s, Y + cy * s, Math.max(1, Math.round(r * s)), c);
  const blink = (tick >> 3) % 2;
  switch (icon) {
    case 'gummy':
      P(4, 1, 3, 3, OUT); P(9, 1, 3, 3, OUT); P(4, 3, 8, 5, OUT); P(3, 7, 10, 7, OUT); P(3, 13, 4, 2, OUT); P(9, 13, 4, 2, OUT);
      P(5, 2, 1, 1, '#ff4a6a'); P(10, 2, 1, 1, '#ff4a6a'); P(5, 4, 6, 3, '#ff4a6a'); P(4, 8, 8, 5, '#ff4a6a'); P(4, 13, 2, 1, '#ff4a6a'); P(10, 13, 2, 1, '#ff4a6a');
      P(5, 4, 2, 1, '#ffb0c0'); P(5, 8, 2, 2, '#ffb0c0'); P(6, 5, 1, 1, OUT); P(9, 5, 1, 1, OUT); P(7, 9, 2, 3, '#ff8aa0'); break;
    case 'brownie':
      P(2, 5, 12, 9, OUT); P(3, 6, 10, 7, '#6a3a1e'); P(3, 6, 10, 2, '#3a1e0e'); P(4, 6, 2, 1, '#9a6a3a'); P(9, 7, 2, 1, '#9a6a3a'); P(5, 10, 1, 1, '#3a1e0e'); P(9, 11, 1, 1, '#3a1e0e'); P(3, 12, 10, 1, '#4a2614'); break;
    case 'cookie':
      D(8, 8, 7, OUT); D(8, 8, 6, '#d89a50'); D(7, 7, 4, '#e8b468'); [[5, 5], [10, 6], [7, 9], [11, 10], [5, 11]].forEach(([a, b]) => P(a, b, 2, 2, '#3a1e0e'));
      P(8, 4, 1, 1, '#ff5fae'); P(4, 8, 1, 1, '#36d6c3'); P(12, 8, 1, 1, '#ffe14a'); P(9, 12, 1, 1, '#ff5fae'); break;
    case 'papers':
      P(5, 1, 6, 3, OUT); P(6, 1, 4, 2, '#ffffff'); P(3, 3, 10, 11, OUT); P(4, 4, 8, 9, '#e85a3a'); P(4, 4, 8, 3, '#ffffff'); P(6, 9, 4, 2, '#ffe14a'); P(4, 12, 8, 1, '#a83a2a'); break;
    case 'cone':
      for (let i = 0; i < 11; i++) P(3 + i * 0.4, 2 + i, 10 - i * 0.8, 1, OUT);
      for (let i = 1; i < 10; i++) P(4 + i * 0.4, 2 + i, 8 - i * 0.8, 1, i % 3 ? '#f4f0e8' : '#d8d0c0');
      P(3, 1, 10, 2, OUT); P(4, 1, 8, 1, '#6abf5a'); P(7, 13, 2, 2, '#c8a060'); break;
    case 'wrap':
      L(3, 12, 13, 4, 4, OUT); L(3, 12, 13, 4, 2.6, '#6a8a3a'); L(3, 11, 13, 3, 0.8, '#9aba5a'); for (let i = 1; i < 5; i++) P(3 + i * 2, 11 - i * 1.6, 1, 1, '#3a5a20'); P(12, 3, 2, 2, '#c8a060'); break;
    case 'spoon': case 'bowl':
      L(7, 9, 14, 6, 3.2, OUT); L(7, 9, 14, 6, 1.8, '#36d6c3'); L(8, 8, 13, 6, 0.6, '#b0fff0');
      D(5, 9, 4.5, OUT); D(5, 9, 3.5, '#36d6c3'); D(4, 8, 1.5, '#b0fff0');
      if (icon === 'bowl') { D(5, 8, 2.2, '#4a9a3a'); P(4, 7, 1, 1, '#8ade5a'); P(6, 8, 1, 1, '#2a6a2a'); if (blink) { D(5, 3, 1.5, '#e0e0f0'); D(7, 1, 1, '#e0e0f0'); } } else D(5, 9, 1.2, OUT);
      P(11, 7, 1, 1, '#ff5fae'); break;
    case 'bong': case 'bongp':
      P(5, 0, 6, 1, OUT); P(6, 1, 4, 11, OUT); P(7, 1, 2, 10, '#b0e8ff'); P(7, 2, 1, 8, '#ffffff');
      P(3, 10, 10, 5, OUT); P(4, 11, 8, 3, '#b0e8ff'); P(4, 12, 8, 2, '#3a9ad8');
      L(10, 11, 13, 8, 1.6, OUT); P(12, 6, 3, 2, OUT); P(12, 6, 3, 1, icon === 'bongp' ? '#4a9a3a' : '#7a7a8a');
      if (icon === 'bongp' && blink) { D(13.5, 3, 1.5, '#e0e0f0'); D(12, 1, 1, '#e0e0f0'); }
      P(7, 12 - ((tick >> 3) % 3), 1, 1, '#ffffff'); P(5, 13, 1, 1, '#ffffff'); break;
    case 'screen':
      D(8, 8, 6, OUT); D(8, 8, 5, '#c8c8d0'); for (let i = 4; i <= 12; i += 2) { P(i, 3, 1, 10, '#7a7a8a'); P(3, i, 10, 1, '#7a7a8a'); } D(6, 6, 1.5, '#ffffff'); break;
    case 'juice': case 'juice2': case 'chaser': {
      const big = icon === 'chaser', liq = { juice: '#ff9a2a', juice2: '#7affe0', chaser: '#c86aff' }[icon];
      P(7, 0, 2, 1, OUT); P(6, 1, 4, 3, OUT); P(7, 2, 2, 1, '#2a2a3a');
      P(big ? 3 : 5, 4, big ? 10 : 6, 11, OUT); P(big ? 4 : 6, 5, big ? 8 : 4, 9, liq); P(big ? 4 : 6, 5, 1, 9, '#ffffff');
      P(big ? 5 : 6, 8, big ? 6 : 4, 3, '#f6e7c1'); P(big ? 6 : 7, 9, big ? 4 : 2, 1, liq);
      if (big) { D(3, 2.5, 2, '#f0f0ff'); D(12, 2, 2, '#f0f0ff'); D(8, 0.5, 2, '#f0f0ff'); }
    } break;
    case 'grinder':
      P(2, 4, 12, 10, OUT); P(3, 5, 10, 8, '#ffd040'); P(3, 8, 10, 1, '#a87a10'); P(3, 5, 10, 1, '#fff0a0');
      for (let i = 3; i < 13; i += 2) P(i, 3, 1, 1, OUT); P(4, 6, 2, 1, '#fff0a0'); P(5, 10, 6, 1, '#e8a820'); if (blink) sparkle(X + 13 * s, Y + 2 * s, '#ffffff', s); break;
    case 'lighter':
      P(5, 6, 6, 9, OUT); P(6, 7, 4, 7, '#3fe08a'); P(6, 7, 1, 7, '#a0ffc8'); P(5, 3, 6, 3, OUT); P(6, 4, 4, 1, '#c8c8d0'); P(9, 2, 2, 2, OUT);
      P(7, blink ? 0 : 1, 2, 3, '#ffb040'); P(7, 2, 1, 1, '#ffffa0'); break;
    case 'bomb':
      D(7, 10, 5, OUT); D(7, 10, 4, '#3a3a4a'); D(5.5, 8.5, 1.5, '#8a8a9a'); L(9, 5, 13, 1, 1.4, '#c8a060');
      if (blink) { P(12, 0, 3, 1, '#ffe14a'); P(13, -1, 1, 3, '#ff8a3a'); } break;
    case 'box':
      P(4, 2, 3, 4, '#ffe14a'); P(9, 1, 3, 5, '#ff5a3a'); P(4, 2, 3, 1, OUT); P(2, 6, 12, 8, OUT); P(3, 7, 10, 6, '#ff5fae'); P(1, 4, 14, 3, OUT); P(2, 5, 12, 1, '#ffd0e8'); P(6, 9, 4, 2, '#ffffff'); break;
    case 'joint':
      L(2, 13, 13, 3, 2.8, OUT); L(2, 13, 13, 3, 1.4, '#f4f0e8'); P(2, 12, 2, 2, '#c8a060'); P(12, 2, 2, 2, blink ? '#ff6a2a' : '#ffd040');
      if (blink) { D(14.5, 0.5, 1, '#e0e0f0'); } break;
    case 'blunt':
      L(2, 13, 13, 3, 4, OUT); L(2, 13, 13, 3, 2.6, '#7a4a24'); L(2, 12.5, 13, 2.5, 0.8, '#a8703a'); for (let i = 1; i < 5; i++) P(3 + i * 2, 11 - i * 1.8, 1, 1, '#4a2a14'); P(12, 2, 2, 2, blink ? '#ff6a2a' : '#ffd040'); break;
    case 'cross':
      L(1, 8, 15, 8, 2.8, OUT); L(8, 2, 8, 15, 2.8, OUT); L(1, 8, 15, 8, 1.4, '#f4f0e8'); L(8, 2, 8, 15, 1.4, '#f4f0e8');
      P(0, 7, 2, 2, blink ? '#ff6a2a' : '#ffd040'); P(14, 7, 2, 2, blink ? '#ffd040' : '#ff6a2a'); P(7, 1, 2, 2, blink ? '#ff6a2a' : '#ffd040'); P(7, 14, 2, 2, '#c8a060'); break;
  }
}

// ================= DA SHOP map =================
const SHOP_ROWS = [
  'ZZZZZZZZZZZZZZZZ',
  '1111F2222F3333FY',
  'FFFFFFFFFFFFFFFF',
  '4FFFFUUUUFFFFFJJ',
  '4FFFFFFFFFFFFFJJ',
  'FFFFFFFFFFFFFFFF',
  '5FFFFFFFFFFFFFFY',
  '5FFFFFFFFFFFFFFF',
  'FFFFFFFFFFFFFFFF',
  'ZZZZZZZMZZZZZZZZ'
];
const SHELF_CAT = { 1: 'EDIBLES', 2: 'WRAPS', 3: 'PIPES', 4: 'E-JUICE', 5: 'SPECIALS' };
const SHOP_NPCS = [
  { kind: 'plug', x: 6, y: 2, look: 'plug', name: 'DA PLUG' },
  { kind: 'lefty', x: 13, y: 5, look: 'lefty', name: 'LEFTY' }
];
const SHOP_TILES = new Set(['F', 'Z', 'M', '1', '2', '3', '4', '5', 'U', 'J', 'Y']);
['G', 'g', 'Z', '1', '2', '3', '4', '5', 'U', 'J', 'Y'].forEach(t => BLOCK.add(t));
NAME_LOOK['DA PLUG'] = 'plug'; NAME_LOOK.LEFTY = 'lefty';
let inShop = null; // street position while inside

// storefront spot: the open ground closest to the chapter start that doesn't cut any path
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
  for (let y = 2; y < H_ - 2; y++) for (let x = 1; x < W_ - 2; x++) {
    const r1 = rank(m[y][x]), r2 = rank(m[y][x + 1]);
    if (r1 < 0 || r2 < 0 || !base.has(x + ',' + (y + 1)) || rank(m[y + 1][x]) < 0) continue;
    if (m[y - 1][x] === 'P' || m[y - 1][x + 1] === 'P') continue;
    if (keep.some(([a, b]) => (a === x || a === x + 1) && b === y)) continue;
    if ([...ppl, C.boss].some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 3)) continue;
    const d = Math.abs(x - C.start[0]) + Math.abs(y - C.start[1]) + r1 + r2;
    if (d >= bd) continue;
    const after = flood([[x, y], [x + 1, y]]);
    if (after.size !== base.size - [[x, y], [x + 1, y]].filter(([a, b]) => base.has(a + ',' + b)).length) continue;
    bd = d; best = [x, y];
  }
  return (shopSpots[n] = best || [C.start[0] + 1, C.start[1] - 2]);
}
function placeStorefront(n, m) { const [x, y] = shopSpot(n, m); m[y][x] = 'G'; m[y][x + 1] = 'g'; }

// ================= shop tile art =================
const SHOPC = { floorA: '#2a1a44', floorB: '#22143a', grout: '#160c26', wall: '#3a1e5a', wallD: '#2a1444', wood: '#7a4a2a', woodD: '#4a2a14', woodL: '#a8703a', pink: '#ff5fae', teal: '#36d6c3', green: '#3fe08a' };
function shopFloor(t, x, y, tx, ty) {
  if (t === 'G' || t === 'g') { floorBase(x, y, tx, ty); return true; }
  if (!inShop || !SHOP_TILES.has(t)) return false;
  if (t === 'Z') { R(x, y, 16, 16, SHOPC.wall); return true; }
  R(x, y, 16, 16, (tx + ty) % 2 ? SHOPC.floorA : SHOPC.floorB); R(x, y, 16, 1, SHOPC.grout); R(x, y, 1, 16, SHOPC.grout);
  const h = hash(tx, ty); if (h % 5 === 0) alpha(0.25, () => R(x + 3, y + 5, 6, 1, SHOPC.pink));
  if (t === 'M') { R(x + 1, y + 2, 14, 12, OUT); R(x + 2, y + 3, 12, 10, '#2a8a5a'); for (let i = 5; i < 13; i += 3) R(x + 3, y + i, 10, 1, '#1e6a44'); if ((tick >> 4) % 2) { R(x + 6, y + 6, 4, 2, '#ffe14a'); R(x + 7, y + 8, 2, 2, '#ffe14a'); } }
  return true;
}
function shelfContents(k, x, y, r) {
  const a = (tick >> 5) % 2;
  if (k === 1) { R(x + 2, y + 1, 4, 4, '#ff4a6a'); R(x + 2, y + 1, 2, 1, '#ffb0c0'); R(x + 7, y + 2, 3, 3, '#6a3a1e'); R(x + 11, y + 1, 4, 4, '#d89a50'); R(x + 12, y + 2, 1, 1, '#3a1e0e'); }
  if (k === 2) { for (let i = 0; i < 4; i++) { R(x + 2 + i * 3, y, 2, 5, ['#e85a3a', '#ffffff', '#6a8a3a', '#f4f0e8'][(i + r) % 4]); } }
  if (k === 3) { R(x + 2, y + 2, 4, 3, SHOPC.teal); R(x + 5, y + 3, 3, 1, SHOPC.teal); R(x + 10, y - 1, 2, 6, '#b0e8ff'); R(x + 9, y + 3, 4, 2, '#3a9ad8'); }
  if (k === 4) { for (let i = 0; i < 3; i++) { R(x + 2 + i * 5, y + 1, 3, 4, ['#ff9a2a', '#7affe0', '#c86aff'][i]); R(x + 3 + i * 5, y, 1, 1, OUT); } }
  if (k === 5) { R(x + 2, y + 1, 4, 4, '#ffd040'); R(x + 9, y + 1, 3, 4, SHOPC.green); R(x + 13, y + 2, 2, 3, '#3a3a4a'); if (((tick >> 3) + r) % 7 === 0) sparkle(x + 4, y, '#ffffff'); }
}
function shopObj(t, x, y, tx, ty) {
  if (t === 'G' || t === 'g') { drawStorefront(t, x, y, tx, ty); return true; }
  if (!inShop || !SHOP_TILES.has(t)) return false;
  const f = tick;
  switch (t) {
    case 'Z':
      R(x, y, 16, 16, SHOPC.wall);
      for (let i = 3; i < 16; i += 5) R(x, y + i, 16, 1, SHOPC.wallD);
      for (let i = (ty % 2) * 5 + 2; i < 16; i += 10) R(x + i, y, 1, 16, SHOPC.wallD);
      if (ty === 0) {
        const on = ((f >> 2) + tx * 3) % 37 !== 0;
        alpha(0.35, () => R(x, y + 11, 16, 6, SHOPC.pink));
        R(x, y + 13, 16, 2, on ? SHOPC.pink : '#7a2a5a'); R(x, y + 13, 16, 1, on ? '#ffd0e8' : '#7a2a5a');

      } else { R(x, y, 16, 2, SHOPC.wallD); }
      return true;
    case '1': case '2': case '3': case '4': case '5': {
      const k = +t, wide = k <= 3, top = wide ? y - 8 : y - 4, hh = wide ? 25 : 20;
      const leftEdge = map[ty][tx - 1] !== t, rightEdge = map[ty][tx + 1] !== t;
      R(x, top, 16, hh, OUT); R(x + (leftEdge ? 1 : 0), top + 1, 16 - (leftEdge ? 1 : 0) - (rightEdge ? 1 : 0), hh - 1, SHOPC.woodD);
      if (wide) { R(x, top + 1, 16, 9, '#5a1a4a'); R(x, top + 1, 16, 1, '#8a2b6d'); if (leftEdge) { const lbl = SHELF_CAT[k]; stxt(lbl, x + 32, top + 2, '#ffe14a', 8, 'center'); } }
      const r0 = wide ? top + 11 : top + 3;
      for (let r = 0; r < 2; r++) { const yy = r0 + r * 7; shelfContents(k, x, yy, r + tx); R(x + 1, yy + 5, 14, 2, SHOPC.wood); R(x + 1, yy + 5, 14, 1, SHOPC.woodL); }
      return true;
    }
    case 'U': {
      R(x, y - 6, 16, 22, OUT); R(x, y - 5, 16, 4, '#e8e0f0'); R(x, y - 5, 16, 1, '#ffffff'); R(x, y - 1, 16, 17, '#6a2aa8'); R(x, y + 2, 16, 2, SHOPC.green);
      alpha(0.3, () => R(x, y + 4, 16, 3, SHOPC.green));
      for (let i = 8; i < 16; i += 4) R(x, y + i, 16, 1, '#4a1a80');
      if (tx === 6) { R(x + 2, y - 14, 12, 9, OUT); R(x + 3, y - 13, 10, 7, '#3a3a4a'); R(x + 4, y - 12, 8, 3, SHOPC.green); txt('$', x + 5, y - 13, '#0a3a1a', 8); }
      if (tx === 8) { R(x + 4, y - 11, 8, 6, OUT); R(x + 5, y - 10, 6, 4, '#ffd040'); if ((f >> 4) % 2) sparkle(x + 12, y - 12, '#ffffff'); }
      return true;
    }
    case 'J': {
      const L = map[ty][tx - 1] !== 'J', T = map[ty - 1][tx] !== 'J';
      R(x, y, 16, 16, OUT); R(x + (L ? 1 : 0), y + (T ? 1 : 0), 16 - (L ? 1 : 0) - (map[ty][tx + 1] !== 'J' ? 1 : 0), 15 - (T ? 0 : -1), SHOPC.wood);
      R(x, y + (T ? 1 : 0), 16, 1, SHOPC.woodL);
      if (T && L) { R(x + 3, y + 4, 10, 7, '#f4f0e8'); R(x + 3, y + 4, 10, 1, '#ffffff'); R(x + 5, y + 7, 6, 2, '#4a9a3a'); }
      if (T && !L) { disc(x + 7, y + 7, 5, OUT); disc(x + 7, y + 7, 4, '#ffd040'); disc(x + 7, y + 7, 2, '#a87a10'); }
      if (!T && L) { R(x + 2, y + 3, 12, 8, OUT); R(x + 3, y + 4, 10, 6, '#3a3a4a'); R(x + 5, y + 6, 6, 2, '#6abf5a'); }
      if (!T && !L) { stickPx(x + 3, y + 10, x + 12, y + 5, 2, '#f4f0e8'); R(x + 11, y + 4, 2, 2, (f >> 3) % 2 ? '#ff6a2a' : '#ffd040'); if (f % 40 === 0) puff(tx * 16 + 12, ty * 16 + 2, 0.05, -0.3, 2, '#e0e0f0', 50); }
      return true;
    }
    case 'Y': {
      shadow(x + 8, y + 15, 5);
      R(x + 5, y + 12, 6, 4, OUT); R(x + 6, y + 13, 4, 2, '#c8c8d0');
      R(x + 5, y - 6, 6, 18, OUT); R(x + 6, y - 5, 4, 16, '#8b2fc9');
      const b1 = 9 - ((f >> 3) % 13), b2 = 9 - ((f >> 3) + 6) % 13;
      R(x + 6, y + b1, 3, 3, '#ff8a3a'); R(x + 7, y + b2, 3, 2, '#ffd040');
      R(x + 6, y - 8, 4, 2, OUT); alpha(0.18, () => disc(x + 8, y + 2, 12, '#c86aff'));
      return true;
    }
  }
  return false;
}
function drawStorefront(t, x, y, tx, ty) {
  const f = tick;
  if (t === 'G') {
    // building: two tiles wide, two tiles tall, door on the left tile
    R(x - 1, y - 18, 34, 34, OUT); R(x, y - 17, 32, 33, '#3a1e5a');
    for (let i = -14; i < 16; i += 5) R(x, y + i, 32, 1, '#2a1444');
    R(x - 3, y - 22, 38, 6, OUT); R(x - 2, y - 21, 36, 4, '#6a2aa8'); for (let i = 0; i < 36; i += 6) R(x - 2 + i, y - 21, 3, 4, '#ff5fae');
    // neon sign
    const on = (f >> 3) % 29 !== 0;
    alpha(on ? 0.45 : 0.1, () => R(x - 2, y - 15, 36, 10, '#36d6c3'));
    otxt('DA SHOP', x + 16, y - 14, on ? '#b0fff4' : '#3a6a6a', 8, 'center', '#0a2a3a');
    // door
    R(x + 2, y - 2, 11, 18, OUT); R(x + 3, y - 1, 9, 17, '#2a8a5a'); R(x + 4, y, 7, 8, '#7affc0'); R(x + 9, y + 9, 2, 2, '#ffe14a');
    alpha(0.3, () => R(x + 4, y, 3, 8, '#ffffff'));
    // window
    R(x + 16, y - 2, 14, 12, OUT); R(x + 17, y - 1, 12, 10, '#1a0f2a'); R(x + 18, y + 4, 3, 4, '#ff4a6a'); R(x + 22, y + 2, 2, 6, '#b0e8ff'); R(x + 25, y + 3, 3, 5, '#ffd040');
    if ((f >> 4) % 2) { R(x + 18, y, 9, 2, '#ff5fae'); txt('OPEN', x + 23, y - 1, '#ffd0e8', 8, 'center'); }
    alpha(0.15 + 0.05 * Math.sin(f / 10), () => R(x - 4, y + 14, 40, 6, '#36d6c3'));
  }
  return true;
}

// ================= shop scripts =================
async function enterShop() {
  sfx('door');
  await fadeTo(1, 14);
  inShop = { map, x: pl.tx, y: pl.ty, dir: 'down', theme: TH };
  map = SHOP_ROWS.map(r => r.split('')); setTheme('shop');
  pl.tx = 7; pl.ty = 8; pl.dir = 'up'; pl.moving = false; pl.prog = 0; resetTrail();
  setSong('shop');
  await fadeTo(0, 14);
  if (!G.flags.shopIntro) {
    G.flags.shopIntro = true;
    await talk([['DA PLUG', 'Shh. Get in, get in. Welcome to DA SHOP.'], ['DA PLUG', 'Task Force thinks this is a vacuum repair place. Every state, same door, same Plug. Do not ask how.'], ['DA PLUG', 'EDIBLES, WRAPS, PIPES, E-JUICE and the SPECIAL stuff. Check the shelves or talk to me at the counter.'], ['LEFTY', 'Yo! I run the rolling table. I can teach you to ROLL IT UP and PACK IT.'], ['LEFTY', 'Craft a BLUNT, a CROSS JOINT or a PACKED BONG and you unlock an ULTIMATE. Fill the HOTBOX in a fight and let it rip.']]);
  } else await say(pick(['Welcome back to DA SHOP.', 'Puf! My favorite customer.', 'Door was not locked. It never is for you.']), 'DA PLUG');
}
async function exitShop() {
  sfx('door');
  await fadeTo(1, 14);
  const o = inShop; inShop = null; map = o.map; setTheme(G.ch);
  pl.tx = o.x; pl.ty = o.y; pl.dir = 'down'; pl.moving = false; pl.prog = 0; resetTrail();
  setSong('world', TRANS[G.ch]);
  G.safe = Math.max(G.safe, 2);
  await fadeTo(0, 14);
}
const SELL = { joint: 6, bowl: 5, blunt: 12, cross: 12, packed: 10 };
async function plugTalk() {
  while (true) {
    await say(pick(['What you need, Puf?', 'Fresh stock came in this morning.', 'Cash only. Obviously.', 'Browse all you want. Just do not touch the lava lamps.']), 'DA PLUG', true);
    const i = await menu(['BUY', 'SELL', 'TALK', 'LEAVE'], { x: 204, y: 8, w: 108 });
    ui.text = null;
    if (i === 0) { const c = await menu(SHOP_CATS, { x: 180, y: 8, w: 132 }); if (c >= 0) await browse(SHOP_CATS[c]); }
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
    const j = await menu(ids.map(id => ITEMS[id].name), { start: idx, costs: ids.map(id => ITEMS[id].key && hasKey(id) ? 'OWNED' : '$' + ITEMS[id].price), info: ids, title: cat });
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
function itemPop(id) { ui.pop = { icon: ITEMS[id].icon, t: 0 }; }
async function leftyTalk() {
  G.flags.lt = (G.flags.lt || 0) + 1;
  await say(['Use the table next to me to ROLL IT UP or PACK IT. Or pick CRAFT on your burner phone, anywhere.', 'ROLL IT UP: mash A to grind, tap A in the zones to spread, then punch in the arrows to roll.', 'PACK IT: catch the green nugs, dodge the seeds, tamp in the sweet spot, then HOLD A and let go in the green.', 'Two PAPERS make a CROSS JOINT. That is the MIGHTY CROSS JOINT ultimate. It hits every enemy and knocks them silly.', 'A PACKED BONG gives you the GODLY BONG RIP. Big damage, and it fully heals the crew.', 'A BLUNT gives you BLUNT FORCE, the hardest single hit in the game. CLOUD CHASER juice powers the HAZE HURRICANE.', 'Ultimates need a FULL HOTBOX. Look under SMOKE in a fight.'][G.flags.lt % 7], 'LEFTY');
  if (G.flags.lt === 1) { await say('Here, the first two are on me.', 'LEFTY'); G.inv.papers = (G.inv.papers || 0) + 2; sfx('ok'); await say('Got 2 PAPERS.'); }
}
// returns true if it handled the interaction
function shopInteract(x, y, n) {
  if (!inShop) {
    if (map[y] && map[y][x] === 'G') { run(enterShop); return true; }
    if (map[y] && map[y][x] === 'g') { run(() => say('DA SHOP. The window says OPEN, but only if you know where to look.')); return true; }
    return false;
  }
  const t = map[y] && map[y][x];
  if ((n && n.kind === 'plug') || t === 'U') run(plugTalk);
  else if (n && n.kind === 'lefty') run(leftyTalk);
  else if (t === 'J') run(craftMenu);
  else if (SHELF_CAT[t]) run(() => browse(SHELF_CAT[t]));
  else if (t === 'Y') run(() => say('A lava lamp. You could watch this thing for an hour.'));
  else if (t === 'Z') run(() => say(y === 0 ? 'Neon tubes buzz along the back wall. DA SHOP. Est. before 12/11.' : 'The way out is the green mat at the bottom.'));
  return true;
}

// ================= crafting & mini-games =================
async function craftMenu() {
  while (true) {
    const i = await menu(['ROLL IT UP', 'PACK IT', 'HOW TO', 'DONE'], { x: 196, y: 8, w: 116 });
    if (i === 0) await rollMenu();
    else if (i === 1) await packMenu();
    else if (i === 2) await talk([['LEFTY', 'ROLL IT UP: mash A to grind, tap A in the zones to spread, then press the arrows to roll.'], ['LEFTY', 'PACK IT: catch nugs, dodge seeds, tamp in the sweet spot, then HOLD A and let go in the green.'], ['LEFTY', 'Score 85 or more and you get a bonus one. Under 25 and it falls apart.']]);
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
  const j = await menu(ROLLS.map(o => o.label + '  (' + o.n + ' ' + ITEMS[o.mat].name + ')'), { costs: ROLLS.map(o => (G.inv[o.mat] || 0) >= o.n ? 'READY' : 'NEED') });
  if (j < 0) return;
  const o = ROLLS[j];
  if ((G.inv[o.mat] || 0) < o.n) { await say(`You need ${o.n} ${ITEMS[o.mat].name}. DA PLUG sells them.`); return; }
  G.inv[o.mat] -= o.n;
  const sc = await runMini(rollGame(o.kind, o.label));
  await craftResult(sc, o.out, o.label);
}
async function packMenu() {
  const opts = [{ label: 'PACK A BOWL', pipe: 'spoon', out: 'bowl', kind: 'bowl' }, { label: 'PACK THE BONG', pipe: 'bong', out: 'packed', kind: 'bong' }];
  const j = await menu(opts.map(o => o.label), { costs: opts.map(o => hasKey(o.pipe) && G.inv.screens > 0 ? 'READY' : 'NEED') });
  if (j < 0) return;
  const o = opts[j];
  if (!hasKey(o.pipe)) { await say(`You need a ${ITEMS[o.pipe].name} first. Check the PIPES shelf in DA SHOP.`); return; }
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
    state = 'mini'; setSong('drive');
    waiter = b => { if (MG && !MG.ending && MG.press) MG.press(MG, b); };
  }).then(sc => { setSong(inShop ? 'shop' : 'world', inShop ? 0 : TRANS[G.ch]); return sc; });
}
function stepMini() {
  const g = MG; g.t++; g.pt++;
  if (g.shake) g.shake--;
  for (let i = g.parts.length - 1; i >= 0; i--) { const p = g.parts[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; if (--p.life <= 0) g.parts.splice(i, 1); }
  if (g.ending) { if (--g.ending <= 0) g.resolve(); return; }
  g.step(g);
}
const ARW = ['up', 'right', 'down', 'left'];
function arrowGlyph(dir, x, y, c, s = 2) {
  const P = (a, b, w, h) => R(x + a * s, y + b * s, w * s, h * s, c);
  for (let i = 0; i < 5; i++) {
    const w = 1 + i * 2;
    if (dir === 'up') P(4 - i, i, w, 1); if (dir === 'down') P(4 - i, 8 - i, w, 1);
    if (dir === 'left') P(i, 4 - i, 1, w); if (dir === 'right') P(8 - i, 4 - i, 1, w);
  }
  if (dir === 'up' || dir === 'down') P(3, dir === 'up' ? 5 : 0, 3, 4); else P(dir === 'left' ? 5 : 0, 3, 4, 3);
}
function miniHud(step, title, line, frac) {
  win(4, 4, 312, 30, ['#5a1a4a', '#2a0a2a']);
  otxt(step, 14, 10, '#ff5fae'); otxt(title, 14 + step.length * 8 + 8, 10, '#ffe14a'); stxt(line, 14, 21, '#ffffff');
  if (frac !== undefined) { R(8, 36, 304, 3, OUT); R(9, 37, Math.round(302 * clamp(frac, 0, 1)), 1, '#36d6c3'); }
}
function tableBg() {
  bands(0, 0, W, H, ['#2a1440', '#4a2a20', '#3a2014'], 10);
  for (let y = 50; y < H; y += 12) R(0, y, W, 1, '#2a140a');
  for (let i = 0; i < 6; i++) alpha(0.06, () => disc(40 + i * 50, 30, 30, '#ff5fae'));
}
// ---- ROLL IT UP: grind -> spread -> roll ----
function rollGame(kind, label) {
  const hard = { papers: 1, cone: 0.8, hemp: 1.3, cross: 1.5 }[kind];
  const seqN = { papers: 4, cone: 3, hemp: 5, cross: 6 }[kind];
  const zw = () => (hasKey('lighter') ? 26 : 18) / hard;
  return {
    kind, label, phase: 'intro', g: 0, rot: 0, scores: [], spots: [], pos: 70, dir: 1,
    seq: Array.from({ length: seqN }, () => pick(ARW)), si: 0, miss: 0,
    next(ph) { this.phase = ph; this.pt = 0; },
    step(m) {
      if (m.phase === 'intro' && m.pt > 80) m.next('grind');
      if (m.phase === 'grind') {
        if (m.t % 3 === 0 && m.g > 0) m.parts.push({ x: 160 + rnd(-12, 12), y: 128, vx: rnd(-0.3, 0.3), vy: rnd(0.2, 0.6), g: 0.05, life: 30, c: pick(['#4a9a3a', '#8ade5a', '#6abf5a']) });
        if (m.pt >= 190) { m.scores.push(Math.min(100, m.g)); m.next(kind === 'cone' ? 'roll' : 'spread'); }
      }
      if (m.phase === 'spread') {
        m.pos += m.dir * 3 * hard;
        if (m.pos > 250) { m.pos = 250; m.dir = -1; } if (m.pos < 70) { m.pos = 70; m.dir = 1; }
        if (m.pt > 420) while (m.spots.length < 3) m.spots.push({ x: m.pos, acc: 0 });
        if (m.spots.length >= 3 && !m.wait) { m.wait = 30; m.scores.push(m.spots.reduce((a, s) => a + s.acc, 0) / 3); }
        if (m.wait && --m.wait === 0) m.next('roll');
      }
      if (m.phase === 'roll') {
        if (m.si >= m.seq.length && !m.wait) { m.wait = 50; m.scores.push(Math.max(0, 100 - 18 * m.miss - Math.max(0, Math.floor((m.pt - 60) / 10)))); }
        if (m.pt > 300 && m.si < m.seq.length && !m.wait) { const left = m.seq.length - m.si; m.si = m.seq.length; m.wait = 50; m.scores.push(Math.max(0, 100 - 18 * m.miss - 25 * left)); }
        if (m.wait && --m.wait === 0) m.finish(m.scores.reduce((a, b) => a + b, 0) / m.scores.length);
      }
    },
    press(m, b) {
      if (m.phase === 'grind' && b === 'a') { m.g += hasKey('grinder') ? 9 : 6.5; m.rot += 0.5; sfx('blip'); for (let k = 0; k < 3; k++) m.parts.push({ x: 160 + rnd(-34, 34), y: 90 + rnd(-30, 30), vx: rnd(-1.2, 1.2), vy: rnd(-1.2, 0.4), g: 0.08, life: 25, c: pick(['#4a9a3a', '#8ade5a']) }); }
      if (m.phase === 'spread' && b === 'a' && m.spots.length < 3) {
        const zc = [100, 160, 220][m.spots.length], w = zw(), d = Math.abs(m.pos - zc);
        const acc = d <= w / 2 ? 100 - (d / (w / 2)) * 25 : Math.max(0, 70 - (d - w / 2) * 3);
        m.spots.push({ x: m.pos, acc }); sfx(acc > 70 ? 'ok' : 'blip'); if (acc < 40) m.shake = 8;
      }
      if (m.phase === 'roll' && m.si < m.seq.length && ARW.includes(b)) {
        if (b === m.seq[m.si]) { m.si++; sfx('ok'); for (let k = 0; k < 5; k++) m.parts.push({ x: 70 + m.si * (180 / m.seq.length), y: 96, vx: rnd(-0.6, 0.6), vy: rnd(-1.4, -0.4), life: 22, c: '#ffffff' }); }
        else { m.miss++; m.shake = 10; sfx('hurt'); }
      }
    },
    draw(m) {
      tableBg();
      const sh = m.shake ? (m.shake % 4 < 2 ? 3 : -3) : 0;
      ctx.save(); ctx.translate(sh, 0);
      if (m.phase === 'intro') {
        win(60, 46, 200, 92, ['#5a1a4a', '#2a0a2a']);
        otxt('ROLL IT UP', 160, 56, '#ff5fae', 16, 'center'); otxt(label, 160, 80, '#ffe14a', 8, 'center');
        drawIcon(kind === 'hemp' ? 'wrap' : kind === 'cone' ? 'cone' : 'papers', 144, 94, 2);
      }
      if (m.phase === 'grind') {
        const gold = hasKey('grinder');
        shadow(160, 132, 40);
        disc(160, 88, 40, OUT); disc(160, 88, 38, gold ? '#ffd040' : '#9a9aa8'); disc(160, 88, 31, gold ? '#a87a10' : '#5a5a68'); disc(160, 88, 29, '#2a2a34');
        for (let k = 0; k < 12; k++) { const a = m.rot + k * Math.PI / 6; R(160 + Math.cos(a) * 20 - 2, 88 + Math.sin(a) * 20 - 2, 4, 4, '#e8e8f0'); R(160 + Math.cos(a + 0.26) * 10 - 1, 88 + Math.sin(a + 0.26) * 10 - 1, 3, 3, '#c8c8d0'); }
        for (let k = 0; k < Math.min(20, m.g / 4); k++) R(160 + Math.cos(k * 2.4) * (8 + (k * 7) % 18), 88 + Math.sin(k * 2.4) * (8 + (k * 5) % 18), 2, 2, k % 2 ? '#4a9a3a' : '#8ade5a');
        disc(160, 88, 5, gold ? '#fff0a0' : '#c8c8d0');
        const pile = Math.min(100, m.g) / 100; ellipse(160, 140, Math.round(8 + 34 * pile), Math.max(1, Math.round(1 + 5 * pile)), '#4a9a3a'); ellipse(160, 139, Math.round(5 + 26 * pile), Math.max(1, Math.round(3 * pile)), '#6abf5a');
        miniHud('1', 'GRIND', 'MASH A AS FAST AS YOU CAN!', 1 - m.pt / 190);
        win(70, 152, 180, 22); bar(80, 160, 160, Math.min(100, m.g) / 100, '#5ae07a');
      }
      if (m.phase === 'spread' || (m.phase === 'roll' && kind !== 'cone')) {
        const prog = m.phase === 'roll' ? m.si / m.seq.length : 0, ph = Math.round(36 - 26 * prog), cy = 100;
        const paper = kind === 'hemp' ? '#6a8a3a' : '#f4f0e8';
        if (kind === 'cross') { R(152, cy - 52, 16, 48, OUT); R(153, cy - 51, 14, 46, '#f4f0e8'); }
        shadow(160, cy + ph / 2 + 4, 96);
        R(64, cy - ph / 2 - 1, 192, ph + 2, OUT); R(65, cy - ph / 2, 190, ph, paper); R(65, cy - ph / 2, 190, 2, '#ffffff');
        if (prog > 0) for (let i = 0; i < 4; i++) R(65, cy - ph / 2 + 3 + i * (ph / 4), 190, 1, shade(paper, 0.85));
        if (m.phase === 'spread') {
          [100, 160, 220].forEach((zc, i) => { const w = zw(); if (i >= m.spots.length) { const c = i === m.spots.length && (tick >> 3) % 2 ? '#ffe14a' : '#36d6c3'; R(zc - w / 2, cy + 24, w, 3, c); R(zc - w / 2, cy + 20, 2, 7, c); R(zc + w / 2 - 2, cy + 20, 2, 7, c); } });
          R(m.pos - 3, cy - 40, 6, 14, OUT); R(m.pos - 2, cy - 39, 4, 12, '#3fe08a'); R(m.pos - 7, cy - 44, 14, 5, OUT); R(m.pos - 6, cy - 43, 12, 3, '#4a9a3a');
          miniHud('2', 'SPREAD', 'PRESS A WHEN THE BAG IS OVER A ZONE', 1 - m.pt / 420);
        }
        m.spots.forEach(s => { ellipse(Math.round(s.x), cy, 11, Math.max(1, Math.round(4 - 3 * prog)), '#4a9a3a'); ellipse(Math.round(s.x), cy - 1, 7, Math.max(1, Math.round(2 - prog)), '#8ade5a'); });
      }
      if (m.phase === 'roll') {
        if (kind === 'cone') drawIcon('cone', 120, 44, 5);
        const n = m.seq.length, gap = 30, x0 = 160 - (n * gap) / 2 + 6;
        win(x0 - 12, 128, n * gap + 12, 34);
        m.seq.forEach((d, i) => arrowGlyph(d, x0 + i * gap, 135, i < m.si ? '#5ae07a' : i === m.si ? ((tick >> 3) % 2 ? '#ffe14a' : '#ffffff') : '#8a7aaa'));
        miniHud('3', 'ROLL', 'PRESS THE ARROWS IN ORDER', 1 - m.pt / 300);
        if (m.miss) otxt('MISS x' + m.miss, 160, 168, '#ff6a6a', 8, 'center');
      }
      ctx.restore();
      m.parts.forEach(p => R(p.x, p.y, 2, 2, p.c));
    }
  };
}
// ---- PACK IT: catch -> tamp -> pull ----
function packGame(kind) {
  const bong = kind === 'bong', need = bong ? 12 : 8;
  const zone = () => hasKey('lighter') ? [62, 90] : [70, 90];
  return {
    kind, phase: 'intro', vx: 160, falling: [], got: 0, bad: 0, scores: [], needle: 0, nd: 1, fill: 0, wasHeld: false, pulled: false,
    next(ph) { this.phase = ph; this.pt = 0; },
    step(m) {
      if (m.phase === 'intro' && m.pt > 80) m.next('catch');
      if (m.phase === 'catch') {
        if (held.left) m.vx -= 3.4; if (held.right) m.vx += 3.4; m.vx = clamp(m.vx, 24, 296);
        if (m.pt % 18 === 0) m.falling.push({ x: rnd(24, 296), y: 44, v: rnd(1.1, 1.8) + (bong ? 0.3 : 0), seed: Math.random() < 0.28, r: rnd(0, 6) });
        for (let i = m.falling.length - 1; i >= 0; i--) {
          const f = m.falling[i]; f.y += f.v; f.r += 0.1;
          if (f.y >= 140 && f.y < 152 && Math.abs(f.x - m.vx) < 20) {
            m.falling.splice(i, 1);
            if (f.seed) { m.bad++; m.shake = 8; sfx('hurt'); } else { m.got++; sfx('blip'); for (let k = 0; k < 4; k++) m.parts.push({ x: m.vx, y: 140, vx: rnd(-1.2, 1.2), vy: rnd(-1.8, -0.6), g: 0.1, life: 18, c: '#8ade5a' }); }
            continue;
          }
          if (f.y > H) m.falling.splice(i, 1);
        }
        if (m.got >= need || m.pt > 660) { m.scores.push(Math.max(0, Math.min(100, (m.got / need) * 100) - m.bad * 12)); m.falling = []; m.next('tamp'); }
      }
      if (m.phase === 'tamp') {
        m.needle += m.nd * (bong ? 2.6 : 2.1); if (m.needle > 100) { m.needle = 100; m.nd = -1; } if (m.needle < 0) { m.needle = 0; m.nd = 1; }
        if (m.pt > 360 && !m.tamped) { m.tamped = true; m.scores.push(0); m.wait = 30; }
        if (m.wait && --m.wait === 0) m.next('pull');
      }
      if (m.phase === 'pull') {
        const h = !!held.a;
        if (h && !m.pulled) { m.fill += bong ? 1.1 : 0.9; if (m.t % 4 === 0) m.parts.push({ x: 130 + rnd(-10, 10), y: 150, vx: 0, vy: -rnd(0.8, 1.6), life: 26, c: '#ffffff' }); if (m.t % 10 === 0) sfx('bubble'); }
        if (m.fill > 100 && !m.pulled) { m.pulled = true; m.cough = true; m.shake = 24; sfx('hurt'); m.scores.push(15); m.wait = 60; }
        if (m.wasHeld && !h && !m.pulled && m.fill > 3) {
          m.pulled = true; const [lo, hi] = zone(), mid = (lo + hi) / 2;
          const sc = m.fill >= lo && m.fill <= hi ? 100 - Math.abs(m.fill - mid) / ((hi - lo) / 2) * 20 : Math.max(0, 60 - Math.abs(m.fill - (m.fill < lo ? lo : hi)) * 2.5);
          m.scores.push(sc); m.wait = 60; sfx('puff');
          for (let k = 0; k < 20; k++) puff(160 + rnd(-60, 60), 90 + rnd(-30, 30), rnd(-1, 1), rnd(-1, 0), rnd(6, 12), '#e8e0f0', 60);
        }
        m.wasHeld = h;
        if (m.pt > 400 && !m.pulled) { m.pulled = true; m.scores.push(0); m.wait = 20; }
        if (m.wait && --m.wait === 0) m.finish(m.scores.reduce((a, b) => a + b, 0) / m.scores.length);
      }
    },
    press(m, b) {
      if (m.phase === 'tamp' && b === 'a' && !m.tamped) {
        m.tamped = true; const zw = hasKey('lighter') ? 22 : 14, z0 = 64;
        const d = Math.abs(m.needle - (z0 + zw / 2));
        m.scores.push(d <= zw / 2 ? 100 - d / (zw / 2) * 20 : Math.max(0, 70 - (d - zw / 2) * 3)); m.wait = 40; sfx('thud');
      }
    },
    draw(m) {
      tableBg();
      const sh = m.shake ? (m.shake % 4 < 2 ? 3 : -3) : 0;
      ctx.save(); ctx.translate(sh, 0);
      if (m.phase === 'intro') { win(60, 46, 200, 92, ['#5a1a4a', '#2a0a2a']); otxt('PACK IT', 160, 56, '#ff5fae', 16, 'center'); otxt(bong ? 'THE GLASS BONG' : 'A SPOON PIPE', 160, 80, '#ffe14a', 8, 'center'); drawIcon(bong ? 'bong' : 'spoon', 144, 94, 2); }
      if (m.phase === 'catch') {
        m.falling.forEach(f => {
          if (f.seed) { R(f.x - 3, f.y - 4, 6, 8, OUT); R(f.x - 2, f.y - 3, 4, 6, '#8a6a3a'); R(f.x - 1, f.y - 2, 1, 3, '#c8a060'); }
          else { disc(f.x, f.y, 5, OUT); disc(f.x, f.y, 4, '#4a9a3a'); R(f.x - 2, f.y - 2, 2, 2, '#8ade5a'); R(f.x + 1, f.y, 1, 1, '#ff8a3a'); }
        });
        shadow(m.vx, 166, 18);
        drawIcon(bong ? 'bong' : 'spoon', m.vx - 24, 120, 3);
        miniHud('1', 'CATCH NUGS', 'DODGE SEEDS  ' + m.got + '/' + need, 1 - m.pt / 660);
      }
      if (m.phase === 'tamp' || m.phase === 'pull') drawIcon(m.phase === 'pull' ? (bong ? 'bongp' : 'bowl') : (bong ? 'bong' : 'spoon'), 82, 46, 7);
      if (m.phase === 'tamp') {
        win(258, 44, 34, 128); R(268, 52, 14, 112, OUT); R(269, 53, 12, 110, '#2a1a3a');
        const zw = hasKey('lighter') ? 22 : 14; R(269, 53 + 64 * 1.1, 12, zw * 1.1, '#5ae07a');
        const ny = 53 + m.needle * 1.1; R(262, ny - 1, 26, 4, OUT); R(263, ny, 24, 2, '#ffe14a');
        const ty = m.tamped ? 70 : 46 + Math.sin(tick / 6) * 4, tx2 = bong ? 172 : 98;
        R(tx2, ty, 18, 22, OUT); R(tx2 + 1, ty + 1, 16, 20, '#e0a878'); R(tx2 + 3, ty + 1, 12, 5, '#f4d0b0');
        miniHud('2', 'TAMP', 'PRESS A WHEN THE NEEDLE IS IN THE GREEN', 1 - m.pt / 360);
      }
      if (m.phase === 'pull') {
        const [lo, hi] = zone(), bh = 110, by = 53;
        win(258, 44, 34, 128); R(268, by - 1, 14, bh + 2, OUT); R(269, by, 12, bh, '#2a1a3a');
        R(269, by + bh - hi * 1.1, 12, (hi - lo) * 1.1, '#5ae07a');
        const fh = Math.min(100, m.fill) * 1.1; R(270, by + bh - fh, 10, fh, m.fill > hi ? '#ff6a6a' : '#e8e0f0');
        R(264, by + bh - hi * 1.1 - 1, 22, 2, '#5ae07a'); R(264, by + bh - lo * 1.1 - 1, 22, 2, '#5ae07a');
        if (m.cough && (tick >> 3) % 2) otxt('COUGH!', 160, 150, '#ff6a6a', 16, 'center');
        miniHud('3', 'PULL', 'HOLD A, LET GO IN THE GREEN', 1 - m.pt / 400);
      }
      ctx.restore();
      m.parts.forEach(p => R(p.x, p.y, 2, 2, p.c));
      puffs.forEach(drawPuff);
    }
  };
}
function drawMini() {
  if (!MG) return;
  MG.draw(MG);
  if (MG.ending) {
    const s = MG.result, g = s >= 85 ? 'PERFECT!' : s >= 55 ? 'CLEAN' : s >= 25 ? 'SLOPPY' : 'BUSTED';
    win(90, 64, 140, 52, ['#5a1a4a', '#2a0a2a']); otxt(g, 160, 74, s >= 85 ? '#ffe14a' : '#ffffff', 16, 'center'); otxt(s + ' POINTS', 160, 98, '#36d6c3', 8, 'center');
    if (s >= 85) for (let i = 0; i < 6; i++) sparkle(100 + i * 24, 60 + ((tick >> 2) + i) % 6, '#ffe14a');
  }
}

// ================= ULTIMATES =================
const CINE = { cross: [170, 112], bong: [190, 140], blunt: [130, 80], hurricane: [170, 70], dragon: [120, 60] };
async function cinematic(kind) {
  B.cine = { kind, t: 0 }; sfx('ult');
  const [len, hitAt] = CINE[kind];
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
  await lungeActor(m);
  await cinematic(s.anim);
  const fs = livingFoes(); let out = [];
  if (s.id === 'blunt') {
    let f = B.foes[act.target]; if (!f || f.hp <= 0) f = fs[0];
    out.push(dmgFoe(m, f, s.power, null));
  } else if (s.hits) {
    for (let k = 0; k < s.hits; k++) { const l = livingFoes(); if (!l.length) break; out.push(dmgFoe(m, pick(l), s.power, null)); await wait(5); }
    B.screen = Math.max(B.screen, 3); out.push('The crew hides in the leftover haze for 3 turns.');
  } else {
    out = fs.map(f => { let t = dmgFoe(m, f, s.power, s.strain); if (s.stun && f.hp > 0 && (!f.boss || Math.random() < 0.5)) { f.stun = 1; t += ` ${f.name} is seeing stars!`; } return t; });
  }
  if (s.heal) {
    B.party.forEach((a, i) => { const st = stats(a.id), c = G.members[a.id]; a.ko = false; c.chill = st.maxChill; a.par = 0; a.dry = 0; const P = partyPos(i); spark(P.x + 16, P.y + 20, '#ffe14a'); });
    sfx('heal'); out.push('A heavenly glow washes over the crew. Everyone is back to full CHILL!');
  }
  await say(`${m.msg} ${s.text} ` + out.filter(Boolean).join(' '));
}
function cineTitle(t, name) {
  const k = clamp(t / 14, 0, 1), x = lerp(-200, 0, ease(k));
  ctx.save(); ctx.translate(x, 0);
 R(0, 101, W, 26, OUT); bands(0, 102, W, 24, ['#8a2b6d', '#2a0a2a'], 4); R(0, 102, W, 1, '#ff5fae'); R(0, 125, W, 1, '#ff5fae');
  otxt(name, 160, 106, (tick >> 2) % 2 ? '#ffe14a' : '#ffffff', 16, 'center');
  ctx.restore();
}
function drawCine() {
  const c = B.cine, t = c.t;
  const fx = B.foes.map((f, i) => f.hp > 0 ? foeLayout(i) : null).filter(Boolean);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 128); ctx.clip();
  if (c.kind === 'cross') {
    bands(0, 0, W, 128, ['#05030a', '#2a0a3a', '#05030a'], 8);
    for (let k = 0; k < 50; k++) R(hash(k, 3) % W, hash(k, 9) % 128, 1, 1, (k + (tick >> 3)) % 3 ? '#6a5a9a' : '#ffffff');
    const cx = 160, cy = t < 60 ? -50 + t * 1.75 : 55, spin = t < 60 ? (60 - t) * 0.07 : 0;
    const arm = (a, len) => { const x1 = cx + Math.cos(a + spin) * len, y1 = cy + Math.sin(a + spin) * len; stickPx(cx, cy, x1, y1, 12, OUT); stickPx(cx, cy, x1, y1, 9, '#f4f0e8'); stickPx(cx, cy - 2, x1, y1 - 2, 3, '#ffffff'); return [x1, y1]; };
    const tips = [arm(Math.PI, 80), arm(0, 80), arm(-Math.PI / 2, 46)]; arm(Math.PI / 2, 42);
    disc(cx, cy, 9, OUT); disc(cx, cy, 7, '#4a9a3a'); disc(cx - 2, cy - 2, 3, '#8ade5a');
    if (t > 62) tips.forEach(([x, y], i) => { if (t > 62 + i * 10) { alpha(0.5, () => disc(x, y, 10, '#ff8a3a')); disc(x, y, 6 + ((tick >> 2) % 2), (tick >> 2) % 2 ? '#ff6a2a' : '#ffe14a'); if (tick % 2) puff(x, y, rnd(-0.3, 0.3), rnd(-0.9, -0.3), rnd(3, 6), '#e8e0f0', 34); } });
    if (t > 100) { const r = (t - 100) * 4.5; alpha(0.6, () => rays(cx, cy, 12, Math.min(260, r * 1.5), t * 0.04, '#ffe14a', 4)); ringPx(cx, cy, r, '#ffffff'); ringPx(cx, cy, r * 0.7, '#ff5fae'); }
    if (t > 108 && t < 116) R(0, 0, W, 128, '#ffffff');
    cineTitle(t, 'MIGHTY CROSS JOINT');
  }
  if (c.kind === 'bong') {
    bands(0, 0, W, 128, ['#0a0620', '#1a1050', '#0a0620'], 8);
    const X = 128, Y = t < 40 ? 128 - t * 3 : 8;
    if (t > 120) { alpha(0.7, () => rays(160, 30, 16, 300, t * 0.025, '#ffe8a0', 5)); alpha(0.5, () => rays(160, 30, 16, 300, t * 0.025 + 0.2, '#ffffff', 2)); }
    R(X + 22, Y - 6, 24, 6, OUT); R(X + 24, Y, 20, 58, OUT); R(X + 26, Y, 16, 58, '#b0e8ff'); R(X + 28, Y + 2, 3, 54, '#ffffff');
    R(X + 4, Y + 52, 60, 40, OUT); R(X + 6, Y + 54, 56, 36, '#b0e8ff'); R(X + 8, Y + 56, 4, 30, '#ffffff');
    const water = Y + 72; R(X + 6, water, 56, Y + 90 - water, '#3a9ad8');
    stickPx(X + 56, Y + 64, X + 78, Y + 44, 5, OUT); R(X + 72, Y + 36, 16, 9, OUT); R(X + 73, Y + 37, 14, 5, '#4a9a3a');
    if (t > 40 && t < 135) {
      if (tick % 3 === 0) sfx('bubble');
      for (let k = 0; k < 9; k++) { const by = water + 14 - ((t * 2.2 + k * 11) % 18); disc(X + 12 + k * 5, by, 2, '#ffffff'); }
      const fill = Math.min(52, (t - 40) * 0.7); alpha(0.85, () => R(X + 26, Y + 52 - fill, 16, fill, '#f0f0ff'));
      if ((tick >> 2) % 2) { alpha(0.6, () => disc(X + 80, Y + 36, 7, '#ff8a3a')); disc(X + 80, Y + 37, 3, '#ffe14a'); }
    }
    if (t > 120) { const hy = 8 + Math.sin(t / 8) * 2; ellipse(160, hy, 30, 5, '#ffe14a'); ellipse(160, hy, 24, 3, '#0a0620'); }
    if (t > 136 && tick % 2 === 0) for (let k = 0; k < 3; k++) puff(rnd(0, W), rnd(20, 128), rnd(-1.2, 1.2), rnd(-0.6, 0), rnd(10, 18), '#f0f0ff', 50);
    if (t > 138 && t < 146) R(0, 0, W, 128, '#fff8e0');
    cineTitle(t, 'GODLY BONG RIP');
  }
  if (c.kind === 'blunt') {
    if (t < 78) bands(0, 0, W, 128, ['#1a0606', '#4a1010', '#1a0606'], 6);
    const L0 = fx[0] || { cx: 84, mid: 90, base: 124 };
    const px = 276, py = 140, len = 200;
    const ang = t < 40 ? -1.3 + Math.sin(t / 4) * 0.03 : t < 80 ? lerp(-1.3, -Math.PI + 0.36, ease((t - 40) / 40)) : -Math.PI + 0.36;
    const x1 = px + Math.cos(ang) * len, y1 = py + Math.sin(ang) * len;
    if (t >= 56 && t < 86) for (let k = 1; k < 5; k++) { const b = ang + k * 0.09; alpha(0.5 - k * 0.1, () => stickPx(px, py, px + Math.cos(b) * len, py + Math.sin(b) * len, 6, '#ffb070')); }
    stickPx(px, py, x1, y1, 18, OUT); stickPx(px, py, x1, y1, 14, '#7a4a24'); stickPx(px, py - 3, x1, y1 - 3, 4, '#a8703a');
    for (let k = 2; k < 12; k++) { const q = k / 12; R(px + (x1 - px) * q - 1, py + (y1 - py) * q - 1, 3, 3, '#4a2a14'); }
    disc(x1, y1, 9, OUT); disc(x1, y1, 7, (tick >> 2) % 2 ? '#ff6a2a' : '#ffe14a');
    if (tick % 2) puff(x1, y1, rnd(-0.6, 0.6), rnd(-1.2, -0.3), rnd(3, 6), '#e8e0f0', 26);
    if (t > 80) { const r = Math.min(60, (t - 80) * 3); rays(L0.cx, L0.mid, 14, r + 12, 0.2, '#ffe14a', 3); disc(L0.cx, L0.mid, Math.max(1, 24 - (t - 80) / 2), '#ffffff'); otxt('BONK!', L0.cx, L0.mid - 40 - Math.min(10, t - 80), '#ffe14a', 16, 'center'); }
    if (t > 80 && t < 86) R(0, 0, W, 128, '#ffffff');
    cineTitle(t, 'BLUNT FORCE');
  }
  if (c.kind === 'hurricane') {
    alpha(0.55, () => R(0, 0, W, 128, '#1a0a3a'));
    const cx = 300 - Math.min(220, t * 2), base = 98;
    for (let k = 0; k < 14; k++) {
      const y = base - k * 7, w = 8 + k * 4, a = tick * 0.3 + k * 0.7, ox = Math.cos(a) * w * 0.35;
      ellipse(Math.round(cx + ox), y, Math.round(w), 3, k % 3 === 0 ? '#c86aff' : k % 3 === 1 ? '#e8e0f0' : '#b0a0e0');
      if (tick % 4 === 0) puff(cx + ox + rnd(-w, w), y, rnd(-1.8, 1.8), rnd(-0.6, 0.2), rnd(3, 6), '#e8e0f0', 22);
    }
    if (t > 70) fx.forEach(L => { if ((tick >> 2) % 2) alpha(0.6, () => R(L.x, L.y, L.w, L.h, '#ffffff')); });
    cineTitle(t, 'HAZE HURRICANE');
  }
  if (c.kind === 'dragon') {
    bands(0, 0, W, 128, ['#2a0606', '#8a2a0a', '#2a0606'], 8);
    const hx = 330 - t * 3.2, hy = 64 + Math.sin(t / 6) * 8;
    for (let k = 16; k >= 0; k--) { const x = hx + k * 13, y = 64 + Math.sin((t + k * 4) / 6) * 12; disc(x, y, Math.max(3, 14 - k * 0.6), OUT); disc(x, y, Math.max(2, 13 - k * 0.6), k % 2 ? '#e8e0f0' : '#c8c0e0'); }
    R(hx - 28, hy - 14, 30, 22, OUT); R(hx - 27, hy - 13, 28, 20, '#f0f0ff'); R(hx - 40, hy - 8, 14, 8, '#f0f0ff'); R(hx - 40, hy + 2, 14, 6, '#f0f0ff');
    R(hx - 14, hy - 10, 5, 5, '#ff3a2a'); R(hx - 4, hy - 24, 4, 12, '#c8c0e0'); R(hx + 4, hy - 26, 4, 14, '#c8c0e0');
    if (t > 40) for (let k = 0; k < 3; k++) puff(hx - 40, hy + 2, rnd(-4, -2), rnd(-0.8, 0.8), rnd(5, 10), pick(['#ff7a3a', '#ffe14a', '#ff3a1a']), 30);
    cineTitle(t, 'DRAGON EXHALE');
  }
  puffs.forEach(drawPuff);
  ctx.restore();
}

// ================= overlays: shop info, item reveal, item pop =================
function drawShopInfo(m) {
  const id = m.info[m.idx], it = ITEMS[id];
  win(8, 8, 304, 112, ['#3a1a5a', '#1a0a30']);
  otxt(m.title || '', 20, 16, '#ff5fae'); otxt('$' + G.cash, 300, 16, '#ffe14a', 8, 'right');
  R(16, 28, 288, 1, '#6a5a9a');
  const bob = Math.round(Math.sin(tick / 10) * 2);
  R(18, 36, 68, 68, OUT); bands(19, 37, 66, 66, ['#2a1a4a', '#120a26'], 4);
  alpha(0.25 + 0.1 * Math.sin(tick / 12), () => disc(52, 70, 28, '#c86aff'));
  drawIcon(it.icon, 28, 46 + bob, 3);
  const have = it.key ? (hasKey(id) ? 'OWNED' : '') : (G.inv[id] ? 'HAVE x' + G.inv[id] : '');
  if (have) stxt(have, 52, 108, '#36d6c3', 8, 'center');
  otxt(it.name, 98, 38, '#ffffff');
  wrap(it.desc || '', 25).slice(0, 5).forEach((l, i) => stxt(l, 98, 54 + i * 12, '#e8e0f0'));
}
function drawShopOverlays() {
  if (inShop && state === 'world') {
    const x = 160, y = (H - map.length * 16) / 2 + 1, fl = (tick >> 2) % 53 === 0;
    alpha(0.4, () => R(x - 36, y - 1, 72, 11, SHOPC.teal));
    otxt('DA SHOP', x, y, fl ? '#2a5a5a' : '#b0fff4', 8, 'center', '#0a3a3a');
  }
  const r = ui.reveal;
  if (r) {
    const k = Math.min(1, r.t / 14);
    alpha(0.9, () => R(0, 0, W, 124, '#0b0616'));
    alpha(0.5, () => rays(160, 64, 16, 220, r.t * 0.02, '#8b2fc9', 6));
    alpha(0.35, () => rays(160, 64, 16, 220, r.t * 0.02 + 0.2, '#ff5fae', 2));
    disc(160, 64, Math.round(40 * k), '#ffe14a'); disc(160, 64, Math.round(36 * k), '#1a0a30');
    const sc = 1 + 3 * k, bob = Math.round(Math.sin(r.t / 7) * 3);
    drawIcon(r.icon, 160 - 8 * sc, 64 - 8 * sc + bob, sc);
    for (let i = 0; i < 8; i++) { const a = r.t * 0.05 + i * Math.PI / 4, sx = 160 + Math.cos(a) * 58, sy = 64 + Math.sin(a) * 44; if ((r.t >> 2) % 3 !== i % 3) sparkle(sx, sy, '#ffffff', 3); }
    if (r.t > 10) otxt('NEW ITEM!', 160, 8, (r.t >> 3) % 2 ? '#ffe14a' : '#ff5fae', 16, 'center');
  }
  const p = ui.pop;
  if (p) {
    const y = 80 - Math.min(40, p.t);
    if (p.t < 60 || (p.t >> 1) % 2) { win(140, y - 4, 40, 40); drawIcon(p.icon, 148, y + 4, 1.5); }
  }
}
function shopUpdate() {
  if (state === 'mini' && MG) stepMini();
  if (ui.reveal) ui.reveal.t++;
  if (ui.pop && ++ui.pop.t > 70) ui.pop = null;
  if (B && B.cine) B.cine.t++;
}

// ================= sounds & music =================
SONGS.shop = { bpm: 78, lead: [72, 0, 0, 75, 0, 79, 0, 0, 77, 0, 75, 0, 72, 0, 0, 0, 70, 0, 0, 74, 0, 77, 0, 0, 75, 0, 74, 0, 70, 0, 0, 0], bass: [48, 0, 0, 48, 55, 0, 0, 0, 44, 0, 0, 44, 51, 0, 0, 0, 46, 0, 0, 46, 53, 0, 0, 0, 43, 0, 0, 43, 50, 0, 0, 0], pad: [60, 56, 58, 55], drum: [1, 0, 0, 0, 2, 0, 1, 0] };
const _sfx = sfx;
// eslint-disable-next-line no-global-assign
sfx = function (n) {
  if (!AC) return; const t = AC.currentTime;
  if (n === 'buy') { tone(1320, t, 0.06, 'square', 0.05); tone(1760, t + 0.07, 0.16, 'square', 0.05); noise(t + 0.02, 0.08, 0.05, 3000); return; }
  if (n === 'door') { tone(220, t, 0.08, 'triangle', 0.12); tone(330, t + 0.09, 0.14, 'triangle', 0.12); tone(1600, t + 0.02, 0.3, 'sine', 0.02); return; }
  if (n === 'boom') { noise(t, 0.7, 0.32); tone(120, t, 0.6, 'square', 0.08, 35); return; }
  if (n === 'ult') { [60, 67, 72, 79, 84, 91].forEach((m, i) => tone(mtof(m), t + i * 0.07, 0.18, 'square', 0.05)); noise(t + 0.4, 0.4, 0.08, 2000); return; }
  if (n === 'bubble') { tone(rnd(300, 600), t, 0.06, 'sine', 0.08, rnd(700, 1100)); return; }
  return _sfx(n);
};

if (!TEST && location.hash === '#dev') window.__dev = { get G() { return G; }, set G(v) { G = v; }, pl, get state() { return state; }, get map() { return map; }, get inShop() { return inShop; }, get B() { return B; }, get busy() { return busy; }, get waiter() { return !!waiter; }, get MG() { return MG; }, run, enterShop, battle, enterChapter, loadChapter, freshGame, CHAPTERS, buildMap, BLOCK, shopSpot, ITEMS, SKILLS, ui, walkable, npcs, save, resetTrail };
