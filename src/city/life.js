// Everything that moves: traffic that stops at signals, people, the metro, and the five jobs.
import { KERB, C, rgb, rnd } from './world.js';
import { home as makeHome } from './home.js';
import { zintlr as makeZintlr } from './zintlr.js';
import { zigram as makeZigram } from './zigram.js';
import { datahash as makeDatahash } from './datahash.js';
const K = Object.fromEntries(Object.entries({ ...C, leaf: C.white, rust: C.white, black: '#1b2629', tyre: '#20282b', skin1: '#a8734f', skin2: '#7d5238', skin3: '#c08a62', hair: '#1f1a1a', green: '#2f9a5f', lime: '#4fd68a', red: '#ff5a47', amber: '#ffc53d', purple: '#7d3fa0', pave: '#a9b9b4' }).map(([k, v]) => [k, rgb(v)]));
const SKIN = [K.skin1, K.skin2, K.skin3], WEAR = ['#e4573d', '#ffd15c', '#3a8fd0', '#fbfaf5', '#c94f8a', '#2f9a5f', '#7d3fa0', '#f0906a', '#2b3f6b', '#5fc4b0'].map(rgb), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

export function life(put) {
  /* ---------- people ---------- */
  const person = (x, y, z, wear, i, S, o = {}) => { const s = o.s || 1, hop = o.hop || 0, Y = y + hop; put.disc(x, y + .004, z, .075 * s, .06 * s, 0, [0, 0, 0], .30); put.bod(x, Y, z, .046 * s, .165 * s, wear); put.ball(x, Y + .195 * s, z, .036 * s, .040 * s, .036 * s, SKIN[i % 3]); put.ball(x, Y + .207 * s, z, .038 * s, .035 * s, .038 * s, K.hair); if (S.rain > .35 && !o.dry) { const c = WEAR[(i * 7 + 3) % 10]; put.ball(x, Y + .275 * s, z, .125 * s * S.rain, .042 * s, .125 * s * S.rain, c); } };
  const walkers = Array.from({ length: 46 }, (_, i) => { const b = [[0, 0], [5, 0], [10, 0], [0, 5], [5, 5], [10, 5], [0, 10], [5, 10], [10, 10]][i % 9]; return { b, u: rnd(i + 9) * 15, v: (.16 + rnd(i + 70) * .13) * (i % 2 ? 1 : -1), wear: WEAR[i % 10], i, s: .92 + rnd(i) * .16 }; });
  const ring = (b, u) => { const L = 3.76, o = .12; u = ((u % (L * 4)) + L * 4) % (L * 4); const k = Math.floor(u / L), f = u - k * L; return k === 0 ? [b[0] + o + f, b[1] + o] : k === 1 ? [b[0] + o + L, b[1] + o + f] : k === 2 ? [b[0] + o + L - f, b[1] + o + L] : [b[0] + o, b[1] + o + L - f]; };

  /* ---------- traffic ---------- */
  const kinds = ['auto', 'car', 'auto', 'scooter', 'bus', 'auto', 'car', 'scooter'], LEN = { auto: .36, car: .46, bus: .92, scooter: .20 }, paint = ['#fbfaf5', '#e4573d', '#5aa0c8', '#cfd8dc', '#35566a', '#f0b23a'].map(rgb), lanes = [];
  for (const row of [0, 1]) for (const r of [4, 9]) for (const dir of [1, -1]) { const near = row ? dir > 0 : dir < 0; const n = 4 + (r === 4 ? 1 : 0), cars = Array.from({ length: n }, (_, i) => { const id = lanes.length * 6 + i, kind = kinds[(i * 3 + lanes.length) % 8]; return { u: i * 14.8 / n + rnd(id) * 1.2, v: .8, kind, col: paint[id % 6], top: .85 + rnd(id + 40) * .5, hop: -9, id }; }); lanes.push({ row, dir, at: r + (near ? .24 : .76), cars }); }
  const phase = (T) => { const p = (T / 9) % 1; return p < .42 ? 0 : p < .5 ? -1 : p < .92 ? 1 : -1; }; // which way may go: 1 along x, 0 along z, -1 nobody
  const part = (x, z, dir, row, y, ax, az, sx, h, sz, c, e) => { const fx = row ? dir : 0, fz = row ? 0 : dir, px = x + fx * ax + fz * az, pz = z + fz * ax - fx * az; put.box(px, y, pz, row ? sx : sz, h, row ? sz : sx, 0, c, e); return [px, pz]; };
  const vehicle = (m, l, x, z, k, S) => { const { dir, row } = l, y = .012 + m.jump, p = (...a) => part(x, z, dir, row, y + a[0], a[1] * k, a[2], a[3] * k, a[4], a[5], a[6], a[7]), L = LEN[m.kind]; put.disc(x, .004, z, (row ? L : .26) * .62 * k, (row ? .26 : L) * .62 * k, 0, [0, 0, 0], .42);
    if (m.kind === 'auto') { p(.02, 0, 0, .33, .08, .19, K.green); p(.02, .155, 0, .07, .13, .12, K.green); p(.10, -.02, 0, .22, .10, .17, K.black); p(.10, -.13, 0, .04, .10, .19, K.sun); p(.195, -.02, 0, .30, .035, .20, K.sun); p(.10, .10, 0, .02, .10, .16, K.glass, .3); p(-.01, .13, 0, .07, .05, .03, K.tyre); p(-.01, -.09, .09, .07, .05, .03, K.tyre); p(-.01, -.09, -.09, .07, .05, .03, K.tyre); }
    else if (m.kind === 'bus') { p(.03, 0, 0, .90, .10, .25, rgb('#2f7fc1')); p(.13, 0, 0, .88, .10, .245, K.glass, .25); p(.23, 0, 0, .90, .05, .25, K.white); p(.28, -.1, 0, .30, .025, .14, K.grey); for (const a of [-.28, .28]) for (const b of [-.11, .11]) p(-.01, a, b, .10, .07, .04, K.tyre); }
    else if (m.kind === 'car') { p(.02, 0, 0, .44, .075, .20, m.col); p(.095, -.03, 0, .25, .065, .175, K.glass, .6); p(.16, -.03, 0, .22, .012, .17, m.col); for (const a of [-.13, .13]) for (const b of [-.09, .09]) p(-.01, a, b, .08, .055, .03, K.tyre); }
    else { p(.03, 0, 0, .19, .05, .045, m.col); p(.06, .08, 0, .03, .09, .05, m.col); p(-.01, .07, 0, .06, .06, .02, K.tyre); p(-.01, -.07, 0, .06, .06, .02, K.tyre); const [a, b] = [x + (row ? dir * -.02 : 0), z + (row ? 0 : dir * -.02)]; put.bod(a, y + .07, b, .040, .12, m.col === K.white ? K.red : WEAR[m.id % 10]); put.ball(a, y + .215, b, .037, .037, .037, WEAR[(m.id * 3) % 10]); }
    if (S.night > .3) { const f = L / 2 + .02, fx = row ? dir : 0, fz = row ? 0 : dir; put.disc(x + fx * (f + .24), .008, z + fz * (f + .24), row ? .34 : .13, row ? .13 : .34, 0, [.55 * S.night, .46 * S.night, .26 * S.night], 0); put.glow(x + fx * f, .07, z + fz * f, .12, [.9 * S.night, .8 * S.night, .5 * S.night]); put.glow(x - fx * f, .07, z - fz * f, .09, [.7 * S.night, .10, .06]); } };
  function traffic(T, dt, S) {
    const ph = phase(T);
    for (const l of lanes) { const go = l.row ? ph === 1 : ph === 0; l.cars.sort((a, b) => a.u - b.u); const n = l.cars.length;
      l.cars.forEach((m, i) => { const nx = l.cars[(i + 1) % n], gap = ((nx.u - m.u + 14.8) % 14.8 || 14.8) - (LEN[m.kind] + LEN[nx.kind]) / 2; let want = m.top * Math.min(1, clamp((gap - .10) / .55)); if (!go) for (const s of [4, 9]) { const stop = (l.dir > 0 ? s - .42 : 14 - (s + 1.42)) + .4, d = stop - m.u - LEN[m.kind] / 2; if (d > -.12 && d < 1.0) want = Math.min(want, m.top * clamp((d - .02) / .7)); } m.v += (want - m.v) * Math.min(1, dt * (want < m.v ? 7 : 2.4)); });
      for (const m of l.cars) { m.u = (m.u + m.v * dt) % 14.8; const w = l.dir > 0 ? m.u - .4 : 14.4 - m.u, x = l.row ? w : l.at, z = l.row ? l.at : w, k = clamp(Math.min(m.u, 14.8 - m.u) / .5); m.x = x; m.z = z; const h = (S.now - m.hop) / 420; m.jump = h > 0 && h < 1 ? Math.sin(h * Math.PI) * .22 : 0; if (k > .02) vehicle(m, l, x, z, k, S); } }
    for (const a of [4, 9]) for (const b of [4, 9]) for (const [x, z, row] of [[a - .08, b + 1.08, 1], [a + 1.08, b - .08, 1], [a - .08, b - .08, 0], [a + 1.08, b + 1.08, 0]]) { put.box(x, KERB, z, .025, .44, .025, 0, K.dark); put.box(x, KERB + .40, z, .06, .13, .06, 0, K.black); const g = ph === row, y = KERB + (g ? .43 : .49), c = g ? K.lime : K.red; put.ball(x + .012, y, z + .022, .022, .022, .022, c, 3); put.glow(x + .02, y, z + .03, .16 + .14 * S.night, c.map((v) => v * (.25 + .45 * S.night))); }
  }

  /* ---------- the metro ---------- */
  let train = 3; const metro = (T, dt, S) => { train += dt * 2.3; const L = 14.8 + 16, h = (train % L) - 5; for (let i = 0; i < 4; i++) { const x = h - i * 1.06, k = clamp(Math.min(x + .9, 14.9 - x) / .5); if (k < .02) continue; const y = KERB + 1.16 * .72; put.box(x, y, 9.5, 1.0 * k, .30, .38, 0, K.white); put.box(x, y + .05, 9.5, 1.004 * k, .045, .386, 0, K.purple); put.box(x, y + .14, 9.5, .90 * k, .10, .388, 0, K.glass, .08); put.box(x, y + .30, 9.5, .84 * k, .025, .28, 0, K.grey); if (!i) { put.box(x + .505 * k, y + .13, 9.5, .02, .12, .30, 0, K.glass, .05); put.glow(x + .54, y + .07, 9.5, .26, [.7, .64, .45].map((v) => v * (.2 + S.night))); } } };

  const home = makeHome(put, person);

  const zin = makeZintlr(put, person); zin.lanes = lanes;

  const bank = makeZigram(put, person);

  const desk = makeDatahash(put, person);

  /* ---------- Media.net: two hoardings, one race ---------- */
  const ads = { t: 9, race() { this.t = 0; }, draw(T, dt, S) { this.t += dt; const a = clamp(this.t / 4), b = clamp(this.t / 3), fl = (x) => (x > 0 && x < .5 ? 1 - x * 2 : 0); S.ads.set([a, b, fl(this.t - 4), fl(this.t - 3)]); const n = S.night; if (n > .2) { put.glow(1.55, KERB + 2.7 * .72, 7.5, 2.0, [.28 * n, .20 * n, .08 * n]); put.glow(2.55, KERB + 2.7 * .72, 6.45, 2.0, [.28 * n, .20 * n, .08 * n]); }
      if (S.focus === 'medianet') { const u = this.t; if (u > 3 && u < 4.4) burst(2.5, 2.2, 6.45, u - 3); if (u > 4 && u < 5.4) burst(1.55, 2.2, 7.4, u - 4); } } };
  const burst = (x, y, z, u) => { for (let i = 0; i < 16; i++) { const a = i * .393, r = u * .95; put.glow(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8 - u * u * .4, z + .1, .16 * (1 - u / 1.4), [1, .78, .3].map((v) => v * (1 - u / 1.4))); } };

  /* ---------- the tea stall, fairy lights and fireworks ---------- */
  const tea = { draw(T, dt, S) { const f = S.focus === 'tea', n = S.night; for (const [x, z, i] of [[8.95, 10.55, 2], [9.0 - .02, 11.05, 5], [8.25, 11.52, 7], [8.62, 11.62, 4], [8.05, 11.40, 0]]) person(Math.min(x, 8.86), KERB, z, WEAR[i], i, S, { s: 1.1, hop: Math.max(0, Math.sin(T * 1.7 + i * 2)) * .012 }); person(8.36, KERB + .02, 10.46, WEAR[3], 8, S, { s: 1.12, dry: 1 }); for (let i = 0; i < 5; i++) { const u = (T * .4 + i / 5) % 1, r = .022 + u * .05; put.ball(8.25 + Math.sin(T * 1.4 + i * 3) * .03, KERB + .46 + u * .20, 10.62, r * (1 - u * .7), r * (1 - u * .7), r * (1 - u * .7), K.white, 8); }
      const cols = [[1, .55, .25], [1, .8, .3], [.4, .8, 1], [.6, 1, .6], [1, .5, .7]]; for (const [a, b] of [[[7.95, .74, 11.24], [8.42, .62, 12.42]], [[8.85, .74, 11.24], [8.42, .62, 12.42]]]) for (let i = 0; i <= 11; i++) { const u = i / 11, x = mix(a[0], b[0], u), y = mix(a[1], b[1], u) - Math.sin(u * 3.14) * .16, z = mix(a[2], b[2], u), c = cols[i % 5], k = (.25 + .75 * n) * (.65 + .35 * Math.sin(T * 3 + i * 1.7)); put.ball(x, y, z, .016, .02, .016, c, 3); put.glow(x, y, z, .22, c.map((v) => v * k * .6)); } if (n > .2) { put.glow(8.62, KERB + .40, 11.30, 1.3, [.30 * n, .20 * n, .07 * n]); put.disc(8.4, KERB + .01, 11.4, .9, .7, 0, [.34 * n, .22 * n, .08 * n], 0); } } };
  const shells = []; let volley = -99; const sky = { fire(now, k = 9) { for (let i = 0; i < k; i++) shells.push({ t: now + i * 420 + rnd(now + i) * 300, x: 1.5 + rnd(now * .7 + i) * 11, z: 1.5 + rnd(now * .3 + i * 2) * 11, y: 5.0 + rnd(i * 3 + now) * 2.4, c: [[1, .55, .25], [1, .82, .35], [.45, .8, 1], [.65, 1, .6], [1, .5, .75], [.8, .65, 1]][i % 6], n: 54, k: 1.5 + rnd(i + now * .1) * .9 }); volley = now; }, draw(now, zoom) { const px = 1 / zoom; for (let i = shells.length - 1; i >= 0; i--) { const s = shells[i], u = (now - s.t) / 1000; if (u < 0) continue;
      if (u < .8) { const e = 1 - (1 - u / .8) ** 2; for (let j = 0; j < 8; j++) put.glow(s.x, Math.max(0, s.y * e - j * .16), s.z, (15 - j * 1.4) * px, [1, .85, .6].map((v) => v * (1 - j / 8))); continue; }
      if (!s.b) { s.b = 1; sky.on?.(); } const v = u - .8; if (v > 2.2) { shells.splice(i, 1); continue; } const f = Math.min(1, (1 - v / 2.2) * 1.5), r = s.k * (1 - Math.exp(-v * 2.6)); if (v < .3) put.glow(s.x, s.y, s.z, 7, s.c.map((q) => q * .55 * (1 - v / .3)));
      for (let j = 0; j < s.n; j++) { const h = Math.acos(1 - 2 * (j + .5) / s.n), g = j * 2.39996, tw = v > 1.1 ? .55 + .45 * Math.sin(now * .035 + j * 5) : 1; for (let q = 0; q < 4; q++) { const w = Math.max(0, v - q * .055), rr = s.k * (1 - Math.exp(-w * 2.6)), c = q ? s.c : mixc(s.c, [1, 1, 1], .22), m = f * tw * (1 - q * .22) * 1.15; put.glow(s.x + Math.sin(h) * Math.cos(g) * rr, s.y + Math.cos(h) * rr - w * w * .34, s.z + Math.sin(h) * Math.sin(g) * rr, (12 - q * 2) * px, [c[0] * m, c[1] * m, c[2] * m]); } } } } };

  /* ---------- clouds, fountain, tower lamp ---------- */
  const extras = (T, S) => { for (let i = 0; i < 3; i++) { const x = ((T * .10 + i * 7) % 24) - 8, z = -4.5 - i * 1.3, y = 4.4 + i * .8, c = mixc(K.white, S.light.mid, .45 + .25 * S.night); [[0, 0, 0, .62], [.62, -.08, .1, .46], [-.60, -.1, .1, .42], [.22, .26, 0, .42], [-1.0, -.2, 0, .26]].forEach(([a, b, d, r]) => put.ball(x + a, y + b, z + d, r, r * .62, r, c, 8)); }
    for (let i = 0; i < 30; i++) { const u = (T * .7 + i / 30) % 1, a = i * 2.4, r = u * .36; put.ball(7.95 + Math.cos(a) * r, KERB + .16 + u * 1.15 - u * u * 1.32, 7.75 + Math.sin(a) * r, .015, .02, .015, rgb('#d8f4fa'), 8); }
    put.glow(1.6, KERB + 4.75 * .72, 1.5, .7, [.9, .25, .2].map((v) => v * (Math.sin(T * 3) > .3 ? .8 : .1))); };

  return { home, zintlr: zin, bank, desk, ads, tea, sky, lanes,
    honk(m, now) { m.hop = now; },
    step(T, dt, S) { traffic(T, dt, S); metro(T, dt, S); for (const w of walkers) { w.u += w.v * dt; const [x, z] = ring(w.b, w.u); person(x, KERB, z, w.wear, w.i, S, { s: w.s, hop: Math.abs(Math.sin(T * 7 + w.i)) * .012 }); } extras(T, S); home.draw(T, dt, S); zin.draw(T, dt, S); bank.draw(T, dt, S); desk.draw(T, dt, S); ads.draw(T, dt, S); tea.draw(T, dt, S); sky.draw(S.now, S.cam.zoom); } };
}
