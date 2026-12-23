// Fraud Fighter, opened up: a belt of payments, rules anyone can write, a model that weighs them together, and a person who decides.
import { KERB, rgb } from './world.js';
import { used, calm, tween } from '../scenes/kit.js';
import { sound } from '../sound.js';
import { SIGNALS, PAY, CASES, stops, score, GOAL, LIMIT, CLOSEST } from './payments.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const K = Object.fromEntries(Object.entries({ amber: '#ffc53d', lime: '#4fd68a', red: '#ff5a47', sun: '#ffd15c', white: '#fbfaf5', black: '#1b2629', dark: '#27414a', steel: '#cfd8dc', me: '#ffd15c', cyan: '#6fd6ff', wood: '#8c6a4e' }).map(([k, v]) => [k, rgb(v)]));
const SC = SIGNALS.map(([, c]) => rgb(c));
const F = KERB + .2 * .72, BX = [7.66, 5.84], BZ = 1.44, GX = 6.84, TRAY = [6.84, 1.86], VAULT = [5.98, .92], DESK = [6.36, 1.74];
const VIEW = { speed: { t: [6.95, .5, 2.75], w: 3.6, h: 2.9, yaw: 34, pitch: 34, hour: 15, rain: 1 }, rules: { t: [6.80, .44, 1.50], w: 2.95, h: 1.88, yaw: 28, pitch: 46, hour: 13, rain: 0 }, judge: { t: [6.42, .46, 1.46], w: 1.95, h: 1.28, yaw: 24, pitch: 44, hour: 19.6, rain: 0 } };

export function zigram(put, person) {
  const M = { mode: 'speed', mask: 0, model: 0, open: 0, rain: 1, hour: 15, cam: { ...VIEW.speed, t: [...VIEW.speed.t] }, coins: [], next: 0, k: 7, held: [], thieves: [], cross: [], flash: 0, bad: 0, kase: 0, caseT: 0, verdict: null, n: 0,
    set(mode, jump) { this.mode = mode; if (mode === 'judge') { this.kase = 0; this.caseT = 0; this.verdict = null; } if (jump) { Object.assign(this.cam, VIEW[mode], { t: [...VIEW[mode].t] }); this.hour = VIEW[mode].hour; this.rain = VIEW[mode].rain; this.open = mode === 'speed' ? 0 : 1; } },
    draw(T, dt, S) {
      const f = S.focus === 'zigram', V = VIEW[this.mode], k = 1 - Math.exp(-S.real * 2.6); for (let i = 0; i < 3; i++) this.cam.t[i] += (V.t[i] - this.cam.t[i]) * k; for (const p of ['w', 'h', 'yaw', 'pitch']) this.cam[p] += (V[p] - this.cam[p]) * k; this.hour += (V.hour - this.hour) * k; this.rain += (V.rain - this.rain) * Math.min(1, S.real * 1.6); if (Math.abs(this.rain - V.rain) < .004) this.rain = V.rain;
      this.open = clamp(this.open + (f && this.mode !== 'speed' ? 1 : -1) * S.real * 1.15);

      /* outside: 23 coins a second, each checked in 80 milliseconds */
      { const v = 2.6, rate = 23.15, gap = v / rate, y = KERB + .125, z = 3.11, gate = 6.98, n = Math.ceil(3.3 / gap); for (let i = 0; i < n; i++) { const c = Math.floor(T * rate) - i, u = ((T * rate) % 1 + i) * gap, x = 8.6 - u; if (x < 5.28 || (!f && i % 2)) continue; const past = (gate - x) / v, ok = past > .08, bad = c % 41 === 0; if (bad && ok) { const w = clamp((past - .08) * 5); if (w >= 1) continue; put.cyl(mix(x, 5.6, sm(w)), y + Math.sin(w * 3.14) * .5, mix(z, 3.64, sm(w)), .058, .022, .058, K.red, 8); continue; } put.cyl(x, y, z, .052, .020, .052, ok ? K.lime : K.amber, 8); if (past > 0 && past < .16) put.glow(x, y + .02, z, .22, (ok ? K.lime : K.amber).map((q) => q * .5)); }
        put.box(gate, KERB + .13, 3.11, .012, .30, .30, 0, K.sun, 3); put.glow(gate, KERB + .22, 3.11, .55, [.30, .24, .10]); person(5.32, KERB, 3.78, rgb('#3a8fd0'), 1, S, { s: 1.12 }); const p = Math.min(6, Math.floor((T * rate) / 41) % 7); for (let i = 0; i < p; i++) put.cyl(5.62, KERB + .19 + i * .022, 3.64, .05, .02, .05, K.red, 8);
        // payments flying in from all over town
        if (f) [[8.36, .6, 10.9], [3.2, .7, 1.4], [10.9, .6, 3.4], [3.2, .7, 8.2], [9.3, .3, 6.2], [2.2, .5, 4.4], [11.6, .8, 8.0]].forEach(([x, y2, z2], i) => { const u = ((T * .5 + i * .37) % 1) * 1.25; for (let j = 0; j < 8; j++) { const q = u - j * .022; if (q < 0 || q > 1) continue; put.glow(mix(x, 8.55, q), mix(y2, KERB + .2, q) + Math.sin(q * 3.14) * 1.5, mix(z2, 3.11, q), .20 - j * .018, [1, .8, .35].map((w) => w * (1 - j / 8))); } }); }
      if (this.open < .04) return; const see = sm(this.open);

      /* inside: the team, their screens, and the health of the engine on the wall */
      const R = [0, 0, 0, 1, 1, 2, 2, 2], RC = [rgb('#3a8fd0'), rgb('#2f9a5f'), rgb('#9a4fb8')]; for (let i = 0; i < 8; i++) { const x = 6.32 + i * .185; put.box(x, F, .80, .15, .10, .09, 0, K.steel); put.box(x, F + .10, .775, .10, .075, .012, 0, K.black); put.box(x, F + .108, .784, .088, .060, .004, 0, [.25 + .2 * Math.sin(T * 1.7 + i), .75, .85], 3); person(x, F, .96, RC[R[i]], i, S, { s: .86, dry: 1, hop: Math.max(0, Math.sin(T * 2 + i * 1.7)) * .006 }); }
      put.box(6.98, F + .27, .672, 1.24, .30, .014, 0, K.black); for (let i = 0; i < 30; i++) { const b = .05 + .17 * Math.exp(-((i - 9) ** 2) / 26) * (1 + .25 * Math.sin(T * 3 + i * 1.3)); put.box(6.42 + i * .0385, F + .30, .682, .026, b, .005, 0, i < 17 ? K.cyan : i < 25 ? K.amber : K.red, 3); }
      { const [x, z] = VAULT, sp = this.flash > 0 ? this.flash : 0; put.box(x, F, z, .34, .40, .22, 0, rgb('#5b7885')); put.box(x, F + .06, z + .112, .26, .28, .012, 0, rgb('#8fa9b3')); for (let i = 0; i < 4; i++) { const a = T * .6 + i * 1.571 + sp * 6; put.box(x + Math.cos(a) * .055, F + .19 + Math.sin(a) * .055, z + .124, .03, .03, .012, 0, K.sun); } put.ball(x, F + .205, z + .124, .03, .03, .015, K.sun); if (sp > 0) put.glow(x, F + .22, z + .16, .8, [sp, sp * .3, sp * .2]); this.flash = Math.max(0, this.flash - dt * 1.4); }

      /* the belt and the gate */
      put.box((BX[0] + BX[1]) / 2, F, BZ, BX[0] - BX[1], .085, .17, 0, K.dark); for (let i = 0; i < 18; i++) { const x = BX[0] - ((T * .62 + i * .1) % (BX[0] - BX[1])); put.box(x, F + .086, BZ, .012, .003, .15, 0, rgb('#48707d')); }
      for (const s of [-1, 1]) put.box(GX, F, BZ + s * .125, .07, .36, .035, 0, K.white); put.box(GX, F + .34, BZ, .11, .075, .32, 0, this.model ? K.cyan : K.sun, this.model ? 3 : 0); for (let i = 0; i < 5; i++) { const on = this.model || (this.mask >> i) & 1; put.ball(GX + .058, F + .378, BZ - .11 + i * .055, .019, .019, .019, on ? SC[i] : K.steel, on ? 3 : 0); if (on) put.glow(GX + .07, F + .378, BZ - .11 + i * .055, .10, SC[i].map((v) => v * .7)); }
      if (this.model) { const y = F + .54; put.ball(GX, y, BZ, .06 + .006 * Math.sin(T * 4), .06, .06, K.cyan, 3); put.glow(GX, y, BZ, .7, [.25, .55, .7]); for (let i = 0; i < 10; i++) { const a = T * 1.1 + i * .628, r = .12 + .03 * Math.sin(T * 2 + i); put.glow(GX + Math.cos(a) * r, y + Math.sin(a * 1.7) * .07, BZ + Math.sin(a) * r, .06, [.6, .9, 1]); } }

      if (this.mode === 'rules' && f) {
        this.next -= dt; if (this.next <= 0) { this.next = .40; this.k = (this.k + 77) % 200; const p = PAY[this.k]; this.coins.push({ p, x: BX[0], s: 0, t: 0 }); }
        for (const c of this.coins) { c.t += dt; if (c.s === 0) { c.x -= .62 * dt; if (c.x < GX && !c.seen) { c.seen = 1; if (stops(c.p, this.mask, this.model)) { c.s = 1; c.t = 0; c.slot = this.n++ % 12; } } if (c.x < BX[1]) { c.s = 9; if (c.p.fraud) { this.thieves.push({ t: 0 }); if (this.thieves.length > 4) this.thieves.shift(); } } }
          let x = c.x, y = F + .088, z = BZ, col = K.amber, big = c.p.s[0] ? 1.35 : 1; if (c.s === 0 && c.x < GX - .05) col = c.p.fraud ? K.red : K.lime; if (c.s === 1) { const u = sm(c.t / .45), a = c.slot; x = mix(GX, TRAY[0] - .15 + (a % 4) * .10, u); z = mix(BZ, TRAY[1] - .06 + Math.floor(a / 4) * .06, u); y = F + .088 + Math.sin(u * 3.14) * .22 + u * .02; col = c.p.fraud ? K.red : K.amber; if (c.p.fraud && c.t > .7) { const w = sm((c.t - .7) / .5); x = mix(x, VAULT[0], w); z = mix(z, VAULT[1] + .12, w); y += Math.sin(w * 3.14) * .35 + w * .1; if (w >= 1) { c.s = 9; this.flash = 1; } } else if (!c.p.fraud) { if (c.t > .5 && !c.said) { c.said = 1; this.cross.push({ t: 0, i: this.n }); if (this.cross.length > 5) this.cross.shift(); } if (c.t > 4.5) c.s = 9; } }
          if (c.s === 9) continue; put.cyl(x, y, z, .046 * big, .018, .046 * big, col, 8); let q = 0; const m = c.p.s.reduce((a, b) => a + b, 0); if (c.s === 0) c.p.s.forEach((v, i) => { if (v) put.box(x + (q++ - (m - 1) / 2) * .036, y + .06, z, .028, .028, .028, 0, SC[i], 8); }); }
        this.coins = this.coins.filter((c) => c.s !== 9); put.box(TRAY[0], F, TRAY[1], .50, .07, .24, 0, K.wood); put.box(TRAY[0], F + .07, TRAY[1], .46, .006, .20, 0, rgb('#6e523c'));
        // every honest person who gets stopped comes to the counter about it
        this.cross.forEach((q, i) => { q.t += dt; const x = 7.26 + i * .115, a = sm(q.t / .3) * (1 - sm((q.t - 4.2) / .4)); if (a < .02) return; person(x, F, 1.88 + (i % 2) * .07, rgb(['#5fc4b0', '#f0906a', '#fbfaf5', '#c94f8a', '#2b3f6b'][q.i % 5]), q.i, S, { s: .95 * a, dry: 1, hop: Math.abs(Math.sin(T * 7 + i)) * .025 }); put.ball(x, F + .29, 1.88 + (i % 2) * .07, .026 * a, .034 * a, .026 * a, K.amber, 8); }); this.cross = this.cross.filter((q) => q.t < 4.7);
        // and every fraud that gets through leaves by the front door
        this.thieves.forEach((q) => { q.t += dt; const u = q.t / 2.3; if (u > 1) return; const P = [[5.95, 1.62], [6.15, 2.02], [6.62, 2.10], [6.72, 2.7], [5.6, 3.7]], s = u * 4, i = Math.min(3, Math.floor(s)), w = s - i, x = mix(P[i][0], P[i + 1][0], w), z = mix(P[i][1], P[i + 1][1], w), y = z > 2.55 ? KERB : F; person(x, y, z, K.black, 2, S, { s: 1.0, dry: 1, hop: Math.abs(Math.sin(q.t * 16)) * .035 }); put.box(x, y + .185, z + .032, .06, .018, .02, 0, K.white, 8); put.ball(x + .05, y + .10, z - .03, .045, .05, .045, K.red, 8); put.glow(x, y + .3, z, .35, [.7, .12, .08]); }); this.thieves = this.thieves.filter((q) => q.t < 2.3);
      }

      /* the reviewer's desk */
      if (this.mode === 'judge') {
        const [x, z] = DESK; put.box(x, F, z - .02, .34, .13, .16, 0, K.wood); put.box(x, F + .13, z - .02, .36, .012, .18, 0, rgb('#b98b62')); person(x - .02, F, z + .17, K.me, 1, S, { s: 1.0, dry: 1 }); put.cyl(x + .14, F + .142, z - .06, .008, .12, .008, K.black); put.ball(x + .12, F + .27, z - .05, .03, .022, .03, K.sun, 3); put.glow(x + .11, F + .25, z - .04, .5, [.5, .38, .16]);
        // the assistant: a small box with an opinion
        const bx = x - .28, by = F + .06 + Math.sin(T * 2.2) * .012; put.box(bx, by, z + .04, .12, .11, .10, 0, K.white); put.box(bx, by + .035, z + .092, .095, .055, .004, 0, K.black); for (const e of [-.022, .022]) put.box(bx + e, by + .05, z + .096, .016, Math.sin(T * 1.3) > .96 ? .004 : .024, .004, 0, K.cyan, 3); put.box(bx, by + .11, z + .04, .008, .04, .008, 0, K.steel); put.ball(bx, by + .16, z + .04, .014, .014, .014, K.cyan, 3); put.disc(bx, F + .012, z + .04, .09, .08, 0, [.05, .22, .28], .2);
        this.caseT += dt; const cs = CASES[this.kase]; if (cs) { let cx = x, cy = F + .34 + Math.sin(T * 2) * .012, cz = z - .06, col = K.amber, s = sm(this.caseT / .5); if (this.verdict) { const u = sm((this.caseT - .1) / .8); if (this.verdict.stop) { cx = mix(x, VAULT[0], u); cz = mix(cz, VAULT[1] + .12, u); cy = mix(cy, F + .2, u) + Math.sin(u * 3.14) * .3; if (u >= 1 && !this.verdict.f) { this.verdict.f = 1; this.flash = 1; } s = u >= 1 ? 0 : 1; } else { cx = mix(x, BX[1], u); cz = mix(cz, BZ, u); cy = mix(cy, F + .1, u) + Math.sin(u * 3.14) * .25; s = u >= 1 ? 0 : 1; } col = cs.stop ? K.red : K.lime; }
          if (s > .02) { put.cyl(cx, cy, cz, .085 * s, .03 * s, .085 * s, col, 8); put.glow(cx, cy + .02, cz, .55 * s, col.map((v) => v * .4)); const m = cs.s.reduce((a, b) => a + b, 0); let q = 0; if (!this.verdict) cs.s.forEach((v, i) => { if (v) put.box(cx + (q++ - (m - 1) / 2) * .062, cy + .10, cz, .046, .046, .046, T * .8, SC[i], 8); }); } }
      }
      void see;
    } };
  return M;
}

/* ---------- the card ---------- */
export function zigramCard(el, city) {
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], Z = city.life.bank, tabs = $$('.modes .chip'), legs = $$('.leg'), chips = $$('.signals .chip'), bars = $$('.scale i'), nums = $$('.scale b'), verdict = $('.verdict-r'), model = $('.model'), r = $('#slow'), out = $('output'), slow = $('.slow'), count = $('#count'), card = $('.board-card'), t0 = performance.now(); let last = 0, tries = 0, right = 0, decided = 0;
  const view = () => { const s = city.shots.zigram, c = Z.cam; s.t = c.t; s.w = c.w; s.h = c.h; s.yaw = c.yaw; s.pitch = c.pitch; s.rain = Z.rain; city.time('zigram', Z.hour); };
  const fit = () => { if (innerWidth >= 900) return; const c = card.getBoundingClientRect(), need = $('.act').getBoundingClientRect().bottom - c.top + 20, top = Math.min(card.offsetTop + 76, Math.max(64 + innerHeight * .27, innerHeight - need)); scrollTo({ top: scrollY + c.top - top, behavior: calm ? 'auto' : 'smooth' }); };
  const rate = () => { const k = Z.mode === 'speed' ? Math.pow(60, +r.value / 100) : 1; out.textContent = k < 1.5 ? 'Real speed' : `${Math.round(k)} times slower`; r.setAttribute('aria-valuetext', out.textContent); city.rate(1 / k); };
  const go = (m, user) => { Z.set(m, city.frozen); tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.m === m))); legs.forEach((l) => (l.hidden = l.dataset.leg !== m)); el.classList.toggle('riding', m !== 'speed' || !!user); rate(); if (m === 'judge') ask(); if (user) { sound.tone(m === 'speed' ? 150 : 210, .22, 'sine', .16, m === 'speed' ? 70 : 420); requestAnimationFrame(fit); } if (city.frozen) { view(); city.settle(); } };
  tabs.forEach((t) => t.addEventListener('click', () => go(t.dataset.m, true)));

  /* the speed of it. On a phone the card moves down first, or it would hide the very thing you slowed */
  const seen = () => { if (innerWidth >= 900) return; el.classList.add('riding'); requestAnimationFrame(fit); };
  r.addEventListener('input', () => { rate(); used('Slowed the city down'); sound.tone(700 - r.value * 4, .05, 'sine', .04); }); r.addEventListener('change', seen);
  slow.addEventListener('click', () => { seen(); const from = +r.value, to = from > 50 ? 0 : 100; used('Slowed the city down'); sound.tone(to ? 500 : 200, .6, 'sine', .08, to ? 120 : 520); tween(calm ? 1 : 900, (q) => { r.value = from + (to - from) * q; rate(); }).then(() => (slow.textContent = to ? 'Back to real speed' : 'Slow the city down')); });

  /* the rules */
  const tally = (user) => { const [c, f] = score(Z.mask, Z.model); $('.signals').classList.toggle('all', !!Z.model); bars[0].style.width = c / 20 * 100 + '%'; bars[1].style.width = Math.min(100, f / 120 * 100) + '%'; nums[0].textContent = `${c} of 20`; nums[1].textContent = `${f} of 180`; const won = c >= GOAL && f < LIMIT;
    verdict.textContent = Z.model ? `${c} caught, ${f} honest people stopped. No one signal decides it any more. The model weighs all five together.` : !Z.mask ? `Stop a payment if it's any of these. Can you catch ${GOAL} of the 20 frauds and stop fewer than ${LIMIT} honest people?` : tries >= 3 && !won ? `Hard, isn't it? There are 32 mixes of these rules. The best one that catches ${GOAL} still stops ${CLOSEST} honest people.` : f > 60 ? `You caught ${c}, and ${f} honest people are now at the counter asking why.` : c < 10 ? `Too gentle. ${20 - c} frauds still got away.` : `Closer. ${c} caught, but ${f} honest people were stopped too.`;
    if (user) { used('Wrote a fraud rule'); if (city.frozen) city.settle(); } };
  chips.forEach((c, i) => c.addEventListener('click', () => { if (Z.model) { Z.model = 0; model.setAttribute('aria-pressed', 'false'); model.textContent = 'Let a model weigh them'; } Z.mask ^= 1 << i; tries++; c.setAttribute('aria-pressed', String(!!((Z.mask >> i) & 1))); sound.tick(); tally(true); }));
  model.addEventListener('click', () => { Z.model = Z.model ? 0 : 1; model.setAttribute('aria-pressed', String(!!Z.model)); model.textContent = Z.model ? 'Back to my rules' : 'Let a model weigh them'; used('Switched on the model'); [440, 554, 659, 880].forEach((f, i) => sound.tone(f, .12, 'sine', .06, 0, i * .07)); tally(true); });

  /* the judgement */
  const q = $('.case'), ai = $('.ai'), log = $('.log'), acts = $$('.rule-on button'), nx = $('.next-case');
  const swap = (done) => { $('.rule-on').classList.toggle('gone', done); nx.classList.toggle('gone', !done); };
  function ask() { const c = CASES[Z.kase]; Z.caseT = 0; Z.verdict = null; if (!Z.kase) right = 0; q.textContent = c.q; ai.textContent = c.ai; log.textContent = `Alert ${Z.kase + 1} of ${CASES.length}`; swap(false); }
  acts.forEach((b, i) => b.addEventListener('click', () => { const c = CASES[Z.kase], stop = i === 0 ? 1 : 0, ok = stop === c.stop; right += ok; Z.verdict = { stop }; Z.caseT = 0; used('Judged a fraud alert'); q.textContent = (ok ? 'Good call. ' : 'Not this time. ') + c.r; const d = new Date(Date.now() + 5.5 * 36e5); log.textContent = `On the record: you ${stop ? 'stopped it' : 'let it through'} at ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}.`; nx.textContent = Z.kase < CASES.length - 1 ? 'Next alert' : `${right} of ${CASES.length} right. Go again`; swap(true); nx.focus({ preventScroll: true }); decided = performance.now(); ok ? sound.yes() : sound.bad(); if (city.frozen) city.settle(); }));
  nx.addEventListener('click', () => { if (performance.now() - decided < 450) return; Z.kase = (Z.kase + 1) % CASES.length; ask(); acts[0].focus({ preventScroll: true }); sound.tick(); if (city.frozen) city.settle(); });
  tally();
  return { enter() { if (Z.mode !== 'speed') go('speed'); Z.set('speed', true); view(); rate(); }, leave() { r.value = 0; slow.textContent = 'Slow the city down'; go('speed'); el.classList.remove('riding'); city.rate(1); },
    frame(S) { view(); if (S.now - last < 100) return; last = S.now; count.textContent = Math.floor((S.now - t0) / 1000 * 23.148).toLocaleString('en-IN'); } };
}
