// One house over one day: what is switched on, who is home, and the single line its meter sees.
import { KERB, C, rgb } from './world.js';
import { used, calm } from '../scenes/kit.js';
import { sound } from '../sound.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const span = (h, a, b, e = .025) => clamp((h - a) / e) * clamp((b - h) / e);

/* ---------- the day, in kilowatts ---------- */
export const KW = { fridge: .15, lights: .25, washer: .5, scooter: .75, ac: 1.5, geyser: 2, solar: -2.6 };
const COL = { fridge: '#5aa0c8', lights: '#f2a51f', washer: '#5fbf9f', scooter: '#8a5bb0', ac: '#2f6fb5', geyser: '#e4573d', solar: '#ffd15c' };
const NAME = { fridge: 'Fridge', lights: 'Lights and TV', washer: 'Washing', scooter: 'Scooter', ac: 'AC', geyser: 'Geyser', solar: 'Solar' };
export function usage(h) {
  h = ((h % 24) + 24) % 24; const f = (h * 1.35) % 1, n = h > 12 ? h - 22 : h + 2, c = ((n - .7) * 1.7 + 1.62) % 1;
  return { fridge: .35 + .65 * span(f, .02, .52, .03), lights: Math.max(span(h, 5.95, 7.6) * .4, span(h, 18.62, 21.98)), washer: span(h, 8.02, 8.95) * (.62 + .28 * Math.sin(h * 95) + .10 * Math.sin(h * 31)), scooter: h > 19.3 && h < 21.95 ? clamp((h - 19.3) / .03) * (h < 21.1 ? 1 : Math.exp(-(h - 21.1) * 3.4)) : 0,
    ac: h >= 22 || h < 4.6 ? (n < .7 ? span(n, 0, .7) : span(c, .05, .62, .04) * (h < 4.55 || h > 12 ? 1 : 0)) : 0, geyser: Math.max(span(h, 6.45, 6.85), span(h, 20.5, 20.72)), solar: h > 6.6 && h < 18 ? Math.pow(Math.sin((h - 6.6) / 11.4 * Math.PI), 1.8) : 0 };
}
const net = (u) => { let s = 0; for (const k in KW) s += u[k] * KW[k]; return s; };

/* ---------- who is where ---------- */
const bed = [1.42, .40], hall = [1.05, 1.24], tub = [.33, .46], wd = [.70, .80], we = [.70, .98], cook = [.50, 1.34], sofa = [1.50, 1.40], dr = [1.0, 1.68], out = [1.0, 1.98], ride = [1.66, 2.14];
const DAY = [[0, bed, 2], [6.18, bed, 2], [6.24, [1.42, .78], 0], [6.30, [1.40, .98], 0], [6.36, we, 0], [6.40, wd, 0], [6.45, tub, 0], [6.86, tub, 0], [6.91, wd, 0], [6.96, we, 0], [7.04, cook, 0], [7.82, cook, 0], [7.95, [.80, 1.46], 0], [8.12, [.80, 1.46], 0], [8.22, hall, 0], [8.32, sofa, 1], [9.02, sofa, 1], [9.08, hall, 0], [9.14, dr, 0], [9.2, out, 0], [9.32, ride, 0], [9.34, ride, 9], [18.42, ride, 9], [18.44, ride, 0], [18.54, out, 0], [18.6, dr, 0], [18.7, hall, 0], [18.8, sofa, 1], [20.36, sofa, 1], [20.4, hall, 0], [20.44, we, 0], [20.47, wd, 0], [20.5, tub, 0], [20.73, tub, 0], [20.77, wd, 0], [20.81, we, 0], [20.9, cook, 0], [21.2, cook, 0], [21.3, hall, 0], [21.38, sofa, 1], [21.86, sofa, 1], [21.92, [1.40, .98], 0], [21.97, [1.42, .78], 0], [22.02, bed, 2], [24.01, bed, 2]];
const at = (h) => { let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] <= h) i++; const [a, p, s] = DAY[i], [b, q, r] = DAY[i + 1], k = clamp((h - a) / (b - a)); return { x: mix(p[0], q[0], k), z: mix(p[1], q[1], k), pose: s === r ? s : s === 9 || r === 9 ? 9 : 0, walk: p === q ? 0 : 1 }; };

const X = 5.6, Z = 10.6, Y = KERB, col = (h) => rgb(h), WHITE = col('#fbfaf5'), INK = col('#1b2629'), STEEL = col('#cfd8dc');
export const TAGS = { geyser: [.24, .72, .16], ac: [1.52, .74, .10], washer: [.52, .46, 1.56], lights: [1.46, .52, 1.10], fridge: [.23, .72, 1.09], scooter: [1.68, .40, 2.14], solar: [2.14, .44, 1.56] };

export function home(put, person) {
  return { hour: 6.0, lid: false, w: usage(6), fire: 0,
    draw(T, dt, S) {
      const u = this.w = usage(this.hour), h = this.hour, W = net(u); if (S.focus !== 'bidgely' && S.open < .03) return;
      const box = (x, y, z, w, hh, l, c, e = 0) => put.box(X + x, Y + y, Z + z, w, hh, l, 0, c, e), glow = (x, y, z, s, c) => put.glow(X + x, Y + y, Z + z, s, c), ball = (x, y, z, r, c, e = 0, ry = r) => put.ball(X + x, Y + y, Z + z, r, ry, r, c, e);
      const p = at(h), night = S.night, see = S.open > .03;
      if (see) {
        // bathroom: a geyser that glows, a shower, steam
        put.cyl(X + .24, Y + .40, Z + .15, .085, .26, .085, [mix(.98, .95, u.geyser), mix(.98, .42, u.geyser), mix(.96, .30, u.geyser)]); box(.24, .37, .15, .05, .03, .05, INK); if (u.geyser > .05) { glow(.24, .53, .26, .5, [.5 * u.geyser, .16 * u.geyser, .08 * u.geyser]); for (let i = 0; i < 16; i++) { const k = (T * 2.2 + i / 16) % 1; ball(.33 + (i % 4 - 1.5) * .035, .46 * (1 - k) + .02, .42 + (i % 3 - 1) * .03, .009, col('#a9e2f5'), 8, .022); } for (let i = 0; i < 6; i++) { const k = (T * .4 + i / 6) % 1, r = (.03 + k * .06) * u.geyser * (1 - k * .5); ball(.34 + Math.sin(T * 1.5 + i * 2) * .06, .26 + k * .5, .46, r, WHITE, 8); } }
        // bedroom: the AC breathes cold air only while its compressor runs
        box(1.52, .56, .10, .38, .12, .09, WHITE); box(1.52, .565, .147, .32, .02, .004, u.ac > .4 ? col('#46c8ff') : STEEL, u.ac > .4 ? 3 : 0); if (u.ac > .05) for (let i = 0; i < 20; i++) { const k = (T * .8 + i / 20) % 1; ball(1.37 + (i % 5) * .075 + Math.sin(k * 7 + i) * .02, .56 - k * .34, .17 + k * .50, .015 * u.ac * (1.2 - k), col('#7fd4f2'), 8); }
        // washing machine and kitchen
        const j = u.washer > .1 ? Math.sin(T * 60) * .006 : 0; box(.52 + j, 0, 1.56, .24, .27, .20, WHITE); put.cyl(X + .52 + j, Y + .272, Z + 1.56, .078, .006, .078, u.washer > .1 ? col('#7fd4f2') : col('#5b7885')); if (u.washer > .1) for (let i = 0; i < 4; i++) { const a = T * 9 + i * 1.57; ball(.52 + Math.cos(a) * .045, .285, 1.56 + Math.sin(a) * .045, .017, col(['#e4573d', '#ffd15c', '#5aa0c8', '#c94f8a'][i]), 0, .008); }
        const cooking = p.pose === 0 && Math.hypot(p.x - cook[0], p.z - cook[1]) < .03; put.cyl(X + .18, Y + .245, Z + 1.36, .055, .05, .055, col('#8b9aa0')); if (cooking) { glow(.18, .26, 1.36, .22, [.15, .35, .8]); for (let i = 0; i < 4; i++) { const k = (T * .5 + i / 4) % 1; ball(.18 + Math.sin(T + i) * .02, .32 + k * .25, 1.36, .022 * (1 - k), WHITE, 8); } }
        box(.232, .02, 1.09, .004, .50, .20, u.fridge > .4 ? col('#eef4f5') : col('#dfe6e8')); box(.24, .30, 1.02, .01, .12, .015, INK); if (u.fridge > .4) glow(.25, .46, 1.16, .10, [.2, .6, .9]);
        // living room
        const L = u.lights, tv = L > .5 ? [.45 + .3 * Math.sin(T * 1.9), .6 + .25 * Math.sin(T * 1.3 + 2), .85] : [.08, .11, .12]; box(1.46, .15, 1.05, .42, .22, .025, INK); box(1.46, .165, 1.065, .39, .19, .004, tv, L > .5 ? 3 : 0); if (L > .5) put.disc(X + 1.46, Y + .03, Z + 1.24, .34, .20, 0, tv.map((v) => v * .30), 0);
        put.cyl(X + 1.90, Y, Z + 1.10, .012, .40, .012, INK); put.cyl(X + 1.90, Y + .36, Z + 1.10, .062, .09, .062, L > .3 ? col('#fff0c0') : STEEL, L > .3 ? 3 : 0); if (L > .05) { put.disc(X + 1.4, Y + .03, Z + 1.36, .75, .5, 0, [.40 * L, .28 * L, .11 * L], 0); put.disc(X + .5, Y + .03, Z + 1.36, .5, .42, 0, [.30 * L, .21 * L, .08 * L], 0); glow(1.90, .42, 1.10, .7, [.5 * L, .37 * L, .17 * L]); const q = L * (.25 + .75 * night); glow(1.45, .30, 1.34, 1.7, [.26 * q, .17 * q, .06 * q]); glow(.45, .34, 1.32, 1.4, [.24 * q, .16 * q, .06 * q]); }
        // the resident, and a cat that follows the sun
        if (p.pose === 2) { ball(1.42, .235, .235, .042, col('#a8734f')); ball(1.42, .245, .215, .044, col('#1f1a1a')); put.ball(X + 1.42, Y + .185, Z + .46, .10, .055 + .004 * Math.sin(T * 1.6), .19, col('#c94f8a')); for (let i = 0; i < 3; i++) { const k = (T * .3 + i / 3) % 1; ball(1.46 + k * .10, .32 + k * .26, .22, .016 * (1 - k) + .004, WHITE, 8); } }
        else if (p.pose !== 9) person(X + p.x, Y + (p.pose === 1 ? .06 : 0), Z + p.z, col('#c94f8a'), 0, S, { s: 1.22, dry: 1, hop: p.walk ? Math.abs(Math.sin(T * 9)) * .015 : 0 });
        const sun = h > 9.5 && h < 17, cx = sun ? .98 : 1.72, cz = sun ? 1.52 : 1.45, cy = sun ? .02 : .15, F = col('#f0a34a'); put.ball(X + cx, Y + cy + .04, Z + cz, .055, .042, .038, F); ball(cx - .05, cy + .075, cz, .030, F); ball(cx - .065, cy + .105, cz - .014, .010, F); ball(cx - .065, cy + .105, cz + .014, .010, F); ball(cx + .055 + Math.sin(T * 2) * .01, cy + .06 + Math.sin(T * 2) * .012, cz, .014, F, 0, .035);
      }
      // the scooter leaves at nine, comes home at half past six and charges until it is full
      { const away = h > 9.34 && h < 18.42, k = h >= 9.34 && h < 9.7 ? (h - 9.34) / .36 : h > 18.06 && h < 18.42 ? (18.42 - h) / .36 : 0, z = 2.14 + sm(k) * 1.3, s = k ? clamp((1 - k) * 4) : 1; if (!away || k) { const r = col('#e4573d'), q = (y, dz, w, hh, l, c) => put.box(X + 1.72, Y + y, Z + z + dz * s, w * s, hh * s, l * s, 0, c); put.disc(X + 1.72, Y + .012, Z + z, .09 * s, .19 * s, 0, [0, 0, 0], .35); q(0, .11, .035, .085, .085, INK); q(0, -.11, .035, .085, .085, INK); q(.05, 0, .07, .035, .22, r); q(.08, -.07, .07, .08, .12, r); q(.16, -.06, .065, .02, .14, INK); q(.06, .11, .06, .15, .03, r); q(.21, .10, .15, .015, .015, INK); if (k) person(X + 1.72, Y + .10, Z + z - .05, col('#c94f8a'), 0, S, { s: 1.1 * s, dry: 1 }); }
        box(1.94, .22, 1.90, .07, .11, .05, WHITE); if (u.scooter > .03) { for (let i = 0; i < 6; i++) { const a = (T * .9 + i / 6) % 1; glow(mix(1.94, 1.76, a), .24 - Math.sin(a * 3.14) * .12, mix(1.92, 2.08, a), .09, [.55 * u.scooter, .35 * u.scooter, .8 * u.scooter]); } glow(1.94, .28, 1.94, .16, [.5, .3, .75]); } }
      // washing on the line, once it is washed
      { const a = sm((h - 8.95) / .12) * (1 - sm((h - 18.6) / .12)); if (a > .02) for (let i = 0; i < 5; i++) { const w = Math.sin(T * 1.7 + i) * .012; box(.14 + i * .145, .40 - .19 * a, 2.22 + w, .105, .19 * a, .012, col(['#ffd15c', '#e4573d', '#fbfaf5', '#5aa0c8', '#c94f8a'][i])); } }
      // solar: bright glints while the roof is on, and power running out to the street
      const flow = clamp(Math.abs(W) / 2.4), back = W < 0, cable = [[2.14, .40, 1.56], [3.15, .62, 2.45]], tint = back ? [1, .80, .25] : [.35, .85, 1]; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16; put.box(X + mix(cable[0][0], cable[1][0], a), Y + mix(cable[0][1], cable[1][1], a) - Math.sin(a * 3.14) * .07, Z + mix(cable[0][2], cable[1][2], a), .095, .008, .010, -.72, INK); }
      for (let i = 0; i < 8; i++) { let a = (T * (.12 + flow * .75) + i / 8) % 1; if (!back) a = 1 - a; glow(mix(cable[0][0], cable[1][0], a), mix(cable[0][1], cable[1][1], a) - Math.sin(a * 3.14) * .07 + .005, mix(cable[0][2], cable[1][2], a), .11 + flow * .05, tint.map((v) => v * (.35 + flow * .75))); }
      // the meter itself
      box(2.14, 0, 1.56, .04, .16, .04, INK); box(2.14, .14, 1.56, .15, .24, .09, WHITE); box(2.14, .25, 1.607, .11, .085, .004, back ? col('#ffe08a') : col('#9fe8ff'), 3); glow(2.14, .29, 1.62, .20 + flow * .16, tint.map((v) => v * .5)); if (Math.sin(T * (2 + flow * 16)) > 0) glow(2.18, .185, 1.62, .09, [1, .25, .2]);
    } };
}

/* ---------- the card: one line, a day to drag through, and a guessing game ---------- */
const ROUNDS = [
  { a: 6.05, b: 7.25, t: 6.65, k: 'geyser', q: 'Early morning, one tall square block. What is it?', o: ['TV', 'Geyser', 'Scooter'], c: 'The geyser. Two kilowatts, straight up and straight down. That\'s what heating water looks like.' },
  { a: 22.3, b: 28.4, t: 24.95, k: 'ac', q: 'Middle of the night. On, off, on, off. What is it?', o: ['AC', 'Washing', 'Geyser'], c: 'The AC. Its compressor rests each time the room is cool enough.' },
  { a: 6.2, b: 18.6, t: 12.3, k: 'solar', q: 'All day long, and the line dips below zero. What is it?', o: ['Power cut', 'Fridge', 'Solar'], c: 'The panels on the roof. No switch makes a curve that smooth. That\'s the sun.' },
  { a: 18.2, b: 21.98, t: 19.9, k: 'scooter', bars: 1, q: 'Harder: many meters only send a reading every 15 minutes. What\'s the long flat part?', o: ['Scooter', 'Geyser', 'AC'], c: 'The scooter. A battery charges at a steady rate, then tails off as it fills. The spike in the middle was a shower.' }];
const STORY = [[4.6, 'Asleep. The AC cuts in and out to hold the temperature.'], [6.2, 'Still asleep. Only the fridge is working.'], [6.95, 'Shower time. The tall block is the geyser.'], [8, 'Breakfast, and the sun reaches the roof.'], [9, 'Washing. The line wobbles as the drum turns.'], [9.5, 'Off to work.'], [16.6, 'Nobody home. The roof makes more than the house uses, so the line goes below zero.'], [18.4, 'The sun is going, and the free power with it.'], [19.3, 'Home. Lights and TV on.'], [20.45, 'The scooter is charging. It stays flat for hours.'], [20.8, 'Evening shower, on top of the scooter.'], [22, 'The battery is nearly full, so the charging tails off.'], [24.1, 'Bed. The AC comes on.']];
const clock = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440, a = Math.floor(m / 60); return `${a % 12 || 12}:${String(m % 60).padStart(2, '0')} ${a < 12 ? 'am' : 'pm'}`; };

export function homeCard(el, city) {
  const $ = (s) => el.querySelector(s), H = city.life.home, cv = $('canvas'), x = cv.getContext('2d'), range = $('input'), time = $('.when'), kw = $('.kw'), tell = $('.tell'), split = $('.split'), play = $('.play'), day = $('.day'), quiz = $('.quiz'), q = $('.q'), opts = [...el.querySelectorAll('.opts button')], next = $('.next'), begin = $('.begin'), scrub = $('.scrub'), tags = document.querySelector('.tags');
  const chip = {}; for (const k in TAGS) { const t = document.createElement('span'); t.style.setProperty('--c', COL[k]); t.textContent = NAME[k]; tags.append(t); chip[k] = t; }
  let run = !city.frozen, colour = false, mode = 'day', r = 0, score = 0, right = false, told = false, last = 0, win = [0, 24], drawn = 0, arrived = 0; const full = Array.from({ length: 481 }, (_, i) => usage(Math.min(23.999, i / 20)));
  const words = (h) => STORY.find(([b]) => h < b)[1];
  function plot() {
    const W = cv.clientWidth, G = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(G * d)) { cv.width = Math.round(W * d); cv.height = Math.round(G * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, G);
    const [a, b] = win, foot = 22, lo = mode === 'quiz' && ROUNDS[r].k !== 'solar' ? -.2 : -2.6, hi = mode === 'quiz' && r < 2 ? 2.7 : 3.35, PX = (h) => (h - a) / (b - a) * W, PY = (v) => 6 + (hi - v) / (hi - lo) * (G - foot - 6), n = 480, bars = mode === 'quiz' && ROUNDS[r].bars; const s = mode === 'day' ? full : Array.from({ length: n + 1 }, (_, i) => usage(a + (b - a) * i / n));
    x.font = '600 13px Schibsted, sans-serif'; x.fillStyle = '#44606a'; x.textBaseline = 'alphabetic'; const ticks = mode === 'day' ? [[6, '6 am'], [12, 'noon'], [18, '6 pm']] : [[a, clock(a)], [b, clock(b)]]; ticks.forEach(([h, t]) => { x.textAlign = mode === 'day' ? 'center' : h === a ? 'left' : 'right'; x.fillText(t, PX(h), G - 4); if (mode === 'day') { x.fillStyle = '#dbe5e6'; x.fillRect(PX(h), 6, 1.5, G - foot - 6); x.fillStyle = '#44606a'; } });
    const show = colour || (mode === 'quiz' && told), upto = clamp((H.hour < a - .01 ? H.hour + 24 : H.hour), a, b), end = mode === 'day' ? upto : a + (b - a) * drawn;
    const cut = (to) => { x.save(); x.beginPath(); x.rect(0, 0, PX(to), G); x.clip(); };
    if (show) { cut(mode === 'day' ? b : end); let base = s.map(() => 0); for (const k of ['fridge', 'lights', 'washer', 'scooter', 'ac', 'geyser']) { const top = s.map((u, i) => base[i] + u[k] * KW[k]); x.globalAlpha = mode === 'quiz' && k !== ROUNDS[r].k ? .22 : 1; x.fillStyle = COL[k]; x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(i / n * W, PY(top[i])); for (let i = n; i >= 0; i--) x.lineTo(i / n * W, PY(base[i])); x.fill(); base = top; } x.globalAlpha = mode === 'quiz' && ROUNDS[r].k !== 'solar' ? .22 : 1; x.fillStyle = COL.solar; x.beginPath(); x.moveTo(0, PY(0)); for (let i = 0; i <= n; i++) x.lineTo(i / n * W, PY(s[i].solar * KW.solar)); x.lineTo(W, PY(0)); x.fill(); x.globalAlpha = 1; x.restore(); }
    x.fillStyle = '#7d959c'; x.fillRect(0, PY(0) - .75, W, 1.5);
    const line = () => { x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(i / n * W, PY(net(s[i]))); }; x.lineJoin = 'round';
    if (bars) { const m = Math.round((b - a) * 4); cut(end); for (let i = 0; i < m; i++) { let v = 0; for (let j = 0; j < 15; j++) v += net(usage(a + (i + (j + .5) / 15) / 4)) / 15; const X0 = i / m * W; x.fillStyle = '#14262e'; x.globalAlpha = told ? .35 : 1; x.fillRect(X0 + 1.5, PY(Math.max(v, 0)), W / m - 3, Math.abs(PY(v) - PY(0))); } x.globalAlpha = 1; x.restore(); }
    else { if (mode === 'day') { x.strokeStyle = show ? 'rgba(20,38,46,.35)' : '#b4c6c9'; x.lineWidth = 2; line(); x.stroke(); } cut(end); x.strokeStyle = '#14262e'; x.lineWidth = 2.6; line(); x.stroke(); x.restore(); }
    if (mode === 'day') { const v = net(usage(H.hour)), X0 = PX(H.hour); x.fillStyle = '#14262e'; x.fillRect(X0 - 1, 6, 2, G - foot - 6); x.beginPath(); x.arc(X0, PY(v), 8, 0, 7); x.fill(); x.fillStyle = '#ffd15c'; x.beginPath(); x.arc(X0, PY(v), 4.5, 0, 7); x.fill(); }
  }
  const read = (loud) => { const v = net(H.w = usage(H.hour)), t = `${v < -.04 ? '−' : ''}${Math.abs(v).toFixed(1)} kW`; time.textContent = clock(H.hour); kw.textContent = t; kw.classList.toggle('back', v < -.04); if (mode === 'day') { range.value = H.hour; range.setAttribute('aria-valuetext', `${clock(H.hour)}, ${t.replace('−', 'minus ')}`); const w = words(H.hour); if (tell.textContent !== w) tell.textContent = w; } city.time('bidgely', H.hour); if (loud || city.frozen) city.poke(); };
  const set = (h, loud) => { H.hour = clamp(h, 0, 23.99); read(loud); plot(); };
  const playing = (v) => { run = v && !city.frozen; play.setAttribute('aria-pressed', String(run)); play.setAttribute('aria-label', run ? 'Pause the day' : 'Play the day'); };
  play.addEventListener('click', () => { playing(!run); sound.tick(); }); if (city.frozen) play.hidden = true;
  range.addEventListener('input', () => { playing(false); set(+range.value, true); used('Read a smart meter'); });
  let drag = false; const from = (e) => { const b = cv.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 24, true); used('Read a smart meter'); };
  scrub.addEventListener('pointerdown', (e) => { if (mode !== 'day') return; drag = true; scrub.setPointerCapture(e.pointerId); playing(false); from(e); }); scrub.addEventListener('pointermove', (e) => drag && from(e)); for (const n of ['pointerup', 'pointercancel']) scrub.addEventListener(n, () => { drag = false; });
  split.addEventListener('click', () => { colour = !colour; split.setAttribute('aria-pressed', String(colour)); key.hidden = !colour; used('Read a smart meter'); sound.tick(); plot(); });

  // on a phone, slide the page so the house and the question are both in view
  const card = $('.board-card'), fit = () => { if (innerWidth >= 900) return; const c = card.getBoundingClientRect(), need = quiz.getBoundingClientRect().bottom - c.top + 18, top = Math.max(72, innerHeight - need); scrollTo({ top: scrollY + c.top - top, behavior: calm ? 'auto' : 'smooth' }); };
  const key = $('.legend'); for (const k of ['geyser', 'ac', 'scooter', 'lights', 'washer', 'fridge', 'solar']) { const s = document.createElement('span'); s.style.setProperty('--c', COL[k]); s.textContent = NAME[k]; key.append(s); }
  /* the game: the roof goes back on, and only the line is left */
  function round(k) { r = k; right = told = false; const R = ROUNDS[r]; win = [R.a, R.b]; drawn = city.frozen ? 1 : 0; H.lid = true; q.textContent = R.q; q.className = 'q'; opts.forEach((b, i) => { b.textContent = R.o[i]; b.disabled = false; b.className = 'chip'; }); next.classList.add('wait'); H.hour = R.a % 24; read(); if (city.frozen) city.settle(); plot(); }
  begin.addEventListener('click', () => { mode = 'quiz'; score = 0; day.hidden = true; quiz.hidden = false; el.classList.add('guessing'); range.disabled = true; sound.tone(150, .18, 'sine', .2, 70); used('Guessed from the line'); round(0); fit(); opts[0].focus({ preventScroll: true }); });
  opts.forEach((b, i) => b.addEventListener('click', () => { if (told) return; const R = ROUNDS[r], want = R.o.findIndex((o) => o === NAME[R.k]); right = i === want; score += right; told = true; drawn = 1; opts.forEach((c, j) => { c.disabled = true; c.className = 'chip' + (j === want ? ' yes' : j === i ? ' no' : ' off'); }); q.textContent = (right ? 'Yes. ' : 'Not quite. ') + R.c; next.textContent = r < 3 ? `Next one, ${3 - r} to go` : 'How did I do?'; next.classList.remove('wait'); H.hour = R.t % 24; H.lid = false; right ? sound.yes() : sound.bad(); read(true); if (city.frozen) city.settle(); plot(); }));
  next.addEventListener('click', () => { if (r < 3) return round(r + 1); mode = 'day'; win = [0, 24]; H.lid = false; el.classList.remove('guessing'); quiz.hidden = true; day.hidden = false; range.disabled = false; colour = true; key.hidden = false; split.setAttribute('aria-pressed', 'true'); set(18.7, true); tell.textContent = ''; $('.score').hidden = false; $('.score b').textContent = `${score} of 4`; begin.textContent = 'Guess again'; if (innerWidth < 900) { const b = begin.getBoundingClientRect().bottom + 20 - innerHeight; if (b > 0) scrollBy({ top: b, behavior: calm ? 'auto' : 'smooth' }); } playing(true); hold = performance.now() + 3500; sound.chime(); });
  let hold = 0; new ResizeObserver(plot).observe(cv);
  return {
    enter() { arrived = performance.now(); if (mode === 'day' && !city.frozen) { H.hour = 5.7; playing(true); } city.time('bidgely', H.hour); if (city.frozen) { set(20.6); city.settle(); } },
    leave() { for (const k in chip) chip[k].style.opacity = 0; if (mode === 'quiz') { mode = 'day'; win = [0, 24]; H.lid = false; el.classList.remove('guessing'); quiz.hidden = true; day.hidden = false; range.disabled = false; } },
    frame(S, screen, fly) {
      const dt = Math.min(.1, (S.now - (last || S.now)) / 1000); last = S.now; if (mode === 'day' && run && !fly && S.now - arrived > 1500 && S.now > hold) { const h = H.hour, v = (h > 5.8 && h < 9.7) || (h > 18 && h < 22.6) ? .42 : 1.25; H.hour = (h + dt * v) % 24; } else if (mode === 'quiz' && !told && !fly) { const R = ROUNDS[r]; if (S.open < .05) drawn = Math.min(1, drawn + dt / 3.6); H.hour = (R.a + (R.b - R.a) * drawn) % 24; }
      if (run || mode === 'quiz') { read(); plot(); }
      const only = mode === 'quiz' ? (told ? ROUNDS[r].k : '') : null; for (const k in chip) { const [a, b, c] = TAGS[k], on = !fly && S.open > .8 && (only === null ? H.w[k] > (k === 'solar' ? .18 : .3) && (k !== 'fridge' || colour) : k === only), [px, py] = screen(X + a, KERB + b, Z + c); chip[k].style.opacity = on ? 1 : 0; chip[k].style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`; }
    },
  };
}
