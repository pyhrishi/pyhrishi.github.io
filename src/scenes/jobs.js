import { css, ease, out3, clamp, font, stage, tween, seen, used, calm, $, $$ } from './kit.js';
import { sound } from '../sound.js';

export const jobs = {
  /* Bidgely: a day in one house, and the single line its meter sees */
  house(el) {
    const N = 144, r = $('input', el), cv = $('canvas', el), svg = $('svg', el), b = $$('.chip', el), kw = $('#kw', el), tm = $('#hm', el), what = $('#what', el);
    const g = (h, c, w) => Math.exp(-((h - c) ** 2) / (2 * w * w));
    const names = ['Lights and kitchen', 'Water heater', 'Air conditioning', 'Electric car', 'Fridge'], cols = ['#ffe2b8', '#e79a86', '#9ec3f2', '#5f8ff0', '#c9d2dc'];
    const L = names.map((_, k) => Array.from({ length: N }, (_, i) => {
      const h = i / N * 24, j = Math.sin(i * 12.9898 + k * 78.2) * .5 + .5;
      return [.18 + .9 * g(h, 7.6, .8) + 1.25 * g(h, 20, 1.7) + .12 * j, 1.7 * g(h, 6.6, .42) + 1.1 * g(h, 19.2, .35),
        (h > 12 ? 1 : 0) * (1.5 * g(h, 15.4, 2) + 1.35 * g(h, 22.6, 1.4)) * (.72 + .28 * Math.sign(Math.sin(i * .9))), h > 22.3 || h < 3.2 ? 2.3 : 0, .26 + .1 * Math.sign(Math.sin(i * .62))][k];
    }));
    const sum = L[0].map((_, i) => L.reduce((s, l) => s + l[i], 0)), top = Math.max(...sum) * 1.06;
    let cur = 0, want = 0, hour = +r.value, auto = !calm, last = 0, spin = 0;
    const parts = ['lights', 'heater', 'ac', 'car', 'fridge'].map((c) => $('.' + c, svg));
    const skyA = $('#hs-a', svg), skyB = $('#hs-b', svg), sun = $('.sun', svg), moon = $('.moon', svg), disc = $('.disc', svg), fan = $('.fan', svg);
    const mixc = (a, c, t) => `rgb(${a.map((v, i) => Math.round(v + (c[i] - v) * t))})`;
    function live() {
      const i = Math.min(N - 1, Math.floor(hour / 24 * N)), day = clamp(Math.sin((hour - 6) / 12 * Math.PI) * 2.2 + .25);
      parts.forEach((p, k) => p.classList.toggle('on', L[k][i] > [.42, .15, .12, .5, .3][k]));
      skyA.setAttribute('stop-color', mixc([22, 28, 48], [116, 160, 208], day)); skyB.setAttribute('stop-color', mixc([44, 52, 80], [236, 206, 178], clamp(day + .1 * g(hour, 6.5, 1))));
      const a = (hour - 6) / 12 * Math.PI, m = (hour + 6) % 24 / 12 * Math.PI;
      sun.setAttribute('transform', `translate(${200 - Math.cos(a) * 170} ${150 - Math.sin(a) * 118})`); moon.setAttribute('transform', `translate(${200 - Math.cos(m) * 170} ${150 - Math.sin(m) * 112})`);
      kw.textContent = sum[i].toFixed(1); tm.textContent = `${String(Math.floor(hour) % 24).padStart(2, '0')}:${String(Math.floor(hour % 1 * 6) * 10).padStart(2, '0')}`;
      const on = names.filter((_, k) => parts[k].classList.contains('on')); what.textContent = on.length ? on.join(', ') : 'Almost nothing';
      return sum[i];
    }
    const s = stage(cv, (x, W, H, t) => {
      const dt = Math.min(50, t - (last || t)); last = t;
      if (auto) { hour = (hour + dt / 1000 * 1.35) % 24; r.value = hour; }
      cur += (want - cur) * (calm ? 1 : .13); if (Math.abs(want - cur) < .002) cur = want;
      const load = live(); spin += load * dt * .09; disc.setAttribute('stroke-dashoffset', -spin); if (parts[2].classList.contains('on')) fan.setAttribute('transform', `rotate(${t * .9 % 360})`);
      x.clearRect(0, 0, W, H);
      const e = ease(cur), h = H - 24, X = (i) => i / (N - 1) * W, bs = new Array(N).fill(0), band = h / 5, now = Math.min(N - 1, hour / 24 * N);
      for (let k = 4; k >= 0; k--) {
        const row = h - (4 - k) * band - 3, m = Math.max(...L[k]), lo = [], hi = [];
        for (let i = 0; i < N; i++) { const bb = bs[i], v = L[k][i]; lo[i] = (h - bb / top * h) * (1 - e) + row * e; hi[i] = (h - (bb + v) / top * h) * (1 - e) + (row - v / m * band * .60) * e; bs[i] += v; }
        x.beginPath(); x.moveTo(0, lo[0]); for (let i = 0; i < N; i++) x.lineTo(X(i), hi[i]); for (let i = N - 1; i >= 0; i--) x.lineTo(X(i), lo[i]); x.closePath();
        x.globalAlpha = .10 + .90 * Math.min(1, cur * 2.2); x.fillStyle = cur < .02 ? '#f3f5f4' : cols[k]; x.fill(); x.globalAlpha = 1;
        if (e > .55) { x.globalAlpha = (e - .55) / .45; x.fillStyle = '#f3f5f4'; x.font = font(600, 14); x.fillText(names[k], 0, row - band * .72); x.globalAlpha = 1; }
      }
      const a = 1 - Math.min(1, e * 1.6);
      if (a > 0) { x.globalAlpha = a; x.strokeStyle = '#f3f5f4'; x.lineWidth = 2.5; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < N; i++) x.lineTo(X(i), h - sum[i] / top * h); x.stroke(); x.globalAlpha = 1; }
      x.fillStyle = css('--yellow'); x.fillRect(X(now) - 1, 0, 2, h); if (a > .5) { x.beginPath(); x.arc(X(now), h - sum[Math.floor(now)] / top * h, 5, 0, 7); x.fill(); }
      x.fillStyle = css('--mute'); x.font = font(400, 14); [['Midnight', 0, 'left'], ['Noon', .5, 'center'], ['Midnight', 1, 'right']].forEach(([l, p, al]) => { x.textAlign = al; x.fillText(l, p * W, H - 4); }); x.textAlign = 'left';
      s.play(auto || cur !== want || !calm);
    });
    r.addEventListener('input', () => { auto = false; hour = +r.value; used('Ran a day in the house'); s.kick(); });
    b.forEach((c, i) => c.addEventListener('click', () => { want = i; b.forEach((o, j) => o.setAttribute('aria-pressed', String(i === j))); used('Split a meter reading'); sound.tick(); s.play(true); }));
  },

  /* Zintlr: the same word, 35% narrower, and a crew of 14 */
  waits(el) {
    const a = $('.was', el), b = $('.now', el), box = a.parentElement;
    const width = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().width; };
    let target = 97;
    const go = () => {
      a.style.fontSize = b.style.fontSize = '100px'; b.style.transition = 'none';
      const size = 100 * box.clientWidth / width(a) * .995; a.style.fontSize = b.style.fontSize = size + 'px';
      let lo = 50, hi = 150; const goal = width(a) * .65;
      for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; b.style.fontStretch = m + '%'; width(b) > goal ? (hi = m) : (lo = m); }
      target = (lo + hi) / 2; void b.offsetWidth; b.style.transition = '';
    };
    document.fonts.ready.then(() => { go(); if (!calm) { b.style.transition = 'none'; b.style.fontStretch = '150%'; void b.offsetWidth; b.style.transition = ''; seen(box, () => setTimeout(() => { b.style.fontStretch = target + '%'; }, 350), .8); }
      let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; go(); } }); });
  },

  pit(el) {
    const svg = $('svg', el), car = $('.pitcar', svg), clock = $('#pit-t', el), crew = $$('.crew', svg), go = $$('[data-stop]', el), chips = $$('[data-g]', el), tyres = $$('.fresh', svg), old = $$('.worn', svg);
    const P = crew.map((c) => ({ c, x: +c.dataset.x, y: +c.dataset.y, tx: +c.dataset.tx, ty: +c.dataset.ty, d: +c.dataset.d, job: c.dataset.job }));
    let run = null;
    function pose(t, D) { // t in seconds from the moment the car stops
      const inn = -0.9, gone = D + .1;
      const cx = t < 0 ? -330 * Math.pow(clamp(-t / -inn), 2) : t > gone ? Math.pow((t - gone) * 2.1, 2) * 190 : 0;
      car.setAttribute('transform', `translate(${cx} ${t > .12 && t < D ? -1.5 : 0})`);
      for (const p of P) {
        const a = clamp((t - p.d * .1) / (D * .16)), z = clamp((t - D * .84 + p.d * .06) / (D * .16)), k = ease(a) * (1 - ease(z));
        let x = p.x + (p.tx - p.x) * k, y = p.y + (p.ty - p.y) * k;
        if (k > .9 && p.job === 'gun') { x += Math.sin(t * 60) * .7; }
        p.c.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }
      const off = clamp((t - D * .30) / (D * .22)), on = clamp((t - D * .46) / (D * .26));
      old.forEach((o) => { const s = +o.dataset.s; o.setAttribute('transform', `translate(${cx} ${s * ease(off) * 46})`); o.style.opacity = off >= 1 ? 0 : 1; });
      tyres.forEach((o) => { const s = +o.dataset.s; o.setAttribute('transform', `translate(${on >= 1 ? cx : 0} ${s * (1 - ease(on)) * 46})`); o.style.opacity = t < 0 ? 0 : clamp((t - D * .2) * 6); });
    }
    async function stop(D, btn) {
      run?.cancel(); go.forEach((o) => o.setAttribute('aria-pressed', String(o === btn)));
      let guns = 0; const at = [.22, .26, .62, .66];
      run = tween((D + 2) * 1000, (_, ms) => { const t = ms / 1000 - .9; pose(t, D); clock.textContent = clamp(t, 0, D).toFixed(1); while (guns < 4 && t > D * at[guns]) { sound.gun(); guns++; } if (guns === 4 && t > D) { sound.pass(); guns++; } });
      if (await run) { pose(-.9, D); await (run = tween(700, (k) => pose(-.9 * (1 - k), D))); }
    }
    pose(.0, 3); clock.textContent = '0.0';
    go.forEach((b) => b.addEventListener('click', () => { used('Ran a pit stop'); stop(+b.dataset.stop, b); }));
    chips.forEach((c) => c.addEventListener('click', () => { const on = c.getAttribute('aria-pressed') === 'true'; chips.forEach((o) => o.setAttribute('aria-pressed', 'false')); if (on) delete svg.dataset.on; else { c.setAttribute('aria-pressed', 'true'); svg.dataset.on = c.dataset.g; } sound.tick(); }));
    if (!calm) seen(svg, () => stop(3, go[0]).then(() => {}), .6);
  },

  /* Zigram: transactions at the real average rate */
  stream(el) {
    const RATE = 2e6 / 86400, cv = el.querySelector('canvas'), r = el.querySelector('input'), n = el.querySelector('#count'), sp = el.querySelector('#speed');
    const Y = css('--yellow'), G = css('--green'), D = css('--tarmac-2');
    let slow = 1, clock = 0, last = 0, next = 0, idx = 0, cells = [], cols = 0, rows = 0, S = 0;
    const s = stage(cv, (x, W, H, t) => {
      const c = W < 700 ? 16 : 34, sz = W / c, rw = Math.floor(H / sz);
      if (c !== cols || rw !== rows || Math.abs(sz - S) > .5) { cols = c; rows = rw; S = sz; cells = new Array(c * rw).fill(null); idx = 0; }
      const dt = Math.min(60, t - (last || t)); last = t; clock += dt / slow;
      while (next <= clock) { cells[idx % cells.length] = next; idx++; next += -Math.log(1 - Math.random()) * 1000 / RATE; }
      x.clearRect(0, 0, W, H);
      const g = Math.max(2, sz * .07);
      for (let i = 0; i < cells.length; i++) {
        const X = (i % cols) * sz, y = Math.floor(i / cols) * sz, b = cells[i];
        x.fillStyle = D; x.fillRect(X + g / 2, y + g / 2, sz - g, sz - g);
        if (b == null) continue;
        const a = clock - b;
        if (a < 80) { x.fillStyle = Y; x.fillRect(X + g / 2, y + g / 2, (sz - g) * (slow > 1 ? Math.max(.06, a / 80) : 1), sz - g); }
        else { const f = Math.max(0, 1 - (a - 80) / 5200); x.globalAlpha = .10 + .90 * f * f; x.fillStyle = G; x.fillRect(X + g / 2, y + g / 2, sz - g, sz - g); x.globalAlpha = 1; }
      }
      s.play(true);
    });
    r.addEventListener('input', () => { used('Slowed time to watch fraud checks'); slow = Math.round(Math.pow(50, r.value / 100)); sp.textContent = slow === 1 ? 'Real speed' : `${slow} times slower`; r.setAttribute('aria-valuetext', sp.textContent); });
    if (calm) { r.value = 100; slow = 50; sp.textContent = '50 times slower'; }
    const tick = () => { n.textContent = Math.floor(performance.now() / 1000 * RATE).toLocaleString('en-IN'); };
    tick(); let iv = 0;
    new IntersectionObserver(([e]) => { clearInterval(iv); if (e.isIntersecting) { tick(); iv = setInterval(tick, calm ? 2000 : 120); } }).observe(n);
  },


  /* Zigram: you are the human in the loop */
  review(el) {
    const A = [['₹49,999 sent five times in ten minutes, to an account opened today', 94, 1], ['₹1 as a test, then ₹95,000 a minute later', 91, 1], ['₹2,40,000 at 3:12 am, from a phone never seen before', 88, 1], ['₹1,20,000 to a hospital, first payment there', 46, 0], ['₹8,500 on groceries, twice the usual', 31, 0], ['₹15,000 rent, same day every month', 8, 0]];
    const card = $('.alert', el), txt = $('.what', el), risk = $('.risk', el), bar = $('.meterbar i', el), acts = $('.acts', el), pips = $$('.pips i', el), start = $('.start', el);
    let i = -1, ok = 0, t0 = 0;
    const put = () => { const a = A[i]; txt.textContent = a[0]; risk.textContent = `AI risk score ${a[1]} of 100`; bar.style.transform = `scaleX(${a[1] / 100})`; bar.style.background = a[1] > 70 ? 'var(--yellow)' : 'var(--green)'; if (!calm) card.animate([{ transform: 'translateX(60px) rotate(2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
    const begin = () => { i = 0; ok = 0; t0 = performance.now(); start.hidden = true; acts.hidden = false; card.classList.remove('end'); pips.forEach((p) => (p.className = '')); put(); acts.querySelector('button').focus({ preventScroll: true }); };
    const answer = async (stop) => {
      if (i < 0 || i >= A.length || card.dataset.busy) return; const right = stop === !!A[i][2]; ok += right; pips[i].className = right ? 'g' : 'y'; right ? sound.yes() : sound.bad(); card.dataset.busy = 1;
      if (!calm) await card.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${stop ? -130 : 130}%) rotate(${stop ? -8 : 8}deg)`, opacity: 0 }], { duration: 240, easing: 'ease-in' }).finished;
      delete card.dataset.busy; i++;
      if (i < A.length) return put();
      const s = ((performance.now() - t0) / 1000).toFixed(1); used('Reviewed six fraud alerts'); acts.hidden = true; start.hidden = false; start.textContent = 'Review them again'; card.classList.add('end');
      txt.textContent = `${ok} of 6 the way I'd call them, in ${s} seconds.`; risk.textContent = 'The riskiest came first because AI had already sorted the pile. That order is where the 30% came from.'; bar.style.transform = 'scaleX(0)'; i = -1;
    };
    start.addEventListener('click', begin); $('.stopit', el).addEventListener('click', () => answer(true)); $('.letit', el).addEventListener('click', () => answer(false));
    let x0 = null; card.addEventListener('pointerdown', (e) => { if (i >= 0) x0 = e.clientX; }); card.addEventListener('pointermove', (e) => { if (x0 != null && e.pressure) card.style.transform = `translateX(${e.clientX - x0}px) rotate(${(e.clientX - x0) / 30}deg)`; });
    const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; card.style.transform = ''; if (Math.abs(d) > 70) answer(d < 0); }; card.addEventListener('pointerup', up); card.addEventListener('pointercancel', () => { x0 = null; card.style.transform = ''; });
  },

  /* Datahash: 100 tickets, then five paths */
  tickets(el) {
    const cv = el.querySelector('canvas'), b = [...el.querySelectorAll('.chip')], out = el.querySelector('#left');
    let five = false, t0 = 0;
    // which 20 stay is spread evenly, so the queue visibly thins out
    const stay = (i) => (i * 7) % 100 < 20;
    const P = Array.from({ length: 100 }, (_, i) => ({ i, lane: (i * 3) % 5, d: ((i * 37) % 100) / 100, k: 0 }));
    let rank = 0; P.forEach((p) => { p.rank = stay(p.i) ? rank++ : -1; });
    const Y = css('--yellow'), G = css('--green'), Q = css('--tarmac-3');
    const s = stage(cv, (x, W, H, t) => {
      x.clearRect(0, 0, W, H);
      const q = Math.min(H * .92, W * .44), c = q / 10, r = c * .33, top = (H - q) / 2, x0 = q + c * 1.2, x1 = W - 2;
      const el = calm ? 1e9 : t - t0; let moving = false, left = 0;
      const ly = (l) => H * (.12 + .19 * l);
      const open = five ? Math.min(1, el / 500) : 1 - Math.min(1, el / 500);
      x.lineWidth = 3; x.lineCap = 'round';
      for (let l = 0; l < 5; l++) {
        x.strokeStyle = Q; x.beginPath();
        const yy = H / 2 + (ly(l) - H / 2) * ease(open);
        x.moveTo(q + 2, H / 2); x.bezierCurveTo(x0 + (x1 - x0) * .12, H / 2, x0 + (x1 - x0) * .10, yy, x0 + (x1 - x0) * .34, yy); x.lineTo(x1, yy); x.stroke();
      }
      for (const p of P) {
        const gx = (p.i % 10 + .5) * c, gy = top + (Math.floor(p.i / 10) + .5) * c;
        let X = gx, y = gy, col = Y, a = 1;
        if (!stay(p.i)) {
          const u = five ? Math.min(1, Math.max(0, (el - p.d * 1900) / 1500)) : 1 - Math.min(1, el / 600);
          if (u > 0 && u < 1) moving = true;
          if (u > 0) {
            col = G;
            const e = five ? u : ease(u), sx = q + 2;
            if (e < .22) { const f = e / .22; X = gx + (sx - gx) * f; y = gy + (H / 2 - gy) * f; }
            else { const f = (e - .22) / .78, bx = x0 + (x1 - x0) * .34; if (f < .4) { const v = f / .4, w = 1 - v; X = w * w * w * sx + 3 * w * w * v * (x0 + (x1 - x0) * .12) + 3 * w * v * v * (x0 + (x1 - x0) * .10) + v * v * v * bx; y = w * w * w * H / 2 + 3 * w * w * v * H / 2 + 3 * w * v * v * ly(p.lane) + v * v * v * ly(p.lane); } else { X = bx + (x1 - r - bx) * ((f - .4) / .6) * (.25 + .75 * ((p.i * 13) % 100) / 100); y = ly(p.lane); } }
          } else left++;
        } else left++;
        x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.arc(X, y, r, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
      out.textContent = left;
      if (el > 3600 && !moving) s.play(false);
    });
    b.forEach((c, i) => c.addEventListener('click', () => { if (five === !!i) return; five = !!i; if (five) { used('Cleared 80 support tickets'); sound.tick(); } b.forEach((o, j) => o.setAttribute('aria-pressed', String(i === j))); t0 = performance.now(); s.play(true); s.kick(); }));
  },


  /* Datahash: 150 connectors, three places to send events */
  flows(el) {
    const cv = $('canvas', el), H3 = ['Meta', 'Snap', 'Google'], cols = ['#5f8ff0', '#ffd21f', '#25cf74'], b = $$('.chip', el); let pick = -1, n = 0;
    const src = Array.from({ length: 150 }, (_, i) => ({ a: i / 149, hub: (i * 7 + (i % 5)) % 3, r: ((i * 37) % 100) / 100, v: .16 + ((i * 53) % 100) / 420, p: ((i * 61) % 100) / 100 }));
    const out = $('#evts', el);
    const s = stage(cv, (x, W, H, t) => {
      x.clearRect(0, 0, W, H); const hx = W * .84, hy = (k) => H * (.2 + .3 * k);
      const at = (o) => [8 + W * .13 * (1 - Math.pow(Math.abs(o.a - .5) * 2, 2)) + o.r * W * .05, 10 + o.a * (H - 20)];
      for (const o of src) {
        const [sx, sy] = at(o), ty = hy(o.hub), dim = pick >= 0 && pick !== o.hub, m = sx + (hx - sx) * .55;
        x.strokeStyle = cols[o.hub]; x.globalAlpha = dim ? .04 : pick < 0 ? .13 : .3; x.lineWidth = 1; x.beginPath(); x.moveTo(sx, sy); x.bezierCurveTo(m, sy, m, ty, hx, ty); x.stroke();
        x.globalAlpha = dim ? .2 : 1; x.fillStyle = '#b6bec8'; x.beginPath(); x.arc(sx, sy, 1.9, 0, 7); x.fill();
        if (!dim) for (let j = 0; j < 2; j++) { const u = calm ? o.p : (t / 1000 * o.v * (pick >= 0 ? 1.6 : 1) + o.p + j * .5) % 1, w = 1 - u, X = w * w * w * sx + 3 * w * w * u * m + 3 * w * u * u * m + u * u * u * hx, Y = w * w * w * sy + 3 * w * w * u * sy + 3 * w * u * u * ty + u * u * u * ty; x.fillStyle = cols[o.hub]; x.beginPath(); x.arc(X, Y, 2.1, 0, 7); x.fill(); }
      }
      H3.forEach((h, k) => { const beat = calm ? 0 : Math.max(0, Math.sin(t / 130 + k * 2)) * 2; x.globalAlpha = pick >= 0 && pick !== k ? .25 : 1; x.fillStyle = cols[k]; x.beginPath(); x.arc(hx, hy(k), W < 500 ? 13 + beat : 20 + beat, 0, 7); x.fill(); x.fillStyle = '#f3f5f4'; x.font = font(700, W < 500 ? 14 : 17); x.textAlign = 'center'; x.fillText(h, hx, hy(k) + (W < 500 ? 32 : 45)); }); x.textAlign = 'left'; x.globalAlpha = 1;
      s.play(!calm);
    });
    b.forEach((c, i) => c.addEventListener('click', () => { pick = pick === i ? -1 : i; b.forEach((o, j) => o.setAttribute('aria-pressed', String(pick === j))); used('Followed events to an ad platform'); sound.tick(); s.kick(); }));
  },

  /* Media.net: two auctions for the same ad, 25% apart */
  ads(el) {
    const p = $$('.page', el), b = $('.btn', el); let t = [];
    const go = () => {
      t.forEach(clearTimeout);
      p.forEach((x) => { x.classList.remove('go', 'done'); const bars = $$('.bids u', x), win = Math.floor(Math.random() * 5); bars.forEach((u, i) => { u.style.setProperty('--h', i === win ? .97 : .25 + Math.random() * .5); u.classList.toggle('win', i === win); }); });
      void el.offsetWidth; p.forEach((x) => x.classList.add('go'));
      t = [setTimeout(() => { p[1].classList.add('done'); sound.yes(); }, 1800), setTimeout(() => { p[0].classList.add('done'); sound.yes(); b.textContent = 'Race them again'; }, 2400)];
    };
    b.addEventListener('click', () => { used('Raced two ad auctions'); go(); }); if (!calm) seen($('.pages', el), () => setTimeout(() => { if (!p[0].classList.contains('go')) { go(); } }, 500), .8);
  },
};
