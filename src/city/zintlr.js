// Forward deployed: an auto leaves head office and the work happens at the customer's building.
import { KERB, C, rgb, rnd } from './world.js';
import { used, calm } from '../scenes/kit.js';
import { sound } from '../sound.js';
import { label, clear, put } from './labels.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const K = { amber: rgb('#ffc53d'), lime: rgb('#4fd68a'), sun: rgb('#ffd15c'), red: rgb('#ff5a47'), white: rgb('#fbfaf5'), dark: rgb('#27414a'), black: rgb('#1b2629'), green: rgb('#2f9a5f'), glass: rgb('#35566a'), steel: rgb('#cfd8dc'), blue: rgb('#5aa0c8'), mint: rgb('#b4ecd4'), box: rgb('#c99257'), teal: rgb('#4aa9b4'), me: rgb('#ffd15c') };

/* ---------- the route: always on the left, with a proper U-turn ---------- */
const E = 4.24, W = 4.76, S_ = 9.76, N_ = 9.24, NODE = { hq: [2.2, E], fund: [11.05, E], site: [13.0, E], bank: [S_, 11.1] };
const uE = (x) => [[x + .25, E], [x + .42, 4.5], [x + .1, W]], uW = (x) => [[x - .2, W], [x - .42, 4.5], [x - .1, E]];
function route(a, b) {
  const A = NODE[a], B = NODE[b], p = [A];
  if (b === 'bank') { if (a !== 'hq') p.push(...uE(A[0]), [S_, W], B); else p.push([S_, E], B); }
  else if (a === 'bank') { p.push([S_, 11.4], [9.5, 11.62], [N_, 11.2]); b === 'hq' ? p.push([N_, W], ...uW(1.9), B) : p.push([N_, E], B); }
  else if (B[0] > A[0]) p.push(B); else p.push(...uE(A[0]), ...uW(b === 'hq' ? 1.9 : B[0] - .25), B);
  const out = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const [q, c, r] = [p[i - 1], p[i], p[i + 1]], l1 = Math.hypot(c[0] - q[0], c[1] - q[1]), l2 = Math.hypot(r[0] - c[0], r[1] - c[1]), d = Math.min(.42, l1 / 2, l2 / 2), s = [mix(c[0], q[0], d / l1), mix(c[1], q[1], d / l1)], e = [mix(c[0], r[0], d / l2), mix(c[1], r[1], d / l2)]; for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]); } } out.push(p.at(-1));
  let L = 0; const s = [0]; for (let i = 1; i < out.length; i++) { L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); s.push(L); }
  return { L, at(d) { d = clamp(d, 0, L); let i = 1; while (i < s.length - 1 && s[i] < d) i++; const k = (d - s[i - 1]) / Math.max(1e-6, s[i] - s[i - 1]); return [mix(out[i - 1][0], out[i][0], k), mix(out[i - 1][1], out[i][1], k)]; } };
}
const VIEW = { hq: { t: [2.15, 1.62, 2.75], w: 4.6, h: 5.5, yaw: 50, pitch: 31, hour: 10 }, ride: { w: 4.6, h: 3.2, yaw: 40, pitch: 56 }, fund: { t: [11.35, 1.42, 3.0], w: 3.5, h: 4.3, yaw: 47, pitch: 27, hour: 12.2 }, site: { t: [12.95, 1.12, 2.9], w: 3.5, h: 4.15, yaw: 34, pitch: 33, hour: 15.2 }, bank: { t: [11.42, .28, 12.25], w: 3.1, h: 2.75, yaw: 34, pitch: 47, hour: 16.5 } };
const SPOT = { hq: [2.3, 3.62], fund: [11.15, 3.52], site: [12.62, 3.62], bank: [10.22, 12.1] };
export const GRID = { x: 10.42, z: 11.78, n: 25, m: 20, d: .08 };

export function zintlr(put, person) {
  const roles = ['p', 'p', 'p', 'e', 'e', 'e', 'e', 'e', 'e', 'e', 'd', 'q', 'q', 'q'], RC = { p: rgb('#ffd15c'), e: rgb('#3a8fd0'), d: rgb('#e4573d'), q: rgb('#2f9a5f') };
  const rb = (cx, cz, a, ax, y, az, sx, sy, sz, c, e) => { const cs = Math.cos(a), sn = Math.sin(a); put.box(cx + ax * cs + az * sn, y, cz - ax * sn + az * cs, sx, sy, sz, a, c, e); };
  const auto = (x, y, z, a, S) => { put.disc(x, .008, z, .25, .16, a, [0, 0, 0], .42 - y * .5); const p = (ax, h, az, sx, sy, sz, c, e) => rb(x, z, a, ax, y + h, az, sx, sy, sz, c, e); p(0, .02, 0, .34, .08, .19, K.green); p(.155, .02, 0, .07, .13, .12, K.green); p(-.02, .10, 0, .22, .10, .17, K.black); p(-.13, .10, 0, .04, .10, .19, K.sun); p(-.02, .195, 0, .30, .035, .20, K.sun); p(-.02, .23, 0, .10, .06, .02, K.white, 8); p(.10, .10, 0, .02, .10, .16, K.glass, .3); p(.13, -.01, 0, .07, .05, .03, K.black); p(-.09, -.01, .09, .07, .05, .03, K.black); p(-.09, -.01, -.09, .07, .05, .03, K.black); const cs = Math.cos(a), sn = Math.sin(a); if (S.night > .2) put.glow(x + .2 * cs, y + .08, z - .2 * sn, .16, [.9 * S.night, .8 * S.night, .5 * S.night]); };
  // accounts: 500 small towers, scored again whenever someone asks
  const N = GRID.n * GRID.m, acc = Array.from({ length: N }, () => ({ h: .05, to: .05, k: 0 })); let round = 0;
  const M = {
    at: 'hq', to: 'hq', phase: 'there', d: 0, since: 0, y: 0, a: 0, x: 2.2, z: E, wave: -9e9, bhoomi: 1, en: .02, run: 0, top: [], cam: { ...VIEW.hq, t: [...VIEW.hq.t] }, hour: 10,
    leads: Array.from({ length: 6 }, (_, i) => ({ t: -i * .55 })),
    score() { round++; const v = acc.map((_, i) => rnd(i * 3.7 + round * 91.3)), o = v.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]), pick = []; for (const [, i] of o) { const c = [i % GRID.n, Math.floor(i / GRID.n)]; if (pick.every((j) => Math.hypot(j % GRID.n - c[0], Math.floor(j / GRID.n) - c[1]) > 5)) pick.push(i); if (pick.length === 5) break; } acc.forEach((q, i) => { q.to = .03 + .20 * Math.pow(v[i], 3); q.k = v[i] < .045 ? 2 : 0; }); pick.forEach((i, j) => { acc[i].to = .52 - j * .06; acc[i].k = 1; }); this.top = pick; this.since2 = 0; },
    spot(i) { return [GRID.x + (i % GRID.n + .5) * GRID.d, GRID.z + (Math.floor(i / GRID.n) + .5) * GRID.d]; },
    go(b, jump) { if (b === this.to && this.phase === 'ride') return; const a = this.phase === 'ride' ? this.at : this.to; this.at = a; this.to = b; if (jump || a === b) { this.at = b; this.phase = 'there'; [this.x, this.z] = NODE[b]; this.since = 0; this.begin(); if (jump) { Object.assign(this.cam, VIEW[b], { t: [...VIEW[b].t] }); this.hour = VIEW[b].hour; } return; } if (this.phase === 'ride' && this.path) { this.x = NODE[a][0]; this.z = NODE[a][1]; } this.path = route(a, b); this.d = 0; this.phase = 'ride'; this.since = 0; },
    begin() { if (this.at === 'fund') { this.en = .02; this.run = 1; } if (this.at === 'bank') this.score(); if (this.at === 'site') this.leads.forEach((q, i) => (q.t = -i * .4)); },
    draw(T, dt, S) {
      const f = S.focus === 'zintlr', top = [1.6, KERB + 4.6 * .72, 1.5]; this.since += dt;
      // the team of 14 on the forecourt
      roles.forEach((r, i) => { const h = (S.now - this.wave) / 1000 - i * .07, hop = h > 0 && h < 1.5 ? Math.abs(Math.sin(h * 6.28)) * .16 * (1 - h / 1.6) : 0; person(.52 + (i % 7) * .27, KERB, 2.80 + Math.floor(i / 7) * .32, RC[r], i, S, { s: 1.1, hop }); });
      for (let i = 0; i < 3; i++) { const u = (T * .7 + i / 3) % 1; put.disc(top[0], top[1] + .02, top[2], .12 + u * .75, .12 + u * .75, 0, [.55 * (1 - u), .46 * (1 - u), .2 * (1 - u)], 0, 1); }

      // the ride: quick, and it hops over Bengaluru traffic instead of sitting in it
      if (this.phase === 'ride') { const P = this.path, left = P.L - this.d, v = Math.min(3.6, .5 + this.since * 4, .35 + left * 2.4); this.d += v * dt; const [x, z] = P.at(this.d), [x2, z2] = P.at(this.d + .12), [x1, z1] = P.at(this.d - .12); this.x = x; this.z = z; const want = Math.atan2(-(z2 - z1), x2 - x1); let da = want - this.a; da -= Math.round(da / 6.28319) * 6.28319; this.a += da * Math.min(1, dt * 14); if (this.d >= P.L - .02) { this.phase = 'there'; this.at = this.to; this.since = 0; this.a = this.at === 'bank' ? -1.5708 : 0; this.begin(); if (f) sound.honk('auto'); } }
      let near = 0; if (this.phase === 'ride') for (const l of this.lanes) for (const m of l.cars) { const e = Math.hypot(m.x - this.x, m.z - this.z); if (e < .95) near = 1; } if (near && this.y < .02 && f) sound.pop(); this.y += (near * .46 - this.y) * Math.min(1, dt * 9); auto(this.x, .012 + this.y, this.z, this.a, S);
      if (this.phase === 'ride' && f) for (let i = 1; i < 6; i++) { const [x, z] = this.path.at(this.d - .22 - i * .10); put.ball(x, .03 + i * .012 + this.y * .4, z, .02 + i * .008, .02 + i * .008, .02 + i * .008, mixc(K.white, S.light.mid, .3 + i * .1), 8); }
      // me: out of the auto, across the pavement, box in hand
      if (this.phase === 'there') { const [a, b] = SPOT[this.at], k = sm(this.since / 1.1), x = mix(this.x, a, k), z = mix(this.z, b, k); person(x, mix(.01, KERB, clamp(k * 4)), z, K.me, 1, S, { s: 1.25, hop: k < 1 ? Math.abs(Math.sin(T * 10)) * .02 : 0 }); this.px = x; this.pz = z; if (this.at === 'fund' && this.since < 1.6) put.box(x, KERB + .12, z - .07, .10, .08, .08, 0, K.dark); } else { this.px = this.x; this.pz = this.z; }

      /* the asset manager: every window is one thing known about a client */
      if (this.run && this.since > 1.2) this.en = Math.min(1, this.en + dt / 3.4); S.en = f && this.at === 'fund' && this.phase === 'there' ? this.en : .30 + .55 * S.night;
      { const x = 11.62, z = 3.16, y = KERB; put.box(x, y, z, .13, .27, .10, 0, K.black); for (let i = 0; i < 5; i++) { const on = Math.sin(T * (3 + i) + i * 2) > -.2; put.box(x, y + .035 + i * .045, z + .052, .10, .014, .004, 0, on ? K.lime : K.dark, on ? 3 : 0); } }
      if (f && this.at === 'fund' && this.phase === 'there') { const on = this.run && this.since > 1.0; if (on && this.en < 1) for (let i = 0; i < 9; i++) { const u = (T * .55 + i / 9) % 1; put.glow(mix(top[0], 11.15, u), mix(top[1], KERB + 2.8, u) + Math.sin(u * 3.14) * 1.2, mix(top[2], 2.45, u), .22, [1, .8, .35].map((v) => v * .9)); }
        for (let i = 0; i < 7; i++) { const x = 10.45 + i * .37, z = 3.78 + (i % 2) * .10, got = this.en >= .98 && this.since > 4.7 + i * .12; person(x + (i > 1 && i < 4 ? .35 : 0), KERB, z, rgb(['#c94f8a', '#5fc4b0', '#f0906a', '#7d3fa0', '#e4573d', '#2b3f6b', '#fbfaf5'][i]), i + 3, S, { s: 1.05, hop: got ? Math.abs(Math.sin((this.since - 4.7 - i * .12) * 5)) * .06 * Math.exp(-(this.since - 4.7) * .5) : 0 }); if (this.en > .5) { const u = (T * .8 + i * .37) % 1; put.glow(mix(11.15, x, u), mix(KERB + .9, KERB + .30, u), mix(3.2, z, u), .16, [.35, .95, .6].map((v) => v * (1 - u * .4))); } } }

      /* the property developer: a crane, a queue, and how long each lead waits */
      { const cx = 13.52, cz = 1.95, h = KERB + 2.35, a = f && this.at === 'site' ? Math.sin(T * .35) * .9 + 2.6 : 2.6 + Math.sin(T * .12) * .8; rb(cx, cz, a, .62, h, 0, 1.75, .045, .05, K.sun); rb(cx, cz, a, -.42, h, 0, .42, .05, .06, K.sun); rb(cx, cz, a, -.58, h - .12, 0, .14, .13, .12, K.steel); put.box(cx, h - .12, cz, .12, .14, .12, 0, K.white); const r = .55 + .45 * (Math.sin(T * .3) * .5 + .5), dr = .55 + .35 * Math.sin(T * .45); rb(cx, cz, a, r, h - dr, 0, .008, dr, .008, K.black); rb(cx, cz, a, r, h - dr - .10, 0, .20, .10, .12, rgb('#d98a5a')); put.glow(cx, h + .1, cz, .3, [1, .3, .2].map((v) => v * (Math.sin(T * 3) > 0 ? .7 : .1) * (.3 + S.night))); }
      const wait = this.bhoomi ? 1.95 : 3; if (f && this.at === 'site' && this.phase === 'there') this.leads.forEach((q, i) => { q.t += dt; const x = 12.28 + i * .24, z = 3.80 - (i % 2) * .06, t = q.t; if (t < 0) return; const done = .4 + wait, c = t < done ? K.amber : K.lime, hh = t < done ? clamp((t - .4) / 3) : clamp(wait / 3) * (1 - sm((t - done - 1.0) / .4)); if (t > done + 1.9) { q.t = -.2 - rnd(i + round + T) * .3; return; } const k = sm(t / .3), gone = sm((t - done - 1.2) / .7); person(x, KERB, z - gone * .5, rgb(['#c94f8a', '#5fc4b0', '#f0906a', '#7d3fa0', '#e4573d', '#2b3f6b'][i]), i, S, { s: 1.12 * k * (1 - gone), hop: t > done && t < done + .6 ? Math.abs(Math.sin((t - done) * 8)) * .06 : 0 }); if (gone < 1) { put.box(x, KERB + .30, z, .07 * k, .012 + hh * .85, .07 * k, 0, c, 8); if (hh > .02) { put.ball(x, KERB + .37 + hh * .85, z, .05, .05, .05, c, 3); put.glow(x, KERB + .37 + hh * .85, z, .3, c.map((v) => v * .3)); } } if (t > done && t < done + .5) for (let j = 0; j < 5; j++) { const u = clamp((t - done) * 2.4 - j * .07); put.glow(mix(12.62, x, u), KERB + .5 + Math.sin(u * 3.14) * .35, mix(2.9, z, u), .14, K.lime.map((v) => v * (1 - j / 6))); } });

      /* the bank: 500 accounts, five worth a call today */
      this.since2 = (this.since2 || 0) + dt; for (let i = 0; i < N; i++) { const q = acc[i], cx = i % GRID.n, cz = Math.floor(i / GRID.n), del = Math.hypot(cx - 2, cz - 4) * .035; if (this.since2 > del) q.h += (q.to - q.h) * Math.min(1, dt * 6); const lift = this.since2 > del + .2, c = q.k === 1 && lift ? K.sun : q.k === 2 && lift ? K.red : mixc(K.teal, K.mint, clamp(q.h * 6)); put.box(GRID.x + (cx + .5) * GRID.d, KERB + .02, GRID.z + (cz + .5) * GRID.d, .058, q.h, .058, 0, c, q.k === 1 && lift ? 8 : 0); }
      if (f && this.at === 'bank') this.top.forEach((i, j) => { const [x, z] = this.spot(i), h = acc[i].h; if (this.since2 < 1.1) return; put.glow(x, KERB + h + .05, z, .42, [.75, .55, .18]); for (let k = 0; k < 7; k++) { const u = (T * .5 + k / 7) % 1; put.glow(x, KERB + h + u * .55, z, .09 * (1 - u), [1, .8, .35]); } });
      person(10.30, KERB, 12.55, rgb('#2b3f6b'), 2, S, { s: 1.15 }); person(10.30, KERB, 12.85, rgb('#e4573d'), 0, S, { s: 1.12 });

      /* head office: AI calls going out from the mast */
      if (f && this.at === 'hq' && this.phase === 'there') [[3.25, 1.2, 1.0], [6.75, 1.3, 1.4], [3.2, 1.2, 5.85], [5.9, .5, 5.9], [1.55, 3.4, 6.4]].forEach(([x, y, z], i) => { const u = ((T * .42 + i * .2) % 1) * 1.5; for (let j = 0; j < 10; j++) { const v = u - j * .03; if (v < 0 || v > 1) continue; put.glow(mix(top[0], x, v), mix(top[1], KERB + y, v) + Math.sin(v * 3.14) * .6, mix(top[2], z, v), .20 - j * .014, [1, .8, .35].map((m) => m * (1 - j / 10))); } if (u > 1) put.disc(x, KERB + y + .02, z, .1 + (u - 1) * .8, .1 + (u - 1) * .8, 0, [.4, .95, .6].map((v) => v * (1.5 - u) * 1.6), 0, 1); });

      // the camera chases the auto, then settles on the building
      const V = this.phase === 'ride' ? { ...VIEW.ride, t: [this.x, .35, this.z], hour: mix(VIEW[this.at].hour, VIEW[this.to].hour + (VIEW[this.to].hour < VIEW[this.at].hour ? 24 : 0), clamp(this.d / this.path.L)) } : VIEW[this.at], k = 1 - Math.exp(-dt * (this.phase === 'ride' ? 4.2 : 2.6)); for (let i = 0; i < 3; i++) this.cam.t[i] += (V.t[i] - this.cam.t[i]) * k; for (const p of ['w', 'h', 'yaw', 'pitch']) this.cam[p] += (V[p] - this.cam[p]) * k; const dh = ((V.hour - this.hour) % 24 + 36) % 24 - 12; this.hour = (this.hour + dh * Math.min(1, dt * 2) + 24) % 24;
    },
  };
  M.score(); return M;
}

/* ---------- the card ---------- */
export function zintlrCard(el, city) {
  const $ = (s) => el.querySelector(s), Z = city.life.zintlr, chips = [...el.querySelectorAll('.where button')], panes = [...el.querySelectorAll('.leg')], road = $('.road-note'), en = $('.en'), again = $('.enrich'), seg = [...el.querySelectorAll('.seg .chip')], bars = [...el.querySelectorAll('.wait i')], count = $('.score-n'), card = $('.board-card'); let timer = 0, shown = '', touched = false;
  const T = { me: label('Me', '#ffd15c'), cust: label('Their customers', '#4fd68a'), rack: label('Runs in their own building', '#e4573d'), call: label('Call today', '#ffd15c') };
  /* While you travel, the card shrinks to its buttons and drops to the foot of the screen, so the road is what you see. The section keeps its height, so the page never jumps. */
  const phone = () => innerWidth < 900, show = (k) => { if (k === shown) { if (k === 'ride') road.textContent = way(); return; } const ride = k === 'ride', y = phone() && shown ? card.getBoundingClientRect().top : null; if (ride && phone()) el.style.minHeight = el.offsetHeight + 'px'; shown = k; panes.forEach((p) => { p.hidden = p.dataset.leg !== k; }); road.hidden = !ride; if (ride) road.textContent = way(); el.classList.toggle('trip', ride && phone()); if (!ride) { el.style.minHeight = ''; if (el.classList.contains('riding') && city.shot === 'zintlr' && Math.abs($('.act').getBoundingClientRect().bottom + 22 - innerHeight) < 200) requestAnimationFrame(fit); } if (y !== null && !calm && city.shot === 'zintlr') { const d = y - card.getBoundingClientRect().top; if (Math.abs(d) > 8) card.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); } };
  const way = () => `On the way to ${{ fund: 'the asset manager', site: 'the property developer', bank: 'the bank', hq: 'head office' }[Z.to]}, over the traffic.`;
  const press = () => chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.to === Z.to)));
  const fit = () => { if (innerWidth >= 900) return; const c = card.getBoundingClientRect(), need = $('.act').getBoundingClientRect().bottom - c.top + 22, top = Math.min(card.offsetTop + 76, Math.max(64 + innerHeight * .34, innerHeight - need)); scrollTo({ top: scrollY + el.getBoundingClientRect().top + card.offsetTop - top, behavior: calm ? 'auto' : 'smooth' }); };
  const go = (k, user) => { clearTimeout(timer); if (user) { touched = true; el.classList.add('riding'); requestAnimationFrame(fit); used('Rode along to a client'); sound.honk('auto'); } if (city.frozen) { Z.go(k, true); city.settle(); } else Z.go(k); press(); show(Z.phase === 'ride' ? 'ride' : Z.at); if (city.frozen) sync(); };
  chips.forEach((c) => c.addEventListener('click', () => go(c.dataset.to, true)));
  again.addEventListener('click', () => { Z.en = .02; Z.run = 1; Z.since = 1.2; used('Enriched a record'); sound.tick(); if (city.frozen) city.settle(); });
  seg.forEach((b, i) => b.addEventListener('click', () => { Z.bhoomi = i; Z.leads.forEach((q, j) => (q.t = -j * .3)); seg.forEach((c) => c.setAttribute('aria-pressed', String(c === b))); bars.forEach((q, j) => q.parentElement.classList.toggle('dim', j !== i)); used('Answered some leads'); i ? sound.yes() : sound.tick(); if (city.frozen) city.settle(); }));
  $('.rescore').addEventListener('click', () => { Z.score(); used('Scored 500 accounts'); [523, 659, 784].forEach((f, i) => sound.tone(f, .14, 'triangle', .05, 0, i * .09)); if (city.frozen) city.settle(); });
  $('.team').addEventListener('click', () => { Z.wave = performance.now(); used('Met the team'); [523, 587, 659, 784].forEach((f, i) => sound.tone(f, .14, 'triangle', .05, 0, i * .12)); });
  const view = () => { const s = city.shots.zintlr, c = Z.cam; s.t = c.t; s.w = c.w; s.h = c.h; s.yaw = c.yaw; s.pitch = c.pitch; city.time('zintlr', Z.hour); };
  const sync = () => { view(); const n = Math.round(8 + (400 - 8) * clamp((Z.en - .02) / .98)); en.textContent = n; city.poke(); };
  return {
    enter() { touched = false; Z.go('hq', true); press(); show('hq'); view(); clearTimeout(timer); if (!city.frozen) timer = setTimeout(() => { if (!touched && city.shot === 'zintlr') go('fund'); }, 3600); else { go('fund'); } },
    leave() { clearTimeout(timer); el.classList.remove('riding'); for (const k in T) T[k].style.opacity = 0; if (!city.frozen) Z.go('hq', true); },
    frame(S, screen, fly) {
      view(); press(); show(Z.phase === 'ride' ? 'ride' : Z.at); const there = Z.phase === 'there', n = Math.round(8 + (400 - 8) * clamp((Z.en - .02) / .98)); if (Z.at === 'fund' && en.textContent !== String(n)) en.textContent = n;
      clear(card); put(T.me, !fly && (Z.phase === 'ride' || Z.since < (Z.at === 'fund' ? 2.6 : 5)), screen(Z.px, KERB + .36 + (Z.phase === 'ride' ? Z.y + .02 : 0), Z.pz)); put(T.cust, !fly && there && Z.at === 'fund' && Z.en > .97, screen(12.2, KERB + .34, 3.85)); put(T.rack, !fly && there && Z.at === 'fund' && Z.since > 2.9 && Z.en < .97, screen(11.62, KERB + .34, 3.2)); const i = Z.top[0], [x, z] = Z.spot(i); put(T.call, !fly && there && Z.at === 'bank' && Z.since2 > 1.6, screen(x, KERB + .60, z));
    },
  };
}
