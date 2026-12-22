const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Canvas that knows its size, redraws on resize and only animates while on screen.
function stage(cv, draw) {
  const x = cv.getContext('2d'); let W = 0, H = 0, on = false, raf = 0, run = false;
  const frame = (t) => { raf = 0; draw(x, W, H, t); if (on && run && !raf) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && W && on !== null) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); kick(); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) kick(); }).observe(cv);
  return { kick, play(v) { run = v; if (v) kick(); }, get w() { return W; }, get h() { return H; } };
}
const font = (w, s, st = 'normal') => `${w} ${s}px Schibsted, sans-serif`;

export const demos = {
  /* Bidgely: one meter line, taken apart */
  meter(el, { still }) {
    const N = 144, r = el.querySelector('input'), cv = el.querySelector('canvas');
    const g = (h, c, w) => Math.exp(-((h - c) ** 2) / (2 * w * w));
    const names = ['Lights and kitchen', 'Water heater', 'Air conditioning', 'Electric car', 'Fridge'];
    const cols = ['#ffe2b8', '#e79a86', '#9ec3f2', '#5f8ff0', '#c9d2dc'];
    const L = names.map((_, k) => Array.from({ length: N }, (_, i) => {
      const h = i / N * 24, j = Math.sin(i * 12.9898 + k * 78.2) * .5 + .5;
      return [.18 + .9 * g(h, 7.6, .8) + 1.25 * g(h, 20, 1.7) + .12 * j,
        1.7 * g(h, 6.6, .42) + 1.1 * g(h, 19.2, .35),
        (h > 12 ? 1 : 0) * (1.5 * g(h, 15.4, 2) + 1.35 * g(h, 22.6, 1.4)) * (.72 + .28 * Math.sign(Math.sin(i * .9))),
        h > 22.3 || h < 3.2 ? 2.3 : 0,
        .26 + .1 * Math.sign(Math.sin(i * .62))][k];
    }));
    const sum = L[0].map((_, i) => L.reduce((s, l) => s + l[i], 0)), top = Math.max(...sum) * 1.04;
    let cur = +r.value / 100, want = cur, touched = false;
    const s = stage(cv, (x, W, H) => {
      cur += (want - cur) * (still ? 1 : .16); if (Math.abs(want - cur) < .002) { cur = want; s.play(false); }
      x.clearRect(0, 0, W, H);
      const t = ease(cur), pad = 24, h = H - pad, X = (i) => i / (N - 1) * W, base = new Array(N).fill(0), band = h / 5;
      // stacked positions melt into one row per appliance
      for (let k = 4; k >= 0; k--) {
        const row = h - (4 - k) * band - 3, m = Math.max(...L[k]);
        x.beginPath();
        const lo = [], hi = [];
        for (let i = 0; i < N; i++) {
          const b = base[i], v = L[k][i];
          lo[i] = (h - b / top * h) * (1 - t) + row * t;
          hi[i] = (h - (b + v) / top * h) * (1 - t) + (row - v / m * band * .60) * t;
          base[i] += v;
        }
        x.moveTo(0, lo[0]); for (let i = 0; i < N; i++) x.lineTo(X(i), hi[i]); for (let i = N - 1; i >= 0; i--) x.lineTo(X(i), lo[i]);
        x.closePath(); x.globalAlpha = .10 + .90 * Math.min(1, cur * 2.2); x.fillStyle = cur < .02 ? css('--paint') : cols[k]; x.fill(); x.globalAlpha = 1;
        if (t > .55) { x.globalAlpha = (t - .55) / .45; x.fillStyle = css('--paint'); x.font = font(600, 15); x.textBaseline = 'alphabetic'; x.fillText(names[k], 0, row - band * .72); x.globalAlpha = 1; }
      }
      const a = 1 - Math.min(1, t * 1.6);
      if (a > 0) { x.globalAlpha = a; x.strokeStyle = css('--paint'); x.lineWidth = 2.5; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < N; i++) x.lineTo(X(i), h - sum[i] / top * h); x.stroke(); x.globalAlpha = 1; }
      x.fillStyle = css('--mute'); x.font = font(400, 14); x.textBaseline = 'bottom';
      [['Midnight', 0, 'left'], ['Noon', .5, 'center'], ['Midnight', 1, 'right']].forEach(([l, p, al]) => { x.textAlign = al; x.fillText(l, p * W, H); }); x.textAlign = 'left';
    });
    r.addEventListener('input', () => { touched = true; want = r.value / 100; s.play(true); });
    if (!still) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (!touched) { r.value = 100; want = 1; s.play(true); } }, 1100); } }, { threshold: .7 }).observe(cv);
  },

  /* Zintlr: the same word, 35% narrower */
  waits(el) {
    const a = el.querySelector('.was'), b = el.querySelector('.now'), box = a.parentElement;
    const width = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().width; };
    const go = () => {
      a.style.fontSize = b.style.fontSize = '100px';
      const size = 100 * box.clientWidth / width(a) * .995; a.style.fontSize = b.style.fontSize = size + 'px';
      let lo = 50, hi = 150; const goal = width(a) * .65;
      for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; b.style.fontStretch = m + '%'; width(b) > goal ? (hi = m) : (lo = m); }
    };
    document.fonts.ready.then(() => { go(); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; go(); } }); });
    const grid = el.querySelector('.gridded');
    el.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') === 'true';
      el.querySelectorAll('.chip').forEach((o) => o.setAttribute('aria-pressed', 'false'));
      if (on) delete grid.dataset.on; else { c.setAttribute('aria-pressed', 'true'); grid.dataset.on = c.dataset.g; }
    }));
  },

  /* Zigram: transactions at the real average rate */
  stream(el, { still }) {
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
    r.addEventListener('input', () => { slow = Math.round(Math.pow(50, r.value / 100)); sp.textContent = slow === 1 ? 'Real speed' : `${slow} times slower`; r.setAttribute('aria-valuetext', sp.textContent); });
    if (still) { r.value = 100; r.dispatchEvent(new Event('input')); }
    const tick = () => { n.textContent = Math.floor(performance.now() / 1000 * RATE).toLocaleString('en-IN'); };
    tick(); let iv = 0;
    new IntersectionObserver(([e]) => { clearInterval(iv); if (e.isIntersecting) { tick(); iv = setInterval(tick, still ? 2000 : 120); } }).observe(n);
  },

  /* Datahash: 100 tickets, then five paths */
  tickets(el, { still }) {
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
      const el = still ? 1e9 : t - t0; let moving = false, left = 0;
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
    b.forEach((c, i) => c.addEventListener('click', () => { if (five === !!i) return; five = !!i; b.forEach((o, j) => o.setAttribute('aria-pressed', String(i === j))); t0 = performance.now(); s.play(true); s.kick(); }));
  },

  /* Media.net: the same page, 25% apart */
  ads(el) {
    const p = [...el.querySelectorAll('.page')], b = el.querySelector('.btn'); let t = [];
    const go = () => { t.forEach(clearTimeout); p.forEach((x) => x.classList.remove('go', 'done')); void el.offsetWidth; p.forEach((x) => x.classList.add('go')); t = [setTimeout(() => p[1].classList.add('done'), 1800), setTimeout(() => { p[0].classList.add('done'); b.textContent = 'Load both again'; }, 2400)]; };
    b.addEventListener('click', go);
  },

  /* India Travel Atlas: every place he has collected, and nothing else */
  async india(el, { still }) {
    const cv = el.querySelector('canvas'), read = el.querySelector('.read'), first = read.innerHTML;
    // Two 16-bit numbers per place, latitude then longitude, as base64
    const txt = atob(await (await fetch(document.body.dataset.base + 'data/india.txt')).text());
    const buf = new Uint16Array(Uint8Array.from(txt, (c) => c.charCodeAt(0)).buffer), n = buf.length / 2;
    let names = null, asked = false, pick = -1, t0 = 0, PX = null, w0 = 0;
    const col = css('--blue'), hot = css('--garnet');
    const pos = (i, W, H) => [buf[i * 2 + 1] / 65535 * W, (1 - buf[i * 2] / 65535) * H];
    const s = stage(cv, (x, W, H, t) => {
      if (w0 !== W) { w0 = W; PX = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const p = pos(i, W, H); PX[i * 2] = p[0]; PX[i * 2 + 1] = p[1]; } }
      if (!t0) t0 = t;
      const k = still ? 1 : Math.min(1, (t - t0) / 1500), lim = n * k, r = Math.max(1.2, W / 460);
      x.clearRect(0, 0, W, H); x.fillStyle = col; x.globalAlpha = .78;
      x.beginPath(); for (let i = 0; i < lim; i++) { const X = PX[i * 2], Y = PX[i * 2 + 1]; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 6.3); } x.fill(); x.globalAlpha = 1;
      if (pick >= 0) { const X = PX[pick * 2], Y = PX[pick * 2 + 1]; x.strokeStyle = hot; x.fillStyle = hot; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.stroke(); x.beginPath(); x.arc(X, Y, 3.6, 0, 7); x.fill(); }
      s.play(k < 1);
    });
    const load = () => { if (!asked) { asked = true; fetch(document.body.dataset.base + 'data/india-names.json').then((r) => r.json()).then((d) => { names = d; label(); }); } };
    const label = () => { if (names && pick >= 0) { read.innerHTML = ''; read.append(names.n[pick]); const sm = document.createElement('small'); sm.textContent = names.s[names.i[pick]]; read.append(sm); } };
    const move = (e) => {
      load(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let b = -1, bd = 900;
      for (let i = 0; i < n; i++) { const dx = PX[i * 2] - mx, dy = PX[i * 2 + 1] - my, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } }
      if (b !== pick) { pick = b; b < 0 ? (read.innerHTML = first) : label(); s.kick(); }
    };
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  },

  /* Summits: every peak, west to east */
  async peaks(el, { still }) {
    const cv = el.querySelector('canvas'), read = el.querySelector('.read');
    const P = await (await fetch(document.body.dataset.base + 'data/peaks.json')).json(), top = 8849;
    // Even spacing in order of longitude: ranges keep their neighbours, oceans take no room.
    const order = P.map((_, i) => i).sort((a, b) => P[b][1] - P[a][1]);
    let pick = P.findIndex((p) => p[0] === 'Mount Everest'), t0 = 0;
    const far = [150, 164, 178], near = [38, 48, 62], hot = css('--garnet');
    const s = stage(cv, (x, W, H, t) => {
      if (!t0) t0 = t;
      const k = still ? 1 : ease(Math.min(1, (t - t0) / 1100)), n = P.length, h = H - 6;
      x.clearRect(0, 0, W, H);
      const tri = (i, c) => { const e = P[i][1] / top * h * k, X = (i + .5) / n * W, hw = Math.max(5, e * Math.min(.23, W / 3400)); x.fillStyle = c; x.beginPath(); x.moveTo(X - hw, H); x.lineTo(X - hw * .42, H - e * .55); x.lineTo(X, H - e); x.lineTo(X + hw * .34, H - e * .62); x.lineTo(X + hw, H); x.fill(); };
      for (const i of order) { const v = P[i][1] / top; const c = far.map((f, j) => Math.round(near[j] + (f - near[j]) * Math.pow(v, .9))); tri(i, `rgb(${c})`); }
      if (pick >= 0) { tri(pick, hot); }
      s.play(k < 1);
    });
    const label = () => { const p = P[pick]; read.innerHTML = ''; read.append(`${p[0]}, ${p[1].toLocaleString('en-IN')} m`); const sm = document.createElement('small'); sm.textContent = p[3]; read.append(sm); };
    label();
    const move = (e) => {
      const r = cv.getBoundingClientRect(), n = P.length, c = (e.clientX - r.left) / r.width * n, w = Math.max(3, n / r.width * 7); let b = -1, be = 0;
      for (let i = Math.max(0, Math.floor(c - w)); i < Math.min(n, c + w); i++) if (P[i][1] > be) { be = P[i][1]; b = i; }
      if (b >= 0 && b !== pick) { pick = b; label(); s.kick(); }
    };
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  },
};
