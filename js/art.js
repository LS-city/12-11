/* 12/11 — 16-bit edition. Art: characters, portraits, tiles, foes, backdrops. */
'use strict';

// ================= character looks =================
// hat: beanie cap afro bucket hair police campaign captain ranger bun slick none
const L_ = (o) => Object.assign({ skin: '#e0a878', hair: '#3a2414', hat: 'hair', hatC: null, top: '#5a5a7a', acc: null, pants: '#3a3a5a', shoes: '#2a1a14', face: 'eyes', beard: false, stache: false }, o);
const LOOKS = {
  puf: L_({ skin: '#c98a5e', hair: '#3a2414', hat: 'beanie', hatC: '#d8323c', top: '#3d8a46', acc: '#2b6a36', pants: '#2c3e66', shoes: '#f0eee8', face: 'shades', beard: true }),
  mango: L_({ skin: '#7a4a2e', hair: '#1c1212', hat: 'afro', top: '#f08a2a', acc: '#ffe14a', pants: '#e8d8b0', shoes: '#6a4a2a', pattern: 'floral' }),
  kenny: L_({ skin: '#f0c09a', hair: '#e8c060', hat: 'bucket', hatC: '#6abf9a', top: '#ececec', acc: '#d0d0d0', pants: '#5a7ad0', shoes: '#303030' }),
  dot: L_({ skin: '#e8b890', hair: '#a8a8b0', hat: 'cap', hatC: '#2a5aa8', top: '#c8323a', acc: '#5a1414', pants: '#3a4a7a', shoes: '#5a3a20', pattern: 'plaid' }),
  lurleen: L_({ skin: '#f0c8a0', hair: '#d0603a', hat: 'afro', top: '#f0a0c8', acc: '#d07aa8', pants: '#4a5a9a', shoes: '#f0f0f0' }),
  jean: L_({ skin: '#6a3e24', hair: '#1a1010', hat: 'bucket', hatC: '#e8d070', top: '#f2f2ee', acc: '#b03030', pants: '#4a3a2a', shoes: '#2a1a14', pattern: 'apron' }),
  earl: L_({ skin: '#e0a880', hair: '#d8d8d8', hat: 'cap', hatC: '#3a6a3a', top: '#7a5a3a', acc: '#a08a60', pants: '#4a4a3a', shoes: '#3a2a1a', stache: true }),
  wren: L_({ skin: '#f2d0b0', hair: '#2a2a4a', hat: 'beanie', hatC: '#30307a', top: '#1e1e2e', acc: '#40ffa0', pants: '#3a3a4a', shoes: '#e8e8e8', face: 'glasses' }),
  moss: L_({ skin: '#d8a070', hair: '#6a5a2a', hat: 'bucket', hatC: '#5a7a3a', top: '#8a6a3a', acc: '#6a4a2a', pants: '#4a5a3a', shoes: '#3a2a1a', beard: true }),
  strike: L_({ skin: '#b07848', hair: '#141414', hat: 'slick', top: '#2a2a8a', acc: '#ff5fae', pants: '#1a1a1a', shoes: '#e8e8e8', pattern: 'stripe' }),
  dee: L_({ skin: '#8a5a3a', hair: '#3a1a1a', hat: 'afro', top: '#80d0d0', acc: '#ffffff', pants: '#80d0d0', shoes: '#f0f0f0' }),
  pops: L_({ skin: '#e0b090', hair: '#ececec', hat: 'bucket', hatC: '#8a7a5a', top: '#4a6aa8', acc: '#c8a060', pants: '#4a6aa8', shoes: '#4a2a14', beard: true, pattern: 'overalls' }),
  june: L_({ skin: '#f0c8a0', hair: '#e8b040', hat: 'bun', top: '#d05050', acc: '#f0d0d0', pants: '#5a6a9a', shoes: '#6a4a2a', pattern: 'plaid' }),
  rosa: L_({ skin: '#c08058', hair: '#2a1a10', hat: 'ranger', hatC: '#7a6a42', top: '#5a7a4a', acc: '#e8c84a', pants: '#5a4a3a', shoes: '#2a1a14' }),
  trooper: L_({ skin: '#e8b890', hair: '#4a3020', hat: 'police', hatC: '#1e2a50', top: '#2e3e70', acc: '#e8c84a', pants: '#1e2a50', shoes: '#101010' }),
  crane: L_({ skin: '#f0c098', hair: '#5a3a1a', hat: 'campaign', hatC: '#8a6a34', top: '#b8a070', acc: '#e8c84a', pants: '#5a4a2a', shoes: '#101010', face: 'shades', stache: true }),
  hollis: L_({ skin: '#e8a880', hair: '#6a4a2a', hat: 'campaign', hatC: '#3a5a2a', top: '#7a8a5a', acc: '#e8c84a', pants: '#3a4a2a', shoes: '#101010', face: 'shades', stache: true }),
  marlowe: L_({ skin: '#d89870', hair: '#9a9aa0', hat: 'captain', hatC: '#f0f0f0', top: '#1a2a4a', acc: '#e8c84a', pants: '#1a2a4a', shoes: '#101010', beard: true }),
  agent: L_({ skin: '#e0b088', hair: '#1a1a1a', hat: 'slick', top: '#1a1a22', acc: '#f0f0f0', pants: '#1a1a22', shoes: '#0a0a0a', face: 'shades', pattern: 'suit' }),
  voss: L_({ skin: '#f0c8a8', hair: '#c8a860', hat: 'slick', top: '#8a7a5a', acc: '#5a4a2a', pants: '#3a3a3a', shoes: '#1a1a1a', face: 'shades', pattern: 'coat' }),
  kask: L_({ skin: '#e8c0a0', hair: '#b8b8c0', hat: 'bun', top: '#26262e', acc: '#e8c84a', pants: '#26262e', shoes: '#0a0a0a', pattern: 'uniform' }),
  plug: L_({ skin: '#8a5a3a', hair: '#141414', hat: 'beanie', hatC: '#3fe08a', top: '#6a2aa8', acc: '#3fe08a', pants: '#1a1a22', shoes: '#f0f0f0', face: 'shades', beard: true }),
  lefty: L_({ skin: '#e0a878', hair: '#c84a2a', hat: 'afro', top: '#f0d040', acc: '#2a8a5a', pants: '#3a3a5a', shoes: '#ff5fae', pattern: 'stripe' }),
  anchor: L_({ skin: '#e8b890', hair: '#3a2a1a', hat: 'slick', top: '#2a3a6a', acc: '#f0f0f0', pants: '#2a2a3a', pattern: 'suit' })
};
const OUT = '#1a0f24';

// ================= character sprites (16x24 + 1px outline) =================
const SW = 18, SH = 26;
const sprCache = new Map();
function paintChar(look, dir, frame) {
  const L = LOOKS[look] || LOOKS.puf;
  const g = new Array(SW * SH).fill(null);
  const p = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i + 1, Y = y + j + 1; if (X >= 0 && X < SW && Y >= 0 && Y < SH) g[Y * SW + X] = c; } };
  const skin = L.skin, skD = shade(L.skin, 0.8), hair = L.hair, hatC = L.hatC || L.hair, hatD = shade(hatC, 0.75), top = L.top, topD = shade(top, 0.75), acc = L.acc || shade(top, 1.2);
  const pants = L.pants, panD = shade(pants, 0.75), shoe = L.shoes;
  const bob = frame ? 1 : 0, by = bob; // body moves down 1px on step frames
  const side = dir === 'side', up = dir === 'up';
  // ---- legs ----
  if (!side) {
    const lO = frame === 1 ? -1 : 0, rO = frame === 2 ? -1 : 0;
    p(5, 19 + lO, 3, 4, pants); p(8, 19 + rO, 3, 4, panD);
    p(4, 23 + lO, 4, 1, shoe); p(8, 23 + rO, 4, 1, shoe);
    if (lO) p(4, 22, 4, 1, shoe); if (rO) p(8, 22, 4, 1, shoe);
  } else {
    if (frame === 0) { p(6, 19, 4, 4, pants); p(6, 23, 5, 1, shoe); }
    else { const f = frame === 1 ? 1 : -1; p(6 + 2 * f, 19, 3, 4, pants); p(6 - 2 * f, 19, 3, 4, panD); p(6 + 2 * f, 23, 4, 1, shoe); p(5 - 2 * f, 23, 4, 1, shade(shoe, 0.8)); }
  }
  // ---- torso ----
  const tx = side ? 5 : 4, tw = side ? 6 : 8;
  p(tx, 12 + by, tw, 7, top);
  p(tx, 18 + by, tw, 1, topD);
  if (!side && !up) {
    if (L.pattern === 'floral') { p(5, 13 + by, 1, 1, acc); p(9, 14 + by, 1, 1, acc); p(6, 16 + by, 1, 1, acc); p(10, 17 + by, 1, 1, acc); p(8, 12 + by, 1, 1, acc); }
    else if (L.pattern === 'plaid') { p(4, 14 + by, 8, 1, acc); p(4, 17 + by, 8, 1, acc); p(6, 12 + by, 1, 7, acc); p(9, 12 + by, 1, 7, acc); }
    else if (L.pattern === 'apron') { p(5, 13 + by, 6, 6, acc === '#b03030' ? '#f8f8f0' : acc); p(5, 13 + by, 6, 1, '#b03030'); }
    else if (L.pattern === 'overalls') { p(5, 15 + by, 6, 4, pants); p(5, 12 + by, 1, 3, pants); p(10, 12 + by, 1, 3, pants); p(6, 12 + by, 4, 3, acc); }
    else if (L.pattern === 'stripe') { p(4, 13 + by, 8, 1, acc); p(4, 16 + by, 8, 1, acc); }
    else if (L.pattern === 'suit' || L.pattern === 'coat') { p(7, 12 + by, 2, 5, acc); p(7, 13 + by, 2, 3, L.pattern === 'suit' ? '#a02030' : acc); }
    else if (L.pattern === 'uniform') { p(5, 13 + by, 2, 1, acc); p(9, 13 + by, 2, 1, acc); p(7, 12 + by, 1, 7, acc); }
    else { p(6, 12 + by, 4, 1, acc); if (look === 'puf') { p(6, 16 + by, 4, 2, acc); p(7, 12 + by, 1, 3, '#e8e8e8'); p(9, 12 + by, 1, 3, '#e8e8e8'); } }
    if (L.hat === 'police' || look === 'crane' || look === 'hollis') { p(9, 13 + by, 2, 2, acc); }
  }
  // ---- arms ----
  const sw = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  if (!side) {
    p(2, 12 + by + sw, 2, 5, topD); p(12, 12 + by - sw, 2, 5, topD);
    p(2, 17 + by + sw, 2, 1, skin); p(12, 17 + by - sw, 2, 1, skin);
  } else {
    p(7 + sw, 13 + by, 2, 5, topD); p(7 + sw, 18 + by, 2, 1, skin);
  }
  // ---- head ----
  const hy = 2 + by;
  if (L.hat === 'afro') { p(2, hy - 2, 12, 8, hair); p(1, hy, 14, 5, hair); }
  p(3, hy, 10, 10, skin);
  p(3, hy + 9, 10, 1, skD);
  if (side) { p(3, hy, 3, 10, hair); p(12, hy + 6, 1, 1, skD); p(13, hy + 6, 1, 1, skin); }
  if (up) p(3, hy, 10, 9, hair);
  // hair base
  if (!up && !side && L.hat !== 'afro') { p(3, hy, 10, 3, hair); p(3, hy + 3, 1, 3, hair); p(12, hy + 3, 1, 3, hair); }
  if (side && L.hat !== 'afro') p(3, hy, 9, 3, hair);
  // hats
  const H = L.hat;
  if (H === 'beanie') { p(2, hy - 2, 12, 5, hatC); p(2, hy + 2, 12, 1, hatD); for (let i = 3; i < 13; i += 2) p(i, hy - 1, 1, 3, hatD); p(7, hy - 3, 2, 1, hatC); }
  if (H === 'cap' || H === 'police') { p(3, hy - 2, 10, 4, hatC); p(3, hy + 1, 10, 1, hatD); if (!up) { if (side) p(11, hy + 1, 4, 1, hatD); else p(3, hy + 2, 10, 1, hatD); } if (H === 'police' && !up && !side) p(7, hy - 1, 2, 2, '#e8c84a'); }
  if (H === 'bucket') { p(4, hy - 2, 8, 4, hatC); p(1, hy + 2, 14, 1, hatD); }
  if (H === 'campaign' || H === 'ranger') { p(5, hy - 3, 6, 4, hatC); p(7, hy - 4, 2, 1, hatC); p(0, hy + 1, 16, 1, hatD); p(5, hy, 6, 1, '#3a2a14'); }
  if (H === 'captain') { p(3, hy - 2, 10, 3, hatC); p(3, hy + 1, 10, 1, '#e8c84a'); if (!up) p(3, hy + 2, 10, 1, '#1a1a1a'); }
  if (H === 'slick') { p(3, hy - 1, 10, 3, hair); p(3, hy - 1, 4, 1, shade(hair, 1.4)); }
  if (H === 'bun') { p(3, hy - 1, 10, 3, hair); p(6, hy - 3, 4, 2, hair); }
  // face
  if (!up) {
    const ex = side ? 9 : 5, ex2 = 9;
    if (L.face === 'shades') { if (side) p(8, hy + 5, 4, 2, '#141420'); else { p(4, hy + 5, 8, 2, '#141420'); p(5, hy + 5, 1, 1, '#6af0ff'); p(9, hy + 5, 1, 1, '#6af0ff'); } }
    else if (L.face === 'glasses') { if (side) { p(8, hy + 5, 3, 2, '#40ffa0'); p(9, hy + 5, 1, 2, '#141420'); } else { p(4, hy + 5, 3, 2, '#40ffa0'); p(9, hy + 5, 3, 2, '#40ffa0'); p(5, hy + 5, 1, 2, '#141420'); p(10, hy + 5, 1, 2, '#141420'); } }
    else { p(ex, hy + 5, 1, 2, '#141420'); if (!side) p(ex2 + 1, hy + 5, 1, 2, '#141420'); }
    if (L.beard) { if (side) p(7, hy + 7, 5, 3, hair); else { p(4, hy + 7, 8, 3, hair); p(7, hy + 8, 2, 1, '#6a2a2a'); } }
    else if (L.stache) { if (side) p(10, hy + 7, 3, 1, hair); else p(5, hy + 7, 6, 1, hair); }
    else { if (side) p(11, hy + 8, 1, 1, '#8a3a3a'); else p(7, hy + 8, 2, 1, '#8a3a3a'); }
    if (!side) { p(3, hy + 4, 1, 1, skD); p(12, hy + 4, 1, 1, skD); }
    if (look === 'puf' && !side) { p(10, hy + 8, 3, 1, '#f0eee0'); p(13, hy + 8, 1, 1, '#ff7a20'); }
  }
  // auto-outline
  const out = g.slice();
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    if (g[y * SW + x]) continue;
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && X < SW && Y >= 0 && Y < SH && g[Y * SW + X]; });
    if (n) out[y * SW + x] = OUT;
  }
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const cg = c.getContext('2d');
  out.forEach((col, i) => { if (col) { cg.fillStyle = col; cg.fillRect(i % SW, Math.floor(i / SW), 1, 1); } });
  return c;
}
function getChar(look, dir, frame) {
  const d = dir === 'left' || dir === 'right' ? 'side' : dir;
  const key = look + d + frame;
  if (!sprCache.has(key)) sprCache.set(key, paintChar(look, d, frame));
  return sprCache.get(key);
}
// x,y = top-left of a 16x24 body; scale for battle
function drawChar(look, dir, frame, x, y, scale = 1) {
  const img = getChar(look, dir, frame);
  const X = Math.round(x) - scale, Y = Math.round(y) - scale;
  if (dir === 'left') { ctx.save(); ctx.translate(X + SW * scale, Y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, SW * scale, SH * scale); ctx.restore(); }
  else ctx.drawImage(img, X, Y, SW * scale, SH * scale);
}
function shadow(cx, cy, w) { alpha(0.35, () => ellipse(cx, cy, w, Math.max(1, w / 4 | 0), '#000')); }

// ================= portraits (48x48) =================
function drawPortrait(look, X, Y, talking, flip) {
  const L = LOOKS[look]; if (!L) return;
  ctx.save();
  if (flip) { ctx.translate(X * 2 + 48, 0); ctx.scale(-1, 1); }
  const P = (x, y, w, h, c) => R(X + x, Y + y, w, h, c);
  P(0, 0, 48, 48, '#241338'); for (let i = 0; i < 48; i += 4) P(0, i, 48, 2, '#2c1844');
  const skin = L.skin, skD = shade(skin, 0.8), skL = shade(skin, 1.1), hair = L.hair, hatC = L.hatC || hair, hatD = shade(hatC, 0.72);
  const blink = (tick + hash(look.length, 3) % 90) % 160 < 6;
  const mo = talking && (tick >> 2) % 3 !== 0;
  if (L.hat === 'afro') { disc(X + 24, Y + 17, 20, OUT); disc(X + 24, Y + 17, 19, hair); disc(X + 16, Y + 9, 5, shade(hair, 1.35)); }
  if (L.hat === 'bun') { disc(X + 24, Y + 5, 6, OUT); disc(X + 24, Y + 5, 5, hair); }
  // shoulders
  P(4, 38, 40, 10, OUT); P(5, 39, 38, 9, L.top); P(5, 39, 38, 2, shade(L.top, 1.15));
  if (L.pattern === 'suit' || L.pattern === 'coat') { P(18, 39, 12, 9, L.acc); P(22, 40, 4, 8, L.pattern === 'suit' ? '#a02030' : shade(L.acc, 0.8)); }
  else if (L.pattern === 'floral') { [[9, 42], [15, 45], [33, 41], [38, 45], [27, 44]].forEach(([x, y]) => { P(x, y, 3, 2, L.acc); }); }
  else if (L.pattern === 'plaid') { for (let i = 7; i < 43; i += 6) P(i, 39, 2, 9, L.acc); P(5, 43, 38, 1, L.acc); }
  else if (L.pattern === 'uniform') { P(8, 41, 6, 2, L.acc); P(34, 41, 6, 2, L.acc); P(23, 39, 2, 9, L.acc); }
  else if (L.pattern === 'overalls') { P(13, 39, 4, 9, L.pants); P(31, 39, 4, 9, L.pants); P(14, 43, 2, 2, L.acc); P(32, 43, 2, 2, L.acc); }
  else P(19, 39, 10, 3, L.acc || shade(L.top, 1.3));
  if (L.hat === 'police' || look === 'crane' || look === 'hollis') P(33, 42, 5, 5, '#e8c84a');
  // neck + head
  P(19, 32, 10, 8, skD);
  P(10, 8, 28, 29, OUT); P(11, 7, 26, 31, OUT);
  P(11, 9, 26, 27, skin); P(12, 8, 24, 29, skin);
  P(31, 10, 5, 26, skD); P(14, 10, 5, 4, skL);
  P(8, 19, 4, 8, OUT); P(9, 20, 3, 6, skD); P(36, 19, 4, 8, OUT); P(36, 20, 3, 6, skD);
  // hair base
  if (L.hat !== 'afro') { P(11, 6, 26, 8, hair); P(10, 9, 3, 10, hair); P(35, 9, 3, 10, hair); }
  // eyes / brows
  P(15, 17, 7, 2, shade(hair, 0.9)); P(27, 17, 7, 2, shade(hair, 0.9));
  if (L.face === 'shades') {
    P(13, 19, 22, 7, '#141420'); P(23, 20, 2, 2, '#141420');
    P(15, 20, 6, 1, '#6af0ff'); P(28, 20, 6, 1, '#6af0ff'); P(15, 21, 2, 1, '#2a90b0');
  } else {
    if (blink) { P(15, 22, 6, 1, '#141420'); P(27, 22, 6, 1, '#141420'); }
    else { P(15, 20, 6, 4, '#f4f4f0'); P(27, 20, 6, 4, '#f4f4f0'); P(18, 20, 3, 4, '#2a1a14'); P(28, 20, 3, 4, '#2a1a14'); P(19, 20, 1, 1, '#fff'); P(29, 20, 1, 1, '#fff'); }
    if (L.face === 'glasses') { P(13, 19, 10, 1, '#40ffa0'); P(13, 24, 10, 1, '#40ffa0'); P(13, 19, 1, 6, '#40ffa0'); P(22, 19, 1, 6, '#40ffa0'); P(26, 19, 10, 1, '#40ffa0'); P(26, 24, 10, 1, '#40ffa0'); P(26, 19, 1, 6, '#40ffa0'); P(35, 19, 1, 6, '#40ffa0'); P(23, 21, 3, 1, '#40ffa0'); }
  }
  P(23, 25, 3, 4, skD); P(23, 28, 4, 1, shade(skin, 0.7));
  // mouth / beard
  if (L.beard) { P(12, 28, 24, 9, hair); P(14, 36, 20, 2, hair); P(17, 27, 14, 2, hair); }
  if (L.stache) P(17, 28, 14, 2, hair);
  if (mo) { P(20, 31, 8, 3, '#4a1414'); P(21, 33, 6, 1, '#c84a5a'); } else P(20, 32, 8, 1, '#6a2a2a');
  if (look === 'puf') { P(28, 31, 8, 2, '#f0eee0'); P(36, 31, 2, 2, '#ff7a20'); if ((tick >> 3) % 2) P(37, 28, 1, 2, '#c8c8d0'); }
  // hats
  const H = L.hat;
  if (H === 'beanie') { P(9, 1, 30, 14, OUT); P(10, 2, 28, 12, hatC); for (let i = 11; i < 38; i += 3) P(i, 3, 1, 8, hatD); P(9, 11, 30, 4, shade(hatC, 1.12)); P(9, 14, 30, 1, hatD); P(21, 0, 6, 3, shade(hatC, 1.2)); }
  if (H === 'cap' || H === 'police') { P(10, 2, 28, 11, OUT); P(11, 3, 26, 9, hatC); P(7, 11, 34, 4, OUT); P(8, 12, 32, 2, hatD); if (H === 'police') { P(21, 5, 6, 5, '#e8c84a'); P(23, 6, 2, 3, '#a08020'); } else P(13, 5, 8, 2, shade(hatC, 1.25)); }
  if (H === 'bucket') { P(12, 2, 24, 10, OUT); P(13, 3, 22, 8, hatC); P(5, 10, 38, 5, OUT); P(6, 11, 36, 3, hatD); P(13, 9, 22, 2, shade(hatC, 0.6)); }
  if (H === 'campaign' || H === 'ranger') { P(16, 0, 16, 11, OUT); P(17, 1, 14, 9, hatC); P(23, 0, 2, 9, hatD); P(1, 10, 46, 4, OUT); P(2, 11, 44, 2, hatD); P(16, 8, 16, 2, '#3a2a14'); }
  if (H === 'captain') { P(10, 2, 28, 10, OUT); P(11, 3, 26, 8, hatC); P(11, 9, 26, 2, '#e8c84a'); P(9, 11, 30, 3, '#141414'); P(21, 4, 6, 4, '#e8c84a'); }
  if (H === 'slick') { P(11, 5, 26, 6, hair); P(13, 6, 10, 2, shade(hair, 1.4)); }
  ctx.restore();
}

// ================= chapter themes =================
const THEMES = {
  1: { name: 'florida', ground: '#ecd8a4', ground2: '#dcc28c', speck: '#c8a870', grass: '#4fae4c', grassD: '#2f7a3a', grassL: '#8ade5a', path: '#5c5a6c', pathD: '#4a4858', line: '#f0d050', water: '#22b0d0', water2: '#1880b0', foam: '#c4f6ff', leaf: '#36b05a', leafD: '#1c7a42', trunk: '#9a6a3c', wall: '#f4bccc', wallD: '#d898ae', roof: '#2ab8b0', roofD: '#1a8a86', rock: '#a8a098', rockD: '#7a7068', tree: 'palm',
    sky: ['#ff9a6a', '#ffcf7a', '#8ad8f0'], far: '#5a9ab0', battleGround: ['#e8cc94', '#c8a86a'] },
  2: { name: 'alabama', ground: '#cc7a4c', ground2: '#b8683c', speck: '#9a5030', grass: '#5a8a3a', grassD: '#3a6a2a', grassL: '#f4f4ec', path: '#8a5a3a', pathD: '#6a4228', line: '#c89a60', water: '#3a8aa8', water2: '#2a6a88', foam: '#a8e0f0', leaf: '#2e6a3a', leafD: '#1a4a28', trunk: '#6a4024', wall: '#d8c8a8', wallD: '#b8a888', roof: '#8a3a2a', roofD: '#6a2a1a', rock: '#9a7a6a', rockD: '#7a5a4a', tree: 'pine', cotton: true,
    sky: ['#f0a050', '#f8d890', '#a8d0e8'], far: '#7a5a5a', battleGround: ['#c8784a', '#9a5434'] },
  3: { name: 'mississippi', ground: '#8a8a52', ground2: '#7a7a44', speck: '#5a5a30', grass: '#6a8a3a', grassD: '#4a6a28', grassL: '#9aba5a', path: '#7a6448', pathD: '#5a4834', line: '#9a8460', water: '#3a7a6a', water2: '#2a5a50', foam: '#9ad0b8', leaf: '#3a6a34', leafD: '#24482a', trunk: '#5a4024', wall: '#9a7a52', wallD: '#7a5a3a', roof: '#5a4a3a', roofD: '#3a2e24', rock: '#7a7a6a', rockD: '#5a5a4a', tree: 'pine',
    sky: ['#d07a5a', '#e8b88a', '#9ab8a8'], far: '#4a6a5a', battleGround: ['#7a7a48', '#5a5a34'] },
  4: { name: 'arkansas', ground: '#5a8a44', ground2: '#4a7a3a', speck: '#3a6030', grass: '#3a6a34', grassD: '#24482a', grassL: '#6aa04a', path: '#8a7454', pathD: '#6a5640', line: '#a89070', water: '#3a6a8a', water2: '#2a4a6a', foam: '#a0c8e0', leaf: '#2a5a34', leafD: '#183a22', trunk: '#4a3020', wall: '#6a6a72', wallD: '#4a4a52', roof: '#3a3a42', roofD: '#2a2a30', rock: '#8a8a90', rockD: '#5a5a62', tree: 'pine', cave: '#22222a',
    sky: ['#4a5a8a', '#8aa0c0', '#c0d8e0'], far: '#2a4a3a', battleGround: ['#4a7a3a', '#2a5028'] },
  5: { name: 'oklahoma', ground: '#dca86c', ground2: '#c8945a', speck: '#a87444', grass: '#b8984a', grassD: '#8a7034', grassL: '#e0c870', path: '#5a5866', pathD: '#46444f', line: '#f0e8d0', water: '#4a8aa8', water2: '#3a6a88', foam: '#b0e0f0', leaf: '#6a7a3a', leafD: '#4a5a28', trunk: '#6a4a2a', wall: '#d4d4de', wallD: '#a8a8b4', roof: '#c03a4a', roofD: '#902a38', rock: '#b88a5a', rockD: '#8a6440', tree: 'pine',
    sky: ['#e86a4a', '#f8b060', '#f8e0a0'], far: '#a86a4a', battleGround: ['#d8a468', '#b07c48'] },
  6: { name: 'kansas', ground: '#bca070', ground2: '#a88c5c', speck: '#8a7048', grass: '#e0b848', grassD: '#b08a2a', grassL: '#f8e08a', path: '#5c5a66', pathD: '#48464f', line: '#e8d070', water: '#4a7a9a', water2: '#3a5a7a', foam: '#b0d0e0', leaf: '#5a7a3a', leafD: '#3a5a28', trunk: '#5a3e24', wall: '#b8b0a4', wallD: '#8a8478', roof: '#8a2a2a', roofD: '#6a1e1e', rock: '#9a9488', rockD: '#6a6458', tree: 'pine',
    sky: ['#5a6070', '#9aa0a8', '#e8d8a0'], far: '#8a7a58', battleGround: ['#d8b050', '#a88430'] },
  7: { name: 'colorado', ground: '#e8eef6', ground2: '#d4dde8', speck: '#b8c4d4', grass: '#3a6a5a', grassD: '#24483e', grassL: '#f4f8fc', path: '#9a8a7a', pathD: '#7a6a5a', line: '#c8b8a8', water: '#5a9ac8', water2: '#3a7aa8', foam: '#e0f4ff', leaf: '#2a5a4a', leafD: '#183a32', trunk: '#5a3a24', wall: '#8a5a34', wallD: '#6a4224', roof: '#4a3a34', roofD: '#2e2420', rock: '#8a92a0', rockD: '#5a6270', tree: 'pine',
    sky: ['#3a5a9a', '#7aa8d8', '#e0f0ff'], far: '#5a6a8a', battleGround: ['#e8f0f8', '#b8c8d8'] }
};
THEMES.shop = Object.assign({}, THEMES[1], { name: 'shop' });
let TH = THEMES[1];
function setTheme(n) { TH = THEMES[n] || THEMES[1]; }

// ================= tiles =================
// floor layer (everything flat), then object layer (things with height), drawn per row with sprites
function floorBase(x, y, tx, ty) {
  const h = hash(tx, ty);
  R(x, y, 16, 16, (h & 7) === 0 ? TH.ground2 : TH.ground);
  R(x + (h % 13) + 1, y + ((h >> 4) % 13) + 1, 1, 1, TH.speck);
  R(x + ((h >> 8) % 12) + 2, y + ((h >> 12) % 12) + 2, 2, 1, TH.ground2);
  if (TH.name === 'colorado' && (h >> 3) % 5 === 0) R(x + (h % 11) + 2, y + 6, 1, 1, '#ffffff');
}
function waterTile(x, y, tx, ty) {
  const h = hash(tx, ty), f = tick;
  R(x, y, 16, 16, TH.water);
  R(x, y + 8, 16, 8, mix(TH.water, TH.water2, 0.5));
  const o = ((f >> 3) + h) % 16;
  R(x + o % 12, y + 3, 4, 1, TH.foam); R(x + (o + 7) % 12, y + 11, 5, 1, mix(TH.foam, TH.water, 0.5));
  if ((h >> 3) % 7 === 0 && (f >> 4) % 3 === 0) R(x + 8, y + 7, 1, 1, '#ffffff');
}
const FLAT = new Set(['.', ',', '~', '=', 'E', ':', 'B', 'F', 'M']);
function drawFloor(t, x, y, tx, ty) {
  if (shopFloor(t, x, y, tx, ty)) return;
  const h = hash(tx, ty), f = tick;
  switch (t) {
    case '~': waterTile(x, y, tx, ty);
      if (map[ty - 1] && map[ty - 1][tx] !== '~' && map[ty - 1][tx] !== 'B' && map[ty - 1][tx] !== 'b' && map[ty - 1][tx] !== 'h') { R(x, y, 16, 2, TH.foam); R(x, y + 2, 16, 1, TH.water2); }
      return;
    case 'B': waterTile(x, y, tx, ty); return;
    case 'b': case 'h': waterTile(x, y, tx, ty); return;
    case '=': {
      R(x, y, 16, 16, TH.path); R(x + (h % 12) + 2, y + ((h >> 6) % 12) + 2, 1, 1, TH.pathD); R(x + ((h >> 9) % 12) + 2, y + ((h >> 3) % 12) + 2, 2, 1, TH.pathD);
      const L = map[ty] && map[ty][tx - 1] === '=', Rr = map[ty] && map[ty][tx + 1] === '=', U = map[ty - 1] && map[ty - 1][tx] === '=', D = map[ty + 1] && map[ty + 1][tx] === '=';
      if ((L || Rr) && !(U || D) && tx % 2 === 0) R(x + 4, y + 7, 8, 2, TH.line);
      if ((U || D) && !(L || Rr) && ty % 2 === 0) R(x + 7, y + 4, 2, 8, TH.line);
      if (!U) R(x, y, 16, 1, TH.pathD); if (!D) R(x, y + 15, 16, 1, shade(TH.pathD, 0.8));
      return;
    }
    case 'E': R(x, y, 16, 16, TH.path); if ((f >> 4) % 2) { R(x + 5, y + 3, 6, 2, '#fff'); R(x + 6, y + 1, 4, 2, '#fff'); R(x + 7, y, 2, 1, '#fff'); } return;
    case ':': R(x, y, 16, 16, TH.cave || '#2a2a30'); R(x + (h % 12) + 2, y + ((h >> 5) % 12) + 2, 1, 1, '#4a4a54'); R(x + ((h >> 9) % 12) + 2, y + ((h >> 2) % 12) + 2, 2, 1, '#3a3a44'); return;
    default: floorBase(x, y, tx, ty);
      if (t === ',') { const a = h % 9 + 2, b = (h >> 5) % 8 + 4; R(x + a, y + b, 1, 3, TH.grassD); R(x + a + 2, y + b, 1, 3, TH.grassD); R(x + a + 1, y + b - 1, 1, 4, TH.grass); }
  }
}
// object layer: tall things. Called after floor; may draw upward (overhang)
function drawObj(t, x, y, tx, ty) {
  if (shopObj(t, x, y, tx, ty)) return;
  const h = hash(tx, ty), f = tick;
  switch (t) {
    case 'w': case 'r': {
      R(x, y + 2, 16, 14, TH.grassD);
      const sw = Math.sin(f / 20 + tx * 0.7) > 0.3 ? 1 : 0;
      for (let i = 0; i < 6; i++) {
        const bx = x + 1 + i * 2.6, hh = 8 + ((h >> i) & 3);
        R(bx + sw * (i % 2), y + 14 - hh, 2, hh, i % 2 ? TH.grass : mix(TH.grass, TH.grassL, 0.3));
        R(bx + sw * (i % 2), y + 14 - hh, 1, 2, TH.grassL);
      }
      if (TH.cotton) for (let i = 0; i < 3; i++) R(x + 2 + ((h >> (i * 3)) % 11), y + 2 + i * 4, 3, 3, '#f8f8f4');
      if (TH.name === 'kansas') for (let i = 0; i < 4; i++) R(x + 1 + i * 4, y + 1 + ((h >> i) & 1) + sw, 2, 4, '#f8d860');
      R(x, y + 15, 16, 1, shade(TH.grassD, 0.7));
      if (t === 'r' && (f >> 4) % 2) { R(x + 6, y - 2, 4, 4, '#ff6af0'); R(x + 7, y - 3, 2, 6, '#fff'); R(x + 5, y - 1, 6, 2, '#fff'); }
      return;
    }
    case 'P': {
      shadow(x + 8, y + 14, 7);
      if (TH.tree === 'palm') {
        const sway = Math.round(Math.sin(f / 40 + tx) * 1);
        for (let i = 0; i < 18; i++) R(x + 7 + Math.round(Math.sin(i / 6) * 2), y + 14 - i, 3, 1, i % 3 ? TH.trunk : shade(TH.trunk, 0.75));
        const cx = x + 9 + sway, cy = y - 5;
        const frond = (dx, dy, len, c) => { for (let i = 0; i < len; i++) R(cx + dx * i - 1, cy + dy * i + (i * i) / (len * 1.4), 3, 2, c); };
        frond(-1, -0.2, 9, TH.leafD); frond(1, -0.2, 9, TH.leafD); frond(-1, 0.4, 8, TH.leaf); frond(1, 0.4, 8, TH.leaf); frond(-0.4, -0.8, 6, TH.leaf); frond(0.4, -0.8, 6, TH.leaf);
        R(cx - 2, cy, 4, 3, '#6a4a24'); R(cx - 1, cy + 2, 2, 2, '#8a5a2a');
      } else {
        R(x + 7, y + 8, 3, 7, TH.trunk);
        const tiers = [[x + 2, y + 4, 13, 6], [x + 3, y - 1, 11, 6], [x + 4, y - 6, 9, 6], [x + 6, y - 10, 5, 5]];
        tiers.forEach(([a, b, w, hh], i) => { R(a - 1, b - 1, w + 2, hh + 1, OUT); });
        tiers.forEach(([a, b, w, hh], i) => { R(a, b, w, hh, TH.leafD); R(a + 1, b, w - 3, hh - 2, TH.leaf); if (TH.name === 'colorado') R(a, b, w, 2, '#f4f8fc'); });
      }
      return;
    }
    case 'm': shadow(x + 8, y + 14, 7); R(x + 7, y + 7, 3, 8, TH.trunk); disc(x + 8, y + 2, 8, OUT); disc(x + 8, y + 2, 7, TH.leafD); disc(x + 7, y + 1, 5, TH.leaf);
      [[3, 3], [11, 0], [8, 6], [5, -2]].forEach(([a, b]) => { R(x + a, y + b, 3, 3, '#ffa020'); R(x + a, y + b, 1, 1, '#ffe080'); }); return;
    case 'f': R(x, y + 5, 16, 2, '#d0d0d8'); R(x, y + 10, 16, 2, '#d0d0d8'); R(x + 2, y + 2, 2, 13, '#a0a0aa'); R(x + 12, y + 2, 2, 13, '#a0a0aa'); R(x, y + 7, 16, 1, '#6a6a74');
      for (let i = 0; i < 16; i += 4) R(x + i, y + 3, 1, 1, '#c03030'); return;
    case 'X': if (TH.name === 'arkansas') { R(x, y + 2, 16, 13, OUT); R(x + 1, y + 3, 14, 11, '#5a4a3a'); R(x + 2, y - 4, 12, 9, OUT); R(x + 3, y - 3, 10, 7, '#1a2a2a'); R(x + 4, y - 2, 8, 5, (f >> 3) % 2 ? '#40ffa0' : '#2ad080'); for (let i = 0; i < 4; i++) R(x + 4 + i * 2, y + 1 - ((f + i * 5) % 12 < 6 ? 2 : 0), 1, 2, '#1a5a3a'); R(x + 12, y - 12, 1, 9, '#8a8a90'); if ((f >> 4) % 2) R(x + 11, y - 13, 3, 2, '#ff3a3a'); R(x + 2, y + 9, 3, 2, '#e8c84a'); R(x + 9, y + 9, 4, 2, '#c8c8d0'); return; }
      shadow(x + 8, y + 15, 8); R(x, y - 6, 16, 21, OUT); R(x + 1, y - 5, 14, 19, '#e8e8ec'); R(x + 1, y - 5, 14, 4, '#c03a3a');
      R(x + 3, y, 10, 6, '#2a3a5a'); R(x + 4, y + 1, 3, 2, '#6a90c0'); R(x + 1, y + 9, 14, 2, '#c8c8d0');
      if ((f >> 4) % 2) R(x + 6, y - 9, 4, 3, '#ff3030'); else R(x + 6, y - 9, 4, 3, '#3050ff'); return;
    case 'R': { R(x, y, 16, 16, TH.roof); for (let i = 3; i < 16; i += 4) R(x, y + i, 16, 1, TH.roofD); for (let i = (ty % 2) * 4; i < 16; i += 8) R(x + i, y + (i % 3), 1, 3, TH.roofD);
      if (!map[ty - 1] || map[ty - 1][tx] !== 'R') { R(x, y - 3, 16, 3, shade(TH.roof, 1.2)); R(x, y - 4, 16, 1, OUT); } return; }
    case '#': case 'N': case 'L': case 'C': {
      R(x, y, 16, 16, TH.wall); for (let i = 3; i < 16; i += 4) R(x, y + i, 16, 1, TH.wallD);
      R(x, y, 16, 2, shade(TH.wall, 0.6));
      if (t === '#' && h % 3 === 0) { R(x + 3, y + 4, 10, 7, OUT); R(x + 4, y + 5, 8, 5, '#ffe4a0'); R(x + 4, y + 5, 3, 5, '#fff4d0'); R(x + 7, y + 5, 1, 5, OUT); }
      if (t === 'N') { const on = ((f >> 4) + tx) % 7 !== 0; R(x, y + 4, 16, 8, '#1a0f24'); R(x + 1, y + 6, 14, 4, on ? '#ff5fae' : '#5a2a44'); if (on) alpha(0.25, () => R(x - 2, y + 2, 20, 12, '#ff5fae')); }
      if (t === 'L') { const on = ((f >> 4) + tx) % 5 !== 0; R(x + 5, y + 2, 6, 12, '#1a0f24'); R(x + 6, y + 3, 4, 10, on ? '#f8f8f8' : '#8a8a8a'); R(x + 6, y + 6, 4, 1, '#ff3a4a'); }
      if (t === 'C') { R(x, y, 16, 16, TH.wall); for (let i = 2; i < 16; i += 4) { R(x, y + i, 16, 3, mix(TH.wall, '#a87a4a', (i % 8) / 8)); R(x, y + i + 3, 16, 1, OUT); } if (tx % 2) { R(x + 4, y + 4, 8, 6, '#ffd070'); R(x + 7, y + 4, 1, 6, OUT); } }
      R(x, y + 15, 16, 1, OUT); return;
    }
    case 'D': R(x, y, 16, 16, TH.wall); R(x + 3, y + 1, 10, 15, OUT); R(x + 4, y + 2, 8, 14, '#6a3a24'); R(x + 5, y + 4, 6, 4, '#ffe4a0'); R(x + 10, y + 9, 1, 2, '#e8c84a');
      R(x + 5, y + 9, 5, 3, '#f0f0f0'); R(x + 6, y + 10, 3, 1, '#c03030'); return;
    case 'K': { R(x, y, 16, 16, '#d8b060'); for (let i = (tx % 2); i < 16; i += 3) R(x + i, y, 1, 16, '#b08a3a'); R(x, y, 16, 2, '#f0d080');
      if (!map[ty + 1] || map[ty + 1][tx] !== 'K') { for (let i = 0; i < 16; i += 2) R(x + i, y + 13, 1, 4 + (i % 4 ? 1 : 0), '#9a7428'); }
      if (!map[ty - 1] || map[ty - 1][tx] !== 'K') { R(x, y - 3, 16, 3, '#f0d080'); } return; }
    case 'k': R(x, y, 16, 16, '#5a3418'); R(x, y + 2, 16, 3, '#8a5a2a'); R(x, y + 10, 16, 6, '#6a3e1e'); R(x, y + 10, 16, 1, '#a07040');
      { const lc = ['#ff5fae', '#ffe14a', '#36d6c3', '#ff8a3a'][(tx + (f >> 4)) % 4]; R(x + 2, y + 6, 2, 2, lc); R(x + 9, y + 7, 2, 2, ['#ffe14a', '#36d6c3', '#ff5fae', '#ff8a3a'][(tx + (f >> 4)) % 4]); alpha(0.3, () => disc(x + 3, y + 7, 4, lc)); }
      return;
    case 'T': R(x, y, 16, 16, '#5a3418'); R(x + 2, y + 1, 12, 15, '#2a1408'); R(x + 3, y + 2, 10, 13, '#3a1e0e'); alpha(0.5, () => R(x + 3, y + 2, 10, 13, '#ff9a3a')); return;
    case 'V': case 'W': if (t === 'V') drawVanTop(x, y); return;
    case 'S': shadow(x + 8, y + 15, 5); R(x + 7, y + 5, 2, 10, '#6a4a2a'); R(x + 1, y - 3, 14, 10, OUT); R(x + 2, y - 2, 12, 8, '#3a7a4a'); R(x + 3, y - 1, 10, 1, '#f0f0e8'); R(x + 3, y + 2, 8, 1, '#f0f0e8'); R(x + 3, y + 4, 6, 1, '#f0f0e8'); return;
    case '^': {
      const up = map[ty - 1] && map[ty - 1][tx] === '^', dn = map[ty + 1] && map[ty + 1][tx] === '^';
      R(x, y, 16, 16, TH.rockD);
      const bl = [[1 + (h % 3), 1 + ((h >> 2) % 3), 8 + (h % 4), 7], [7 + ((h >> 4) % 3), 7 + ((h >> 6) % 2), 8, 8 - ((h >> 7) % 2)], [((h >> 9) % 5), 9, 6, 6]];
      bl.forEach(([a, b, w, hh]) => { R(x + a, y + b, w, hh, OUT); R(x + a + 1, y + b, w - 2, hh - 1, TH.rock); R(x + a + 1, y + b, w - 3, 2, shade(TH.rock, 1.18)); R(x + a + w - 3, y + b + 2, 2, hh - 3, shade(TH.rock, 0.85)); });
      if (!dn) R(x, y + 14, 16, 2, shade(TH.rockD, 0.7));
      if (TH.name === 'colorado') { R(x + 2 + (h % 5), y + 1 + ((h >> 3) % 3), 6, 2, '#f4f8fc'); if (!up) { R(x, y, 16, 3, '#f4f8fc'); R(x + 3, y + 3, 5, 2, '#f4f8fc'); } }
      return;
    }
    case 'o': shadow(x + 8, y + 15, 7); { const a = Math.sin(f / 18) * 3; R(x + 2, y + 9, 12, 6, '#3a3a3a'); R(x + 6, y + 1, 3, 9, '#4a4a4a'); R(x + 1, y + 1 + a, 14, 3, '#2a2a2a'); R(x + 12, y + a, 3, 5, '#c8a020'); R(x + 3, y + 10, 4, 4, '#c8a020'); } return;
    case 'Q': R(x, y, 16, 16, '#1a1a22'); R(x, y + 1, 16, 12, '#f4f0e0'); { const sc = (f >> 2) % 40; alpha(0.6, () => { R(x, y + 1, 16, 12, ['#5a8ad8', '#e85a5a', '#5ad85a', '#d8d85a'][((f >> 6) + tx) % 4]); }); R(x, y + 1 + (sc % 12), 16, 1, '#ffffff'); } R(x, y + 13, 16, 3, '#2a2a34'); return;
    case 'O': R(x, y, 16, 16, '#c8c4bc'); for (let i = 2; i < 16; i += 4) R(x + i, y, 1, 16, '#9a968e'); R(x, y, 1, 16, OUT); R(x + 15, y, 1, 16, OUT);
      if (!map[ty - 1] || map[ty - 1][tx] !== 'O') { R(x - 1, y - 6, 18, 7, OUT); R(x, y - 5, 16, 5, '#e8e4dc'); R(x + 3, y - 4, 10, 2, '#fff'); } return;
    case 'b': R(x, y + 4, 16, 9, OUT); R(x, y + 5, 16, 7, '#7a5a3a'); R(x, y + 5, 16, 2, '#9a7a4a'); R(x, y + 10, 16, 2, '#4a3424'); if (tx % 3 === 0) R(x + 5, y + 7, 3, 2, '#c8a060'); alpha(0.4, () => R(x, y + 13, 16, 1, TH.foam)); return;
    case 'h': R(x, y + 2, 16, 14, OUT); R(x, y + 3, 16, 12, '#c8b890'); for (let i = 5; i < 15; i += 3) R(x, y + i, 16, 1, '#a89870'); R(x, y - 3, 16, 6, '#3a6a5a'); R(x, y - 4, 16, 1, OUT); R(x, y + 2, 16, 1, '#2a4a40');
      if (tx % 2) { R(x + 4, y + 6, 8, 5, OUT); R(x + 5, y + 7, 6, 3, '#ffd070'); } return;
    case 'X2': return;
    default: if (!FLAT.has(t)) R(x, y, 16, 16, TH.wallD);
  }
}
function drawVanTop(x, y) {
  // Hotbox seen from above-ish: occupies 2 tiles (V + W)
  shadow(x + 16, y + 15, 16);
  R(x + 1, y - 4, 30, 19, OUT); R(x + 2, y - 3, 28, 17, '#2f9a90'); R(x + 2, y + 6, 28, 3, '#e8e0c8');
  R(x + 4, y - 2, 10, 6, '#1a2a4a'); R(x + 5, y - 1, 3, 2, '#5a8ac0'); R(x + 18, y - 2, 10, 6, '#1a2a4a');
  R(x + 3, y + 12, 6, 4, '#141414'); R(x + 23, y + 12, 6, 4, '#141414'); R(x + 5, y + 13, 2, 2, '#8a8a8a'); R(x + 25, y + 13, 2, 2, '#8a8a8a');
  R(x + 12, y + 1, 8, 2, '#ff5fae');
}
// side-view van for cutscenes; x,y = bottom-left
function drawVan(x, y, sc = 1, phase = 0, lights) {
  const P = (a, b, w, h, c) => R(x + a * sc, y + b * sc, w * sc, h * sc, c);
  P(-2, -30, 68, 26, OUT); P(-1, -29, 66, 24, '#2f9a90'); P(-1, -29, 66, 3, '#5ac8bc');
  P(-1, -15, 66, 5, '#e8e0c8'); P(-1, -10, 66, 2, '#c8c0a8');
  P(4, -26, 14, 9, '#1a2a4a'); P(5, -25, 4, 4, '#5a8ac0'); P(22, -26, 16, 9, '#1a2a4a'); P(23, -25, 5, 4, '#5a8ac0');
  P(44, -26, 18, 9, '#1a2a4a'); P(56, -26, 6, 9, '#2a3a5a'); P(45, -25, 5, 4, '#5a8ac0');
  P(60, -14, 5, 3, lights ? '#fff6c0' : '#d8d0a0'); P(-1, -14, 3, 3, '#e83a3a');
  P(26, -14, 12, 3, '#ff5fae'); P(28, -13, 8, 1, '#ffd0e8');
  P(40, -24, 1, 18, shade('#2f9a90', 0.7));
  for (const wx of [10, 50]) { P(wx - 7, -9, 14, 14, OUT); P(wx - 6, -8, 12, 12, '#1a1a1a'); P(wx - 3, -5, 6, 6, '#9a9aa0'); const a = phase + wx; P(wx - 1 + Math.round(Math.cos(a) * 2), -3 + Math.round(Math.sin(a) * 2), 2, 2, '#4a4a50'); }
}

// ================= foe battle sprites =================
// draw non-humanoid foes; X,Y top-left of a box of `size` (48 based units)
function drawBeast(key, X, Y, size, t) {
  const s = size / 48;
  const P = (x, y, w, h, c) => R(X + x * s, Y + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
  if (key === 'k9') {
    const wag = (t >> 3) % 2, br = (t >> 4) % 2;
    P(41, 18 - wag * 3, 6, 3, OUT); P(42, 19 - wag * 3, 4, 2, '#6a4a2a');
    P(6, 20 + br, 36, 16, OUT); P(7, 21 + br, 34, 14, '#8a6038'); P(12, 22 + br, 22, 6, '#a87a4a'); P(14, 28 + br, 20, 6, '#3a2a1a');
    P(0, 10, 18, 16, OUT); P(1, 11, 16, 14, '#8a6038'); P(1, 18, 8, 6, '#a87a4a'); P(0, 20, 4, 3, '#141414');
    P(3, 5, 5, 8, OUT); P(4, 6, 3, 6, '#5a3a1e'); P(11, 5, 5, 8, OUT); P(12, 6, 3, 6, '#5a3a1e');
    P(5, 14, 3, 3, '#fff'); P(6, 15, 2, 2, '#141414');
    P(12, 26, 8, 4, '#1e2a50'); P(13, 27, 6, 2, '#e8c84a');
    [10, 18, 30, 37].forEach((o, i) => { const lift = (t >> 3) % 2 === i % 2 ? 1 : 0; P(o, 35 - lift, 5, 10 + lift, OUT); P(o + 1, 35 - lift, 3, 9 + lift, '#7a5432'); });
    return;
  }
  if (key === 'drone' || key === 'warden') {
    const big = key === 'warden', b = Math.round(Math.sin(t / 12) * 2), sp = (t >> 1) % 2;
    const body = big ? '#3a3a48' : '#d8dce4', bodyD = big ? '#22222c' : '#9aa0ac';
    P(2 + sp * 2, b + 8, 18 - sp * 4, 2, '#c8c8d0'); P(28 + sp * 2, b + 8, 18 - sp * 4, 2, '#c8c8d0');
    P(10, b + 10, 2, 5, OUT); P(36, b + 10, 2, 5, OUT); P(6, b + 14, 36, 3, OUT);
    P(11, b + 16, 26, 18, OUT); P(12, b + 17, 24, 16, body); P(12, b + 28, 24, 5, bodyD);
    P(18, b + 20, 12, 10, OUT); const glow = big && (t >> 3) % 2; P(19, b + 21, 10, 8, glow ? '#ff2a2a' : '#2a6aff'); P(22, b + 23, 4, 4, glow ? '#ffd0d0' : '#a0d0ff');
    P(15, b + 34, 2, 6, OUT); P(31, b + 34, 2, 6, OUT);
    if (big) { P(22, b, 4, 9, OUT); P(19, b - 2, 10, 4, '#ff3030'); P(4, b + 38, 40, 3, OUT); alpha(0.25, () => R(X + 19 * s, Y + (b + 21) * s, 10 * s, 30 * s, glow ? '#ff2a2a' : '#2a6aff')); }
    return;
  }
  if (key === 'combine') {
    const sp = (t >> 1) % 3;
    P(4, 8, 30, 26, OUT); P(5, 9, 28, 24, '#2e8a3a'); P(5, 9, 28, 4, '#4aaa54'); P(9, 16, 20, 2, '#1e5a26'); P(9, 22, 20, 2, '#1e5a26');
    P(30, 0, 16, 22, OUT); P(31, 1, 14, 20, '#2e8a3a'); P(33, 3, 10, 9, '#9ad0f0'); P(34, 4, 3, 3, '#e0f4ff');
    P(9, 0, 5, 9, OUT); P(10, 0, 3, 8, '#4a4a4a');
    P(0, 32, 48, 10, OUT); P(1, 33, 46, 8, '#c8c020'); for (let i = 0; i < 7; i++) P(2 + i * 7 + sp * 2, 33, 2, 8, '#6a6a10');
    P(5, 38, 14, 10, OUT); P(29, 38, 14, 10, OUT); P(6, 39, 12, 8, '#1a1a1a'); P(30, 39, 12, 8, '#1a1a1a'); P(10, 42, 4, 3, '#8a8a8a'); P(34, 42, 4, 3, '#8a8a8a');
  }
}

// ================= battle backdrops =================
function drawBackdrop(n, t) {
  const T = THEMES[n] || THEMES[1];
  bands(0, 0, W, 110, T.sky, 14);
  // sun / moon
  if (n === 7 || n === 4) { alpha(0.8, () => disc(250, 30, 10, '#f8f8ff')); }
  else { alpha(0.35, () => disc(240, 60, 26, '#fff6c0')); disc(240, 60, 16, '#fff0b0'); }
  // clouds
  for (let i = 0; i < 4; i++) { const cx = ((i * 97 + t * 0.15 * (1 + i * 0.2)) % (W + 80)) - 40, cy = 18 + i * 13; alpha(0.7, () => { ellipse(cx, cy, 22, 4, '#ffffff'); ellipse(cx + 10, cy - 3, 12, 4, '#ffffff'); }); }
  // far silhouettes
  const far = T.far, near = shade(T.far, 0.7);
  if (T.name === 'florida') { R(0, 92, W, 18, far); for (let i = 0; i < 6; i++) { const x = 20 + i * 58; R(x, 70, 3, 26, near); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 12; j++) R(x + k * j, 70 + j * j / 14, 3, 2, near); } }
  else if (T.name === 'colorado' || T.name === 'arkansas') { for (let i = 0; i < 7; i++) { const x = i * 56 - 10, hh = 40 + (i % 3) * 14; for (let j = 0; j < hh; j++) { R(x + 28 - j * 0.9, 110 - hh + j, j * 1.8 + 1, 1, far); R(x + 28, 110 - hh + j, j * 0.9 + 1, 1, near); } if (T.name === 'colorado') for (let j = 0; j < 12; j++) R(x + 28 - j * 0.9, 110 - hh + j, j * 1.8 + 1, 1, j > 9 && (j + i) % 3 ? far : '#f4f8fc'); } }
  else { R(0, 96, W, 14, far); for (let i = 0; i < 14; i++) { const x = i * 25 + (i % 2) * 7; R(x, 84, 10, 14, near); R(x + 2, 80, 6, 4, near); } }
  // ground
  bands(0, 110, W, 70, T.battleGround, 8);
  for (let y = 112; y < 180; y += 6 + (y - 110) / 8) { alpha(0.25, () => R(0, Math.round(y), W, 1, shade(T.battleGround[1], 0.8))); }
}
