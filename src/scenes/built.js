import { css, ease, clamp, font, stage, seen, used, calm, $, $$, text, ints } from './kit.js';
import { sound } from '../sound.js';

// Two 16-bit numbers per place, latitude then longitude. Shared by the map and the radar.
let P_, N_; const places = () => (P_ ||= ints('india.txt', Uint16Array)); const names_ = () => (N_ ||= text('india-names.json').then(JSON.parse));

export const built = {
  /* India Travel Atlas: every place he has collected, and nothing else */
  async india(el) {
    const cv = el.querySelector('canvas'), read = el.querySelector('.read'), first = read.innerHTML;
    const buf = await places(), n = buf.length / 2;
    let names = null, asked = false, pick = -1, t0 = 0, PX = null, w0 = 0;
    const col = css('--blue'), hot = css('--garnet');
    const pos = (i, W, H) => [buf[i * 2 + 1] / 65535 * W, (1 - buf[i * 2] / 65535) * H];
    const s = stage(cv, (x, W, H, t) => {
      if (w0 !== W) { w0 = W; PX = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const p = pos(i, W, H); PX[i * 2] = p[0]; PX[i * 2 + 1] = p[1]; } }
      if (!t0) t0 = t;
      const k = calm ? 1 : Math.min(1, (t - t0) / 1500), lim = n * k, r = Math.max(1.2, W / 460);
      x.clearRect(0, 0, W, H); x.fillStyle = col; x.globalAlpha = .78;
      x.beginPath(); for (let i = 0; i < lim; i++) { const X = PX[i * 2], Y = PX[i * 2 + 1]; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 6.3); } x.fill(); x.globalAlpha = 1;
      if (pick >= 0) { const X = PX[pick * 2], Y = PX[pick * 2 + 1]; x.strokeStyle = hot; x.fillStyle = hot; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.stroke(); x.beginPath(); x.arc(X, Y, 3.6, 0, 7); x.fill(); }
      s.play(k < 1);
    });
    const load = () => { if (!asked) { asked = true; names_().then((d) => { names = d; label(); }); } };
    const label = () => { if (names && pick >= 0) { read.innerHTML = ''; read.append(names.n[pick]); const sm = document.createElement('small'); sm.textContent = names.s[names.i[pick]]; read.append(sm); } };
    const move = (e) => {
      load(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let b = -1, bd = 900;
      for (let i = 0; i < n; i++) { const dx = PX[i * 2] - mx, dy = PX[i * 2 + 1] - my, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } }
      if (b !== pick) { pick = b; b < 0 ? (read.innerHTML = first) : label(); s.kick(); }
    };
    cv.addEventListener('pointerdown', () => used('Explored the map of India')); cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  },


  /* Summits: every peak, west to east */
  async peaks(el) {
    const cv = el.querySelector('canvas'), read = el.querySelector('.read');
    const P = JSON.parse(await text('peaks.json')), top = 8849;
    // Even spacing in order of longitude: ranges keep their neighbours, oceans take no room.
    const order = P.map((_, i) => i).sort((a, b) => P[b][1] - P[a][1]);
    let pick = P.findIndex((p) => p[0] === 'Mount Everest'), t0 = 0;
    const far = [214, 232, 240], near = [40, 92, 110], hot = css('--garnet');
    const s = stage(cv, (x, W, H, t) => {
      if (!t0) t0 = t;
      const k = calm ? 1 : ease(Math.min(1, (t - t0) / 1100)), n = P.length, h = H - 6;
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
    cv.addEventListener('pointerdown', () => used('Walked the skyline')); cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  },

  /* Radius: what is really within reach of a city, from the same 5,383 places */
  async radar(el) {
    const buf = await places(), n = buf.length / 2, cv = $('canvas', el), r = $('input', el), b = $$('.chip', el), out = $('#within', el), name = $('.read', el);
    const lat = new Float32Array(n), lon = new Float32Array(n); for (let i = 0; i < n; i++) { lat[i] = 6 + buf[i * 2] / 65535 * 32; lon[i] = 68 + buf[i * 2 + 1] / 65535 * 30; }
    const C = { Bengaluru: [12.972, 77.594], Pune: [18.520, 73.857], Delhi: [28.614, 77.209], Kolkata: [22.573, 88.364] };
    let city = 'Bengaluru', km = +r.value, show = km, near = [], names = null, ping = -1, sweep = 0, last = 0;
    const build = () => { const [a, o] = C[city], k = Math.cos(a * Math.PI / 180); near = []; for (let i = 0; i < n; i++) { const dy = (lat[i] - a) * 111.2, dx = (lon[i] - o) * 111.2 * k, d = Math.hypot(dx, dy); if (d <= 305) near.push({ i, dx, dy, d, an: Math.atan2(dy, dx), lit: 0 }); } near.sort((p, q) => p.d - q.d); count(); };
    const count = () => { let c = 0; while (c < near.length && near[c].d <= km) c++; out.innerHTML = `<b class="num">${c.toLocaleString('en-IN')}</b> places within ${km} km of ${city}`; };
    const s = stage(cv, (x, W, H, t) => {
      const dt = Math.min(50, t - (last || t)); last = t; show += (km - show) * (calm ? 1 : .14); sweep = (sweep + dt * .0016) % (Math.PI * 2);
      const R = Math.min(W, H) / 2 - 6, cx = W / 2, cy = H / 2, q = R / Math.max(20, show), ink = css('--ink'), blue = css('--blue'), hot = css('--garnet');
      x.clearRect(0, 0, W, H); x.lineWidth = 1.2;
      for (const ring of [25, 50, 100, 200, 300]) { if (ring > show * 1.02) continue; x.strokeStyle = ink; x.globalAlpha = .22; x.beginPath(); x.arc(cx, cy, ring * q, 0, 7); x.stroke(); if (ring * q > 30) { x.globalAlpha = .75; x.fillStyle = ink; x.font = font(600, 13); x.fillText(ring + ' km', cx + 5, cy - ring * q + 15); } }
      if (!calm) { const g = x.createConicGradient ? x.createConicGradient(-sweep, cx, cy) : null; if (g) { g.addColorStop(0, 'rgba(31,111,168,.34)'); g.addColorStop(.14, 'rgba(31,111,168,0)'); g.addColorStop(1, 'rgba(31,111,168,0)'); x.globalAlpha = 1; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); } }
      for (const p of near) {
        if (p.d > show) break; const X = cx + p.dx * q, Y = cy - p.dy * q; let da = ((sweep - p.an) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (!calm) p.lit = Math.max(0, 1 - da / 1.5);
        x.globalAlpha = .45 + .55 * p.lit; x.fillStyle = blue; x.beginPath(); x.arc(X, Y, 1.7 + p.lit * 1.7, 0, 7); x.fill();
      }
      x.globalAlpha = 1; x.fillStyle = hot; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill();
      if (ping >= 0 && near[ping] && near[ping].d <= show) { const p = near[ping]; x.strokeStyle = hot; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + p.dx * q, cy - p.dy * q); x.stroke(); x.beginPath(); x.arc(cx + p.dx * q, cy - p.dy * q, 9, 0, 7); x.stroke(); }
      s.play(!calm || Math.abs(km - show) > .5);
    });
    r.addEventListener('input', () => { km = +r.value; ping = -1; count(); used('Swept the radar'); s.kick(); });
    b.forEach((c) => c.addEventListener('click', () => { city = c.textContent; ping = -1; b.forEach((o) => o.setAttribute('aria-pressed', String(o === c))); build(); used('Swept the radar'); sound.tick(); s.kick(); }));
    cv.addEventListener('pointerdown', async (e) => {
      const q = cv.getBoundingClientRect(), R = Math.min(q.width, q.height) / 2 - 6, k = Math.max(20, show) / R, mx = (e.clientX - q.left - q.width / 2) * k, my = -(e.clientY - q.top - q.height / 2) * k; let bd = 1e9; near.forEach((p, i) => { const d = (p.dx - mx) ** 2 + (p.dy - my) ** 2; if (d < bd && p.d <= km) { bd = d; ping = i; } });
      names ||= await names_(); const p = near[ping]; if (p) { name.textContent = ''; name.append(names.n[p.i]); const sm = document.createElement('small'); sm.textContent = `${Math.round(p.d)} km away, as the crow flies`; name.append(sm); } used('Swept the radar'); s.kick();
    });
    build();
  },

  /* The Great Atlas: land as dots, summits in garnet. Drag it. */
  async globe(el) {
    const cv = $('canvas', el), [ld, sm] = await Promise.all([ints('land.txt'), ints('summit-points.txt')]);
    const vec = (b) => { const n = b.length / 2, v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = b[i * 2] / 300 * Math.PI / 180, o = b[i * 2 + 1] / 180 * Math.PI / 180; v[i * 3] = Math.cos(a) * Math.sin(o); v[i * 3 + 1] = Math.sin(a); v[i * 3 + 2] = Math.cos(a) * Math.cos(o); } return v; };
    const A = vec(ld), B = vec(sm); let ry = -1.36, rx = .28, vy = .0022, drag = null;
    const s = stage(cv, (x, W, H) => {
      if (!drag) { ry -= calm ? 0 : vy; vy += (.0022 - vy) * .02; }
      const R = Math.min(W, H) / 2 - 4, cx = W / 2, cy = H / 2, cyy = Math.cos(ry), sy = Math.sin(ry), cxx = Math.cos(rx), sx = Math.sin(rx);
      x.clearRect(0, 0, W, H); const g = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); g.addColorStop(0, '#2b7a8c'); g.addColorStop(1, '#0e2f45'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
      const plot = (V, c, r0, r1) => { x.fillStyle = c; for (let i = 0; i < V.length; i += 3) { const X = V[i] * cyy + V[i + 2] * sy, Z0 = -V[i] * sy + V[i + 2] * cyy, Y = V[i + 1] * cxx - Z0 * sx, Z = V[i + 1] * sx + Z0 * cxx; if (Z < .02) continue; const r = r0 + r1 * Z; x.globalAlpha = .25 + .75 * Z; x.fillRect(cx + X * R - r / 2, cy - Y * R - r / 2, r, r); } x.globalAlpha = 1; };
      plot(A, '#dbe2e8', R / 150, R / 75); plot(B, '#ff6a5c', R / 130, R / 70); s.play(!calm || !!drag);
    });
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); used('Spun the globe'); s.play(true); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; vy = (e.clientX - drag[0]) * -.006; ry += (e.clientX - drag[0]) * -.006; rx = clamp(rx + (e.clientY - drag[1]) * .005, -1.1, 1.1); drag = [e.clientX, e.clientY]; });
    const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  },

  /* Cinematheque: 2,500 frames, one projector */
  films(el) {
    const cv = $('canvas', el); let mx = .5, my = .4, tx = .5, ty = .4, free = true;
    const s = stage(cv, (x, W, H, t) => {
      if (free) { tx = .5 + .44 * Math.sin(t / 2600); ty = .5 + .40 * Math.sin(t / 1700 + 1); } mx += (tx - mx) * .09; my += (ty - my) * .09;
      const C = W < 500 ? 50 : 100, RW = 2500 / C, cw = W / C, ch = H / RW, px = mx * W, py = my * H, R = W * .24;
      x.fillStyle = '#04333c'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 2500; i++) { const c = i % C, r = Math.floor(i / C), X = (c + .5) * cw, Y = (r + .5) * ch, d = Math.hypot(X - px, Y - py) / R, l = Math.max(0, 1 - d * d), f = calm ? 1 : .86 + .14 * Math.sin(t / 60 + i); const w = cw * (.70 + l * .25), h = ch * (.62 + l * .3); x.fillStyle = l > .01 ? `rgb(${Math.round(20 + 235 * l * f)},${Math.round(92 + 92 * l * f)},${Math.round(100 - 40 * l)})` : '#145c64'; x.fillRect(X - w / 2, Y - h / 2, w, h); }
      s.play(!calm);
    });
    cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); free = false; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; s.kick(); });
    cv.addEventListener('pointerdown', () => used('Aimed the projector')); cv.addEventListener('pointerleave', () => { free = true; });
  },

  /* CSR Copilot: a draft, a wrong number, a catch */
  check(el) {
    const line = $('.draft', el), rows = $$('.src tr', el), note = $('.verdict', el), b = $('.chip', el); let id = 0;
    const parts = [['Of '], ['600', 0, 1], [' patients randomised, '], ['579', 1, 0, '597'], [' received at least one dose.']]; const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
    async function play() {
      const me = ++id; line.textContent = ''; rows.forEach((r) => (r.className = '')); note.textContent = 'Drafting'; const nums = [];
      for (const [str, row, ok, fix] of parts) { const sp = document.createElement('span'); line.append(sp); for (const ch of str) { sp.textContent += ch; await wait(26); if (me !== id) return; } if (row != null) nums.push([sp, row, ok, fix]); }
      await wait(350); note.textContent = 'Checking each number against its table';
      for (const [sp, row, ok, fix] of nums) { if (me !== id) return; sp.className = 'num chk'; rows[row].className = 'look'; await wait(750); if (me !== id) return; if (ok) { sp.className = 'num ok'; rows[row].className = 'ok'; sound.yes(); } else { sp.className = 'num bad'; note.textContent = `${sp.textContent} isn't in the table`; sound.bad(); await wait(1300); if (me !== id) return; sp.textContent = fix; sp.className = 'num ok'; rows[row].className = 'ok'; sound.yes(); } await wait(400); }
      if (me === id) note.textContent = 'Both numbers match. Ready for a person to review.';
    }
    b.addEventListener('click', () => { used('Fact-checked a draft'); play(); }); seen(el, play, .5);
  },

  /* Canopy: 64 kinds of experience, seen from above */
  canopy(el) {
    const cv = $('canvas', el), T = Array.from({ length: 64 }, (_, i) => ({ c: i % 8, r: i >> 3, k: ((i * 37) % 64) / 64, s: 0 })); let mx = -9, my = -9;
    const greens = ['#1f5a3a', '#2a7048', '#3a8757', '#4f9c5f', '#8fae4a'];
    const s = stage(cv, (x, W, H, t) => {
      x.fillStyle = '#143b2a'; x.fillRect(0, 0, W, H); const cw = W / 8, ch = H / 8, R = Math.max(cw, ch) * .52;
      for (const o of T) { const sw = calm ? 0 : Math.sin(t / 1400 + o.k * 20) * 3, X = (o.c + .5) * cw + (o.k - .5) * cw * .3 + sw, Y = (o.r + .5) * ch + ((o.k * 7 % 1) - .5) * ch * .3 + sw * .6, d = Math.hypot(X - mx, Y - my); o.s += ((d < R * 2.3 ? 1 : 0) - o.s) * .12; const q = R * (.86 + o.k * .28 + o.s * .28);
        for (let j = 0; j < 3; j++) { x.fillStyle = greens[(Math.floor(o.k * 5) + j) % 5]; x.globalAlpha = .92; x.beginPath(); for (let a = 0; a <= 12; a++) { const an = a / 12 * Math.PI * 2 + o.k * 9 + j, rr = q * (1 - j * .28) * (1 + .13 * Math.sin(a * 2.6 + o.k * 30 + j * 2)); const xx = X + Math.cos(an) * rr - j * q * .10, yy = Y + Math.sin(an) * rr - j * q * .12; a ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.fill(); }
        if (o.s > .05) { x.globalAlpha = o.s; x.fillStyle = '#ffd21f'; for (let j = 0; j < 5; j++) { const an = j * 1.26 + o.k * 9; x.beginPath(); x.arc(X + Math.cos(an) * q * .5, Y + Math.sin(an) * q * .5, 2.6 * o.s, 0, 7); x.fill(); } } }
      x.globalAlpha = 1; s.play(!calm);
    });
    const mv = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; s.kick(); }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', (e) => { mv(e); used('Shook the canopy'); }); cv.addEventListener('pointerleave', () => { mx = my = -9; });
  },

  /* AI Leader Library: 954 topics, one book each, shelved in the order of the curriculum */
  async shelf(el) {
    const cv = el.querySelector('canvas'), read = el.querySelector('.read'), first = read.innerHTML, PART = [64, 56, 86, 107, 74, 33, 72, 91, 48, 57, 45, 45, 40, 40, 36, 36, 24], HUE = ['#1f5c86', '#3aa6dd', '#7d3fa0', '#d9472f', '#14715a', '#2f9a5f', '#d99100', '#e4573d', '#8a4a14', '#b23a24', '#5aa0c8', '#c94f8a', '#5a6fd0', '#4b7380', '#2b3f6b', '#c98a3c', '#5fa58c'];
    const rnd = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }, B = []; PART.forEach((n, p) => { for (let i = 0; i < n; i++) { const k = B.length; B.push({ p, w: .62 + rnd(k) * .8, h: .70 + rnd(k + 5000) * .24, up: 0 }); } });
    let L = null, w0 = 0, h0 = 0, pick = -1, t0 = 0, T = null, last = 0; const total = B.reduce((a, b) => a + b.w, 0);
    const lay = (W, H) => { const bw = Math.sqrt(W * H / (B.length * 1.02 * 7.4)), R = Math.max(4, Math.round(H / (bw * 7.4))), rh = H / R; let c = 0; B.forEach((b) => { const r = Math.min(R - 1, Math.floor(c / total * R)), x = (c / total * R - r) * (W - 12) + 6; b.r = r; b.x = x; b.W = b.w / total * R * (W - 12); b.y = (r + 1) * rh - Math.max(3, rh * .09); b.H = (rh * .91) * b.h; c += b.w; }); L = { R, rh }; };
    const s = stage(cv, (x, W, H, t) => {
      if (W !== w0 || H !== h0) { w0 = W; h0 = H; lay(W, H); } if (!t0) t0 = last = t; const dt = Math.min(50, t - last) / 1000; last = t; const k = calm ? 9 : (t - t0) / 900; let busy = k < 2;
      x.fillStyle = '#3d2417'; x.fillRect(0, 0, W, H);
      B.forEach((b, i) => { const want = i === pick ? 1 : 0; b.up = calm ? want : b.up + (want - b.up) * Math.min(1, dt * 16); if (Math.abs(want - b.up) > .01) busy = true; const inn = clamp((k - b.r / L.R - b.x / W * .5) * 3); if (!inn) return; const h = b.H * inn, y = b.y - h - b.up * L.rh * .16; x.fillStyle = HUE[b.p]; x.fillRect(b.x, y, b.W - .7, h); if (b.W > 3.4) { x.fillStyle = 'rgba(255,255,255,.34)'; x.fillRect(b.x + b.W * .2, y + h * .16, b.W * .5, Math.max(1, h * .07)); } });
      x.fillStyle = '#a86a3c'; for (let r = 1; r <= L.R; r++) x.fillRect(0, r * L.rh - Math.max(3, L.rh * .09), W, Math.max(3, L.rh * .09));
      if (pick >= 0) { const b = B[pick], bw = Math.max(9, b.W * 1.7), cx = clamp(b.x + b.W / 2, bw / 2 + 2, W - bw / 2 - 2), h = b.H * (1 + .18 * b.up), y = b.y - h - b.up * L.rh * .10; x.fillStyle = '#ffd15c'; x.fillRect(cx - bw / 2 - 2, y - 2, bw + 4, h + 4); x.fillStyle = HUE[b.p]; x.fillRect(cx - bw / 2, y, bw, h); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(cx - bw * .3, y + h * .16, bw * .6, Math.max(2, h * .07)); }
      s.play(busy);
    });
    const label = () => { if (!T || pick < 0) return; const q = T[pick]; read.innerHTML = ''; read.append(q[0]); const m = document.createElement('small'); m.textContent = q[1]; read.append(m); };
    const load = async () => { if (T) return; T = null; const A = JSON.parse(await text('atlas.json')); T = A.flatMap((p) => p[2].flatMap((m) => m[2].map((a) => [a[0], `${p[1]}, ${m[0]}`]))); label(); }; let asked = false;
    const move = (e) => { if (!L) return; if (!asked) { asked = true; load(); } const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, row = clamp(Math.floor((e.clientY - r.top) / L.rh), 0, L.R - 1); let b = -1, bd = 1e9; B.forEach((q, i) => { if (q.r === row) { const d = Math.abs(q.x + q.W / 2 - mx); if (d < bd) { bd = d; b = i; } } }); if (b !== pick) { pick = b; if (T) label(); else read.innerHTML = first; s.kick(); } };
    cv.addEventListener('pointerdown', () => used('Took a book down')); cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  },
};
