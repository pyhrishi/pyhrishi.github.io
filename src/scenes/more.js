import { ease, out3, clamp, stage, tween, seen, used, ran, calm, $, $$, css, font } from './kit.js';
import { sound } from '../sound.js';

export const more = {
  /* Every number on one screen, like a timing tower */
  board(el) {
    const list = $('.rows', el), rows = $$('li', list), chips = $$('.chip', el), digits = '0123456789';
    const roll = (v, d) => { const end = v.dataset.v; if (calm) return; tween(520 + d, (k) => { const n = Math.floor(end.length * k); v.textContent = [...end].map((c, i) => (i < n || !/\d/.test(c) ? c : digits[Math.random() * 10 | 0])).join(''); }).then(() => (v.textContent = end)); };
    seen(list, () => rows.forEach((r, i) => { r.style.setProperty('--d', i * 45 + 'ms'); r.classList.add('in'); roll($('.v', r), i * 60); }), .12);
    chips.forEach((c) => c.addEventListener('click', () => {
      const f = c.dataset.f, was = new Map(rows.map((r) => [r, r.hidden ? null : r.getBoundingClientRect().top])); chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
      rows.forEach((r) => { r.hidden = f !== 'all' && r.dataset.f !== f; }); used('Sorted the numbers'); sound.tick(); if (calm) return;
      rows.forEach((r) => { if (r.hidden) return; const a = was.get(r), b = r.getBoundingClientRect().top; r.animate(a == null ? [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }] : [{ transform: `translateY(${a - b}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); if (a == null) roll($('.v', r), 0); });
    }));
  },

  /* How I work: one lap, five corners, driven by the scroll */
  lap(el) {
    const path = $('.road', el), rub = $('.rubber', el), car = $('.lapcar', el), dots = $$('.corner', el), steps = $$('.step', el), len = path.getTotalLength(), box = $('.stick', el); let at = -1, cur = 0, raf = 0;
    const stops = [.07, .27, .47, .68, .90]; dots.forEach((d, i) => { const p = path.getPointAtLength(len * stops[i]); d.setAttribute('transform', `translate(${p.x} ${p.y})`); });
    rub.style.strokeDasharray = len;
    const place = (u) => { const a = path.getPointAtLength(len * clamp(u, 0, .9999)), b = path.getPointAtLength(len * clamp(u + .004, 0, 1)); if (Math.hypot(b.x - a.x, b.y - a.y) > .001) car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(.082)`); rub.style.strokeDashoffset = len * (1 - u); };
    const goal = () => { const r = el.getBoundingClientRect(), span = r.height - box.offsetHeight; return clamp(-r.top / span); };
    const step = () => { raf = 0; const g = goal(); cur += (g - cur) * (calm ? 1 : .16); place(cur); const n = Math.min(4, Math.floor(g * 4.999)); if (n !== at) { at = n; steps.forEach((s, i) => s.classList.toggle('on', i === n)); dots.forEach((d, i) => d.classList.toggle('on', i <= n)); } if (Math.abs(g - cur) > .0005) raf = requestAnimationFrame(step); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, { passive: true }); step();
  },

  /* Skills on a steering wheel */
  wheel(el) {
    const w = $('.wheel', el), rot = $('.rot', el), knob = $('.knob', el), btns = $$('.wb', el), tabs = $$('.tab', el), panes = $$('.pane', el), leds = $$('.leds i', el), scr = $('.scr b', el), num = $('.scr span', el); let i = 0, t = null;
    const light = async (n) => { t?.cancel(); t = tween(420, (k) => leds.forEach((l, j) => l.classList.toggle('on', j < Math.ceil(k * n)))); await t; };
    const pick = (k, user) => {
      const dir = k > i ? 1 : -1; i = k; tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === k)); b.tabIndex = j === k ? 0 : -1; }); btns.forEach((b, j) => b.classList.toggle('on', j === k)); panes.forEach((p, j) => { p.hidden = j !== k; });
      scr.textContent = tabs[k].textContent; const items = $$('li', panes[k]); num.textContent = items.length + ' skills'; knob.style.transform = `rotate(${-60 + k * 30}deg)`; light(items.length + 3);
      if (user) { used('Turned the skills dial'); sound.tick(); }
      if (!calm && user) { rot.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${dir * 13}deg)`, offset: .35 }, { transform: `rotate(${dir * -3}deg)`, offset: .7 }, { transform: 'rotate(0)' }], { duration: 620, easing: 'ease-in-out' }); items.forEach((l, j) => l.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, delay: j * 32, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' })); }
    };
    tabs.forEach((b, k) => { b.addEventListener('click', () => pick(k, true)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + tabs.length) % tabs.length; pick(n, true); tabs[n].focus(); } }); });
    btns.forEach((b, k) => b.addEventListener('click', () => pick(k, true))); $('.dial', el).addEventListener('click', () => pick((i + 1) % tabs.length, true));
    pick(0); seen(w, () => light(10));
    // the wheel leans a little towards the pointer
    if (!calm && matchMedia('(hover:hover)').matches) el.addEventListener('pointermove', (e) => { const r = w.getBoundingClientRect(); w.style.transform = `rotate(${clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1) * 5}deg)`; });
  },

  /* Keep it up */
  ball(el) {
    const cv = $('canvas', el), out = $('#keeps', el); let b = null, n = 0, best = 0, live = false; try { best = +localStorage.getItem('keeps') || 0; } catch {}
    const say = () => { out.innerHTML = `<b class="num">${n}</b> in a row${best ? `, best ${best}` : ''}`; };
    const s = stage(cv, (x, W, H, t) => {
      const R = Math.min(38, H * .13), floor = H - 16; if (!b || b.W !== W) b = { x: W / 2, y: floor - R, vx: 0, vy: 0, a: 0, W, t };
      const dt = Math.min(32, t - b.t) / 16.7; b.t = t;
      if (live) { b.vy += .42 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / R; if (b.x < R || b.x > W - R) { b.vx *= -.9; b.x = clamp(b.x, R, W - R); } if (b.y > floor - R) { b.y = floor - R; if (n) { best = Math.max(best, n); try { localStorage.setItem('keeps', best); } catch {} n = 0; say(); } b.vy *= -.52; b.vx *= .9; if (Math.abs(b.vy) < 1) { live = false; b.vy = 0; } } }
      x.clearRect(0, 0, W, H); x.fillStyle = css('--ink'); x.fillRect(0, floor, W, 3); x.globalAlpha = .16; x.beginPath(); x.ellipse(b.x, floor + 6, R * clamp(1.15 - (floor - b.y) / H * .8, .3, 1.1), 5, 0, 0, 7); x.fill(); x.globalAlpha = 1;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip(); x.fillStyle = css('--blue'); x.fillRect(-R, -R, R * 2, R * 2); x.fillStyle = css('--garnet'); for (let i = -2; i <= 2; i += 2) x.fillRect(i * R * .4 - R * .2, -R, R * .4, R * 2); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.beginPath(); x.arc(-R * 1.1, 0, R * .9, -1, 1); x.stroke(); x.beginPath(); x.arc(R * 1.1, 0, R * .9, 2.1, 4.2); x.stroke(); x.restore(); s.play(live);
    });
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), dx = e.clientX - r.left - b.x, dy = e.clientY - r.top - b.y, R = Math.min(38, r.height * .13); if (Math.hypot(dx, dy) > R * 2) return; e.preventDefault(); live = true; b.vy = -Math.min(13, 9 + Math.random() * 1.5) * Math.sqrt(r.height / 300); b.vx = clamp(-dx / R * 2.6 + b.vx * .3, -5, 5); n++; b.t = performance.now(); say(); sound.kick(); used('Kept the ball up'); s.play(true); });
    say();
  },

  /* The flag, and your race report */
  flag(el) {
    const cv = $('canvas', el); let gust = 0, mx = .5;
    const s = stage(cv, (x, W, H, t) => {
      x.clearRect(0, 0, W, H); const C = 40, Rw = 22, fw = W * .86, fh = Math.min(H * .74, fw * .62), ox = W * .07, oy = (H - fh) / 2, T = calm ? 1 : t / 1000; gust *= .97;
      const pt = (u, v) => { const a = u * (13 + gust * 26), w = Math.sin(u * 7.5 - T * 4.6 + v * .9) * a + Math.sin(u * 13 - T * 7.1 + v * 2.2) * a * .32; return [ox + u * fw + Math.cos(u * 7.5 - T * 4.6) * u * 7, oy + v * fh + w + u * u * 12]; };
      for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) { const u = i / C, v = j / Rw, u1 = (i + 1) / C, v1 = (j + 1) / Rw, a = pt(u, v), b = pt(u1, v), c = pt(u1, v1), d = pt(u, v1); const sl = clamp((b[1] - a[1]) / (fw / C) * .9, -1, 1), dark = (Math.floor(u * 10) + Math.floor(v * 5.99)) % 2; const l = dark ? 26 + sl * -16 : 236 + sl * -58; x.fillStyle = `rgb(${l | 0},${(l + (dark ? 4 : 2)) | 0},${(l + (dark ? 10 : 4)) | 0})`; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + .7, b[1]); x.lineTo(c[0] + .7, c[1] + .7); x.lineTo(d[0], d[1] + .7); x.fill(); }
      x.fillStyle = '#b6bec8'; x.fillRect(ox - 7, oy - 14, 7, H); s.play(!calm);
    });
    cv.addEventListener('pointerdown', () => { gust = 1; used('Waved the flag'); }); cv.addEventListener('pointermove', (e) => { gust = Math.min(1, gust + Math.abs(e.movementX || 0) / 260); });
  },
};
