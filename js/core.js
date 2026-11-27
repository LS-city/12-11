/* 12/11 — 16-bit edition. Core: screen, helpers, input, audio. */
'use strict';
const TEST = !!window.__TEST_1211;
const W = 320, H = 180, S = 4;
const cv = document.getElementById('screen');
cv.width = W * S; cv.height = H * S;
const ctx = cv.getContext('2d');
ctx.setTransform(S, 0, 0, S, 0, 0);
ctx.imageSmoothingEnabled = false;
const FAM = '"Press Start 2P", monospace';

const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0);

function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function txt(s, x, y, c = '#fff', size = 8, align = 'left') {
  ctx.font = size + 'px ' + FAM; ctx.textBaseline = 'top'; ctx.textAlign = align;
  ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y));
  ctx.textAlign = 'left';
}
function stxt(s, x, y, c = '#fff', size = 8, align = 'left', sh = '#0b0616') {
  txt(s, x + 1, y + 1, sh, size, align); txt(s, x, y, c, size, align);
}
function otxt(s, x, y, c = '#fff', size = 8, align = 'left', o = '#0b0616') {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) txt(s, x + dx, y + dy, o, size, align);
  txt(s, x, y, c, size, align);
}
function grad(x, y, w, h, stops, horiz) {
  const g = horiz ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
// banded (dithered-looking) vertical gradient, 16-bit sky style
function bands(x, y, w, h, stops, n = 12) {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), seg = t * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(seg));
    R(x, y + Math.floor(i * h / n), w, Math.ceil(h / n) + 1, mix(stops[k], stops[k + 1], seg - k));
  }
}
function hex2(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t) { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function shade(c, f) { const A = hex2(c); return '#' + A.map(v => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, '0')).join(''); }
function ellipse(cx, cy, rx, ry, c) { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2))); R(cx - w, cy + dy, 2 * w, 1, c); } }
function disc(cx, cy, r, c) { ellipse(cx, cy, r, r, c); }
function alpha(a, fn) { ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); fn(); ctx.restore(); }

// ================= input =================
const held = {}; const pq = []; let waiter = null;
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyZ: 'a', Enter: 'a', Space: 'a', KeyJ: 'a', KeyE: 'a', KeyX: 'b', Backspace: 'b', KeyK: 'b', KeyQ: 'b', Escape: 'start', ShiftLeft: 'start', ShiftRight: 'start', KeyP: 'start', Tab: 'start' };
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
// gamepad (Steam Deck / controllers)
const padPrev = {};
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && [...pads].find(Boolean); if (!p) return;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0, bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
  const st = { up: bt(12) || ay < -0.5, down: bt(13) || ay > 0.5, left: bt(14) || ax < -0.5, right: bt(15) || ax > 0.5, a: bt(0), b: bt(1), start: bt(9) || bt(3) };
  for (const k in st) {
    if (st[k] && !padPrev[k]) { held[k] = true; press(k); }
    if (!st[k] && padPrev[k]) held[k] = false;
    padPrev[k] = st[k];
  }
}

// ================= audio =================
let AC = null, master = null, muted = false, song = null, songTrans = 0, step = 0, nextT = 0, noiseBuf = null, verb = null;
function audioInit() {
  if (TEST) return;
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.55;
    // simple echo for a SNES-ish room sound
    const dl = AC.createDelay(); dl.delayTime.value = 0.18; const fb = AC.createGain(); fb.gain.value = 0.28; const wet = AC.createGain(); wet.gain.value = 0.25;
    master.connect(AC.destination); master.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.4, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextT = AC.currentTime + 0.05;
    setInterval(sched, 25);
  } catch (e) { AC = null; }
}
function setMuted(m) { muted = m; if (master) master.gain.value = muted ? 0 : 0.55; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(freq, t, dur, type, vol, slideTo) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
}
function noise(t, dur, vol, hp) {
  if (!AC) return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = noiseBuf;
  let node = s;
  if (hp) { const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); node = f; }
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  node.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
function sfx(n) {
  if (!AC) return; const t = AC.currentTime;
  if (n === 'blip') tone(1200, t, 0.035, 'square', 0.035);
  if (n === 'type') tone(720 + Math.random() * 80, t, 0.02, 'square', 0.012);
  if (n === 'ok') { tone(784, t, 0.06, 'square', 0.05); tone(1175, t + 0.05, 0.09, 'square', 0.05); }
  if (n === 'hit') { noise(t, 0.16, 0.25); tone(200, t, 0.12, 'square', 0.06, 60); }
  if (n === 'crit') { noise(t, 0.25, 0.3); tone(300, t, 0.2, 'sawtooth', 0.06, 50); }
  if (n === 'hurt') { tone(420, t, 0.22, 'square', 0.06, 90); noise(t, 0.12, 0.12); }
  if (n === 'puff') noise(t, 0.45, 0.08, 800);
  if (n === 'whoosh') noise(t, 0.3, 0.1, 2000);
  if (n === 'heal') [72, 76, 79, 84].forEach((m, i) => tone(mtof(m), t + i * 0.06, 0.14, 'triangle', 0.09));
  if (n === 'level') [60, 64, 67, 72, 76, 79].forEach((m, i) => tone(mtof(m + 12), t + i * 0.07, 0.14, 'square', 0.045));
  if (n === 'encounter') { [72, 67, 72, 67, 79].forEach((m, i) => tone(mtof(m), t + i * 0.06, 0.07, 'square', 0.05)); noise(t + 0.3, 0.3, 0.1, 1500); }
  if (n === 'siren') { for (let i = 0; i < 4; i++) { tone(700, t + i * 0.5, 0.25, 'sawtooth', 0.025, 950); tone(950, t + i * 0.5 + 0.25, 0.25, 'sawtooth', 0.025, 700); } }
  if (n === 'engine') { tone(60, t, 0.8, 'sawtooth', 0.04, 90); noise(t, 0.6, 0.03); }
  if (n === 'thud') { tone(90, t, 0.2, 'sine', 0.2, 40); noise(t, 0.08, 0.1); }
  if (n === 'sting') [76, 75, 74, 73].forEach((m, i) => tone(mtof(m - 12), t + i * 0.12, 0.2, 'sawtooth', 0.04));
  if (n === 'tv') { noise(t, 0.4, 0.05, 3000); tone(15750 / 4, t, 0.3, 'sine', 0.01); }
}
const SONGS = {
  title: { bpm: 84, lead: [72, 0, 0, 74, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0, 69, 0, 0, 72, 74, 0, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0], bass: [45, 0, 52, 0, 57, 0, 52, 0, 41, 0, 48, 0, 53, 0, 48, 0, 43, 0, 50, 0, 55, 0, 50, 0, 40, 0, 47, 0, 52, 0, 47, 0], pad: [57, 53, 55, 52] },
  world: { bpm: 92, lead: [69, 0, 72, 0, 76, 0, 74, 0, 72, 0, 0, 69, 0, 0, 0, 0, 67, 0, 71, 0, 74, 0, 72, 71, 69, 0, 0, 0, 64, 0, 0, 0], bass: [45, 0, 57, 0, 45, 0, 52, 0, 41, 0, 53, 0, 41, 0, 48, 0, 43, 0, 55, 0, 43, 0, 50, 0, 40, 0, 52, 0, 40, 0, 47, 0], pad: [57, 53, 55, 52], drum: [1, 0, 0, 0, 2, 0, 0, 0] },
  battle: { bpm: 150, lead: [64, 0, 67, 0, 71, 0, 69, 67, 66, 0, 62, 0, 64, 0, 0, 0, 60, 0, 64, 0, 67, 0, 66, 64, 62, 0, 66, 0, 71, 0, 69, 0], bass: [40, 40, 52, 40, 40, 52, 40, 52, 38, 38, 50, 38, 38, 50, 38, 50, 36, 36, 48, 36, 36, 48, 36, 48, 38, 38, 50, 38, 47, 47, 50, 52], drum: [1, 0, 2, 0, 1, 1, 2, 0] },
  boss: { bpm: 168, lead: [76, 0, 75, 76, 0, 71, 0, 0, 74, 0, 72, 74, 0, 69, 0, 0, 72, 0, 71, 72, 0, 67, 0, 0, 71, 0, 69, 71, 72, 74, 75, 0], bass: [40, 52, 40, 52, 40, 52, 40, 52, 38, 50, 38, 50, 38, 50, 38, 50, 36, 48, 36, 48, 36, 48, 36, 48, 35, 47, 35, 47, 35, 47, 40, 52], drum: [1, 2, 1, 2, 1, 1, 2, 2] },
  tense: { bpm: 70, lead: [64, 0, 0, 0, 63, 0, 0, 0, 64, 0, 0, 0, 66, 0, 0, 0, 67, 0, 0, 0, 66, 0, 64, 0, 63, 0, 0, 0, 0, 0, 0, 0], bass: [40, 0, 40, 0, 40, 0, 40, 0, 39, 0, 39, 0, 39, 0, 39, 0], drum: [0, 0, 0, 0, 2, 0, 0, 0] },
  drive: { bpm: 112, lead: [76, 0, 74, 76, 0, 79, 0, 76, 74, 0, 72, 0, 69, 0, 72, 0, 74, 0, 72, 74, 0, 76, 0, 74, 72, 0, 69, 0, 67, 0, 69, 0], bass: [45, 45, 57, 45, 45, 57, 45, 57, 41, 41, 53, 41, 41, 53, 41, 53, 43, 43, 55, 43, 43, 55, 43, 55, 40, 40, 52, 40, 40, 52, 40, 52], drum: [1, 0, 2, 0, 1, 0, 2, 1] },
  end: { bpm: 80, lead: [72, 0, 76, 0, 79, 0, 76, 0, 77, 0, 0, 74, 0, 0, 0, 0, 72, 0, 74, 0, 76, 0, 79, 81, 79, 0, 0, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 45, 0, 52, 0, 45, 0, 52, 0, 43, 0, 50, 0, 43, 0, 50, 0], pad: [60, 65, 57, 55] }
};
function setSong(n, trans = 0) { const s = SONGS[n] || null; if (s === song && trans === songTrans) return; song = s; songTrans = trans; step = 0; if (AC) nextT = AC.currentTime + 0.08; }
function sched() {
  if (!AC || !song) return;
  const spb = 60 / song.bpm / 2;
  if (nextT < AC.currentTime) nextT = AC.currentTime + 0.02;
  while (nextT < AC.currentTime + 0.12) {
    const i = step % song.lead.length, l = song.lead[i], b = song.bass[i % song.bass.length];
    if (l) { tone(mtof(l + songTrans), nextT, spb * 0.9, 'square', 0.022); tone(mtof(l + songTrans + 12), nextT, spb * 0.5, 'triangle', 0.012); }
    if (b) tone(mtof(b + songTrans), nextT, spb * 0.95, 'triangle', 0.1);
    if (song.pad && i % 8 === 0) { const p = song.pad[(i / 8) % song.pad.length]; [0, 4, 7].forEach(o => tone(mtof(p + o + songTrans), nextT, spb * 7.5, 'sine', 0.018)); }
    if (song.drum) { const d = song.drum[i % song.drum.length]; if (d === 1) tone(110, nextT, 0.12, 'sine', 0.12, 45); if (d === 2) noise(nextT, 0.07, 0.06, 1800); }
    nextT += spb; step++;
  }
}
