// The city as one object: tell it where to look and what time it is.
import { renderer, probe, skyAt, css } from './draw.js';
import { life } from './life.js';
export { homeCard } from './home.js';
export { zintlrCard } from './zintlr.js';
export { zigramCard } from './zigram.js';
export { datahashCard } from './datahash.js';
export { medianetCard } from './medianet.js';
export { probe, skyAt, css };
const lerp = (a, b, k) => a + (b - a) * k, ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// target, how much of the city to fit (width, height), turn, tilt, hour, rain
export const SHOTS = {
  hero: { t: [7, 1.35, 7], w: 11, h: 14.3, yaw: 45, pitch: 30 },
  bidgely: { t: [6.72, .40, 11.66], w: 3.42, h: 3.15, yaw: 38, pitch: 47, hour: 5.7 },
  zintlr: { t: [2.3, 1.45, 3.1], w: 5.2, h: 5.6, yaw: 50, pitch: 32, hour: 10.2 },
  zigram: { t: [6.95, .5, 2.75], w: 3.6, h: 2.9, yaw: 34, pitch: 34, hour: 15, rain: 1 },
  datahash: { t: [11.62, .44, 5.92], w: 2.42, h: 1.56, yaw: 14, pitch: 32, hour: 19.7 },
  medianet: { t: [2.12, 1.34, 7.02], w: 3.7, h: 4.3, yaw: 45, pitch: 30, hour: 19.9 },
  tea: { t: [8.35, .42, 11.2], w: 2.7, h: 2.3, yaw: 48, pitch: 30, hour: 19.4 },
  sky: { t: [7, 3.6, 7], w: 12.5, h: 14, yaw: 45, pitch: 22, hour: 20 },
};
const BOX = { medianet: [.7, 5.6, 1.7, 1.7, 3.3], datahash: [10.4, 5.3, 2.4, 2.3, 1.6], zigram: [5.5, .5, 2.5, 2, 1.5], zintlr: [.8, .7, 1.6, 1.6, 3.4], bidgely: [5.6, 10.6, 2, 1.8, 1.4], tea: [8, 10.2, .9, 1.1, .9], clock: [6.3, 6.3, 1.1, 1.1, 3.0] };
export const PIN = { medianet: [1.55, 3.66, 6.45], datahash: [11.6, 1.75, 6.5], zigram: [6.75, 1.62, 1.6], zintlr: [1.6, 3.55, 1.5], bidgely: [6.6, 1.62, 11.5] };

export async function createCity(view, o) {
  const soft = o.kind === 'soft', R = await renderer(view, { soft, still: o.still }); if (!R) return null; const L = life(R.put);
  const S = { cam: { t: [7, .4, 7], zoom: 30, yaw: 45, pitch: 30, ax: 0, ay: 0 }, hour: 18, rain: 0, night: 0, groups: new Float32Array(64), real: 0, ads: new Float32Array(4), brand: new Float32Array(2), intro: 0, T: 6, focus: '', open: 0, en: .3, now: 0, light: skyAt(18, 0) }; for (let i = 0; i < 16; i++) S.groups[i * 4 + 1] = 1;
  let frozen = o.still || soft, on = false, raf = 0, last = 0, scale = 1, slow = 0, good = 0, tries = 0, rate = 1, want = 1, W = 1, H = 1, shot = 'hero', fly = null, turn = 0, spin = 0, drag = false, hourOf = o.hour, lapse = 0, t0 = 0, queued = 0, Z = 1, Zt = 1, zx = 0, zy = 0; const bounce = {};
  const frame = (name) => { const s = SHOTS[name], a = o.area(name, W, H), z = Math.min(a.w / s.w, a.h / s.h); return { t: s.t, zoom: z, yaw: s.yaw, pitch: s.pitch, ax: a.x + a.w / 2, ay: a.y + a.h / 2 }; };
  const over = {}, goal = (name) => ({ hour: over[name] ?? SHOTS[name].hour ?? hourOf(), rain: SHOTS[name].rain || 0 });
  function size() { W = view.clientWidth; H = view.clientHeight; const cap = soft && !window.__poster ? 420000 : 2600000, d = Math.min(devicePixelRatio || 1, soft && !window.__poster ? 1 : 2) * scale, k = Math.sqrt(Math.min(1, cap / (W * H * d * d))); R.size(W, H, d * k); }
  const copy = (c) => ({ ...c, t: [...c.t] });
  function look(name, now, cut) { if (name === shot && !cut) return; Z = Zt = 1; const g = goal(name); fly = { from: copy(S.cam), h0: S.hour, r0: S.rain, t0: now, ms: cut || frozen ? 1 : name === 'sky' || shot === 'sky' ? 1500 : 1700, h1: S.hour + ((g.hour - S.hour) % 24 + 24) % 24 }; if (fly.h1 - fly.h0 > 14) fly.h1 -= 24; shot = name; }
  function update(now, dt) {
    S.now = now; if (!t0) t0 = now; S.intro = frozen || window.__poster ? 99 : (now - t0) / 1000; rate += (want - rate) * Math.min(1, dt * 5); const d = dt * (frozen ? 0 : rate); S.T += d; S.real = dt;
    const f = frame(shot), g = goal(shot); if (fly) { const k = clamp((now - fly.t0) / fly.ms), e = ease(k), far = Math.hypot(f.t[0] - fly.from.t[0], f.t[2] - fly.from.t[2]), dip = 1 - Math.min(.55, far * .075) * Math.sin(e * Math.PI); for (let i = 0; i < 3; i++) S.cam.t[i] = lerp(fly.from.t[i], f.t[i], e); for (const p of ['yaw', 'pitch', 'ax', 'ay']) S.cam[p] = lerp(fly.from[p], f[p], e); S.cam.zoom = Math.exp(lerp(Math.log(fly.from.zoom), Math.log(f.zoom), e)) * dip; S.hour = lerp(fly.h0, fly.h1, e); S.rain = lerp(fly.r0, g.rain, clamp(k * 1.6 - (g.rain ? .6 : 0))); if (k >= 1) fly = null; }
    else { Object.assign(S.cam, copy(f)); S.rain = g.rain; if (lapse) { const k = (now - lapse) / 14000; S.hour = g.hour + ease(clamp(k)) * 24; if (k >= 1) { lapse = 0; o.onlapse?.(null); } else o.onlapse?.(S.hour % 24); } else S.hour = g.hour; }
    if (!drag) { spin *= Math.pow(.04, dt); turn += spin * dt; turn *= Math.pow(.42, dt); } S.cam.yaw += clamp(turn, -42, 42) + (frozen ? 0 : Math.sin(now / 5200) * (shot === 'hero' ? 2.2 : 1.4)) + (o.lean?.() || 0); Z += (Zt - Z) * (frozen || !dt ? 1 : Math.min(1, dt * 11)); if (Math.abs(Z - 1) > .002) { S.cam.zoom *= Z; S.cam.ax = zx + (S.cam.ax - zx) * Z; S.cam.ay = zy + (S.cam.ay - zy) * Z; }
    S.light = skyAt(S.hour, S.rain); S.night = S.light.night; S.focus = shot;
    const op = shot === 'bidgely' && !L.home.lid && !(fly && now - fly.t0 < fly.ms * .45) ? 1 : 0; S.open = frozen ? op : clamp(S.open + (op ? dt : -dt) * 1.25); const e = ease(S.open); S.groups[4] = e * e * 5.5; S.groups[5] = e > .985 ? 0 : 1; S.groups[9] = 1 - .80 * e; { const q = ease(L.bank.open); S.groups[32] = q * q * 5.5; S.groups[33] = q > .985 ? 0 : 1; S.groups[37] = 1 - .72 * q; } { const q = ease(L.desk.room); S.groups[40] = q * q * 5.5; S.groups[41] = q > .985 ? 0 : 1; S.groups[45] = 1 - .93 * q; } { const q = ease(L.ads.open); S.groups[48] = q * q * 5.5; S.groups[49] = q > .985 ? 0 : 1; S.groups[53] = S.focus === 'medianet' && L.ads.mode === 'race' && !L.ads.open ? 1 : 0; S.groups[57] = 1 - .985 * ease(L.ads.duck); }
    for (const k in bounce) { const u = (now - bounce[k]) / 620, i = { bidgely: 3, zintlr: 4, zigram: 5, datahash: 6, medianet: 7 }[k]; const v = u < 1 ? 1 + .13 * Math.sin(u * 9.4) * (1 - u) : 1; S.groups[i * 4 + 1] = v; if (k === 'zigram' && !L.bank.open) { S.groups[33] = S.groups[37] = v; } if (k === 'medianet' && !L.ads.open) { S.groups[49] = v; S.groups[53] *= v; } if (k === 'datahash' && !L.desk.room) { S.groups[41] = S.groups[45] = v; S.groups[40] = (v - 1) * .9; } if (k === 'bidgely') { S.groups[4] = S.open ? S.groups[4] : (v - 1) * .8; S.groups[9] = S.open ? S.groups[9] : v; } if (u >= 1) delete bounce[k]; }
    R.begin(); L.step(S.T, frozen ? .0001 : d, S); if (S.night > .15) for (const [x, y, z, r] of R.glows) R.put.glow(x, y, z, r * 1.6, [.62 * S.night, .46 * S.night, .24 * S.night]); R.camera(S.cam); R.draw(S); o.onframe?.(S, R.screen, fly);
  }
  function loop(now) { raf = 0; if (!on) return; const dt = now - last; last = now; // if a phone can't keep up, draw fewer pixels; once it has been smooth for a while, try for more again
    if (now - t0 > 2500 && !window.__poster && dt > 30 && dt < 400) { good = 0; if (++slow > 16) { slow = 0; if (scale > .5) { scale *= .82; size(); } } } else { if (slow) slow -= .5; if (scale < 1 && tries < 2 && ++good > 420) { good = 0; tries++; scale = Math.min(1, scale / .82); size(); } } update(now, Math.min(60, dt) / 1000); raf = requestAnimationFrame(loop); }
  // without a running clock, wind the city forward so a change has finished happening
  const settle = () => { if (frozen) { S.real = .06; for (let i = 0; i < 70; i++) { R.begin(); S.T += .06; L.step(S.T, .06, S); } poke(); } };
  const poke = () => { if (!on && !queued) queued = requestAnimationFrame((t) => { queued = 0; if (fly) fly.t0 = -1e6; update(t, 0); }); };
  size(); Object.assign(S.cam, frame(shot)); S.hour = hourOf();
  const ray = (px, py) => { const c = S.cam, a = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180, u = (px - c.ax) / c.zoom, v = (c.ay - py) / c.zoom, f = [Math.cos(p) * Math.sin(a), Math.sin(p), Math.cos(p) * Math.cos(a)], r = [Math.cos(a), 0, -Math.sin(a)], w = [-Math.sin(p) * Math.sin(a), Math.cos(p), -Math.sin(p) * Math.cos(a)]; return { o: [0, 1, 2].map((i) => c.t[i] + r[i] * u + w[i] * v + f[i] * 30), d: f.map((x) => -x) }; };
  return { life: L, S, shots: SHOTS, get frozen() { return frozen; }, get shot() { return shot; }, poke, settle, time(n, h) { over[n] = h; }, look: (n, cut) => { look(n, performance.now(), cut); poke(); }, resize() { size(); poke(); },
    run(v) { if (frozen || v === on) return; on = v; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, rate(v) { want = v; }, bounce(k) { bounce[k] = performance.now(); poke(); }, lapse() { lapse = lapse ? 0 : performance.now(); if (!lapse) o.onlapse?.(null); return !!lapse; }, get lapsing() { return !!lapse; }, rawstep(n) { on = false; for (let i = 0; i < n; i++) { R.begin(); S.now += 50; S.T += .05; S.real = .05; L.step(S.T, .05, S); } o.onframe?.(S, R.screen, null); fly = null; queued = 0; requestAnimationFrame((t) => update(t, .001)); },
    drag(dx) { drag = true; turn = clamp(turn - dx * .22, -42, 42); }, get closer() { return Zt; }, closer_(k, x, y) { k = clamp(k, .8, 3.2); if (x != null) { if (Math.abs(Zt - 1) < .02) { zx = x; zy = y; } } Zt = Math.abs(k - 1) < .06 && x == null ? 1 : k; poke(); }, drop(v) { drag = false; spin = clamp(-v * 130, -160, 160); },
    // what is under a finger: a job, the tea stall, the clock, or a vehicle to honk at
    pick(px, py) { const q = ray(px, py); let best = null, bt = 1e9; for (const k in BOX) { const [x, z, w, l, h] = BOX[k], lo = [x, 0, z], hi = [x + w, h, z + l]; let a = -1e9, b = 1e9; for (let i = 0; i < 3; i++) { const t1 = (lo[i] - q.o[i]) / q.d[i], t2 = (hi[i] - q.o[i]) / q.d[i]; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); } if (a <= b && a < bt) { bt = a; best = { building: k }; } } let m = null, md = Math.max(.35, 24 / S.cam.zoom); const t = q.o[1] / -q.d[1], gx = q.o[0] + q.d[0] * t, gz = q.o[2] + q.d[2] * t; for (const l of L.lanes) for (const c of l.cars) { const e = Math.hypot(c.x - gx, c.z - gz); if (e < md) { md = e; m = c; } } return m && !(best && bt < t - .8) ? { vehicle: m } : best; },
  };
}
