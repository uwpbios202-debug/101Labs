/* The celebration for finding every gamete (Stephen, 12/30/2026: "balloons, confetti, fireworks with the sound effects").
 * PARTY.go(1) confetti, go(2) + balloons, go(3) + fireworks. PARTY.stop(). PARTY.sound(on) keeps the choice. The sounds are made here, there are no files.
 * It never blocks a tap, it ends by itself, and with "reduce motion" on nothing moves (the sound stays). */
(function () {
'use strict';
var COLORS = ['#FFD100', '#e4453a', '#2e9e5b', '#2f7de1', '#8a5cc7', '#ff8a1f', '#ff6fae'], KEY = 'party.sound', ctx, out, an, cv, g, raf = 0, bits = [], fresh = [], plan = [], t0 = 0, last = 0;
function on() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(l) { return l[Math.floor(Math.random() * l.length)]; }
// ---- sounds ----
function audio() {
  if (!on()) return null; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  if (!ctx) { ctx = new A(); out = ctx.createGain(); var lim = ctx.createDynamicsCompressor(); an = ctx.createAnalyser(); out.gain.value = .5; out.connect(lim); lim.connect(an); an.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume().catch(function () {}); out.gain.value = .5; return ctx;
}
function env(peak, at, up, down) { var v = ctx.createGain(); v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(peak, at + up); v.gain.exponentialRampToValueAtTime(.0001, at + up + down); v.connect(out); return v; }
function tone(type, f1, f2, at, len, peak) { var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f1, at); o.frequency.exponentialRampToValueAtTime(f2, at + len); o.connect(env(peak, at, .02, len)); o.start(at); o.stop(at + len + .1); }
function noise(at, len, peak, kind, freq) {
  var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), i, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; f.type = kind; f.frequency.value = freq; s.connect(f); f.connect(env(peak, at, .005, len)); s.start(at);
}
function fanfare() { if (!audio()) return; var a = ctx.currentTime + .03; [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, f, a + i * .13, i === 3 ? .8 : .22, .35); }); }
function whistle(len) { if (audio()) tone('sine', 500, 2100, ctx.currentTime, len, .12); }
function boom() { if (!audio()) return; var a = ctx.currentTime; tone('sine', 130, 38, a, .6, .8); noise(a, .7, .6, 'lowpass', 700); for (var i = 0; i < 16; i++) noise(a + .25 + Math.random() * .9, .03, .22, 'highpass', 2500); }
function pop() { if (audio()) noise(ctx.currentTime, .08, .35, 'bandpass', 1200); }
// ---- what flies ----
function confetti(n) { for (var i = 0; i < n; i++) bits.push({ k: 'c', x: rnd(0, innerWidth), y: rnd(-innerHeight * .5, -10), vx: rnd(-30, 30), vy: rnd(110, 230), r: rnd(0, 6), vr: rnd(-6, 6), w: rnd(6, 11), h: rnd(4, 7), c: pick(COLORS), life: 9 }); }
function balloon() { bits.push({ k: 'b', x: rnd(.05, .95) * innerWidth, y: innerHeight + 50, vx: 0, vy: -rnd(110, 190), s: rnd(17, 26), p: rnd(0, 6), c: pick(COLORS), life: 12 }); }
function rocket(x, y) { var up = 1; bits.push({ k: 'r', x: x, y: innerHeight, x1: x, y0: innerHeight, y1: y, t: 0, up: up, c: pick(COLORS), life: up }); whistle(up); }
function burst(x, y) { var c = pick(COLORS), c2 = pick(COLORS), n = 70, i, a, v; boom(); for (i = 0; i < n; i++) { a = i / n * 6.283; v = rnd(60, 250); fresh.push({ k: 's', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 3 ? c : c2, life: rnd(.9, 1.7), full: 1.7 }); } }
function draw(b) {
  g.globalAlpha = b.k === 's' ? Math.max(0, Math.min(1, b.life / b.full * 1.4)) : 1; g.fillStyle = g.strokeStyle = b.c;
  if (b.k === 'c') { g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.r * 1.7)) + 1); g.restore(); }
  else if (b.k === 'b') { var x = b.x + Math.sin(b.p) * 10; g.beginPath(); g.ellipse(x, b.y, b.s, b.s * 1.22, 0, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(x, b.y + b.s * 1.18); g.lineTo(x - 4, b.y + b.s * 1.4); g.lineTo(x + 4, b.y + b.s * 1.4); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, b.y + b.s * 1.4); g.quadraticCurveTo(x + Math.sin(b.p * 2) * 8, b.y + b.s * 2.2, x, b.y + b.s * 3); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - b.s * .35, b.y - b.s * .45, b.s * .16, b.s * .3, .5, 0, 6.283); g.fill(); }
  else if (b.k === 'r') { g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + 26); g.stroke(); g.beginPath(); g.arc(b.x, b.y, 3.5, 0, 6.283); g.fill(); }
  else { g.lineWidth = 2.6; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .05, b.y - b.vy * .05); g.stroke(); }
}
function step(now) {
  var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t0 += dt;
  while (plan.length && plan[0][0] <= t0) plan.shift()[1]();
  g.setTransform(devicePixelRatio || 1, 0, 0, devicePixelRatio || 1, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  var next = []; bits.forEach(function (b) {
    b.life -= dt;
    if (b.k === 'r') { b.t += dt; var q = Math.min(1, b.t / b.up); b.y = b.y0 + (b.y1 - b.y0) * (1 - (1 - q) * (1 - q)); if (q >= 1) { burst(b.x, b.y); return; } }
    else { b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 's') { b.vy += 110 * dt; b.vx *= 1 - 1.3 * dt; b.vy *= 1 - 1.3 * dt; } else if (b.k === 'c') { b.r += b.vr * dt; } else b.p += 2 * dt; }
    if (b.life > 0 && !(b.k === 'c' && b.y > innerHeight + 20) && !(b.k === 'b' && b.y < -90)) next.push(b);
  });
  bits = next.concat(fresh); fresh = []; bits.forEach(draw); g.globalAlpha = 1;
  if (plan.length || bits.length) raf = requestAnimationFrame(step); else clear();
}
function clear() { cancelAnimationFrame(raf); raf = 0; bits = []; fresh = []; plan = []; if (cv) cv.remove(); cv = null; }
function stop() { clear(); if (out) out.gain.setTargetAtTime(0, ctx.currentTime, .05); }
function go(level) {
  clear(); fanfare(); if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { if (level > 2) setTimeout(boom, 700); return; }
  cv = document.createElement('canvas'); cv.id = 'party'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'; cv.width = innerWidth * (devicePixelRatio || 1); cv.height = innerHeight * (devicePixelRatio || 1); document.body.appendChild(cv); g = cv.getContext('2d');
  t0 = 0; last = performance.now(); var i; plan = [[0, function () { confetti(level > 2 ? 170 : 110); pop(); }]];
  if (level > 1) for (i = 0; i < (level > 2 ? 16 : 9); i++) plan.push([.2 + i * .28, balloon]);
  if (level > 2) [[.5, .25, .3], [1.2, .72, .22], [1.9, .48, .35], [2.7, .15, .25], [3.1, .85, .3], [4, .35, .2], [4.3, .62, .28], [5.1, .2, .3], [5.3, .5, .18], [5.5, .8, .3]].forEach(function (r) { plan.push([r[0], function () { rocket(r[1] * innerWidth, r[2] * innerHeight); }]); });
  plan.sort(function (a, b) { return a[0] - b[0]; }); raf = requestAnimationFrame(step);
}
function sound(v) { if (v !== undefined) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) { /* private window: only now */ } if (!v && out) out.gain.value = 0; } return on(); }
function level() { if (!an) return 0; var d = new Float32Array(an.fftSize), m = 0; an.getFloatTimeDomainData(d); d.forEach(function (x) { m = Math.max(m, Math.abs(x)); }); return m; }
window.PARTY = { go: go, stop: stop, sound: sound, level: level, count: function () { var c = {}; bits.forEach(function (b) { c[b.k] = (c[b.k] || 0) + 1; }); return c; } };
})();
