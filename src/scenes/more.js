import { clamp, stage, tween, seen, used, calm, $, $$, css } from './kit.js';
import { sound } from '../sound.js';

export const more = {
  /* Every number, on a station flap board */
  board(el) {
    const rows = $$('li', el), chips = $$('.chip', el), glyphs = '0123456789+-';
    const flap = (r, d) => { if (calm) return; $$('.v i', r).forEach((c, j) => { const end = c.dataset.c; if (end === ' ') return; let n = 4 + j * 2; const go = () => { if (n-- <= 0) { c.textContent = end; return; } c.textContent = glyphs[Math.random() * 12 | 0]; c.classList.remove('f'); void c.offsetWidth; c.classList.add('f'); setTimeout(go, 62); }; setTimeout(go, d); }); };
    const show = (f, user) => { let k = 0; chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === f))); rows.forEach((r) => { r.hidden = f !== 'all' && r.dataset.f !== f; if (!r.hidden) flap(r, k++ * 55); }); el.classList.remove('go'); void el.offsetWidth; requestAnimationFrame(() => el.classList.add('go')); if (user) { used('Read the flap board'); sound.tick(); } };
    chips.forEach((c) => c.addEventListener('click', () => show(c.dataset.f, true))); seen(el, () => show('time'), .15);
  },

  /* How I work: a train that stops at each step as you scroll */
  line(el) {
    const ol = $('ol', el), stops = $$('li', ol), train = $('.train', el); let cur = 0, raf = 0;
    /* on a phone the line runs down the page, on a laptop it runs across */
    const step = () => {
      raf = 0; const r = ol.getBoundingClientRect(), across = stops[1].offsetLeft > stops[0].offsetLeft, key = across ? 'offsetLeft' : 'offsetTop', add = across ? 0 : 16, first = stops[0][key] + add, last = stops.at(-1)[key] + add, g = across ? first + (last - first) * clamp((innerHeight * .86 - r.top) / (innerHeight * .62)) : clamp(innerHeight * .52 - r.top, first, last);
      cur += (g - cur) * (calm ? 1 : .14); train.style.transform = across ? `translate(${(cur - 4).toFixed(1)}px,-10px)` : `translateY(${cur.toFixed(1)}px)`; stops.forEach((s) => s.classList.toggle('on', s[key] <= cur + 6)); if (Math.abs(g - cur) > .4) raf = requestAnimationFrame(step);
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, { passive: true }); addEventListener('resize', step); step();
  },

  /* Skills: ten windows light up as you arrive, and one button opens the lift and the other floors */
  wall(el) {
    const wins = $$('li .sc', el), rest = $$('.unlit i', el), btn = $('#rest'), floors = $('#floors'), name = btn.textContent;
    if (!calm) { const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); wins.forEach((w, i) => w.animate([{ filter: 'brightness(.32) saturate(.5)' }, { filter: 'brightness(.32) saturate(.5)', offset: .6 }, { filter: 'none' }], { duration: 420, delay: i * 75, fill: 'backwards' })); }, { threshold: .25 }); io.observe(el); }
    const open = (v) => { rest.forEach((i, k) => (i.style.transitionDelay = calm || !v ? '0s' : k * 14 + 'ms')); el.classList.toggle('all', v); if (v) floors.removeAttribute('hidden'); else floors.setAttribute('hidden', 'until-found'); btn.setAttribute('aria-expanded', String(v)); btn.textContent = v ? 'Show just the ten' : name; };
    btn.addEventListener('click', () => { const v = btn.getAttribute('aria-expanded') !== 'true'; open(v); v ? sound.lift() : sound.tick(); if (v) floors.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); });
    /* Ctrl+F can find a word on a floor that's still closed. Open up, and send the lift there. */
    const found = () => { open(true); const k = $$('.pane', floors).findLastIndex((p) => !p.hidden); if (k > 0) $('.tower', floors).dataset.at = k; }; floors.addEventListener('beforematch', () => setTimeout(found)); if (!floors.hidden) found();
  },

  /* Skills: a lift with five floors */
  lift(el) {
    const floors = $$('[role=tab]', el), panes = $$('[role=tabpanel]', el), car = $('.car', el); let at = 0, busy = 0;
    const go = (k, user) => {
      const from = at; at = k; floors.forEach((f, j) => { f.setAttribute('aria-selected', String(j === k)); f.tabIndex = j === k ? 0 : -1; }); const id = ++busy, ms = calm || !user ? 0 : 260 + Math.abs(k - from) * 170;
      car.classList.remove('open'); car.style.transitionDuration = ms + 'ms'; car.style.transform = `translateY(${k * 100}%)`;
      const swap = () => { if (id !== busy) return; panes.forEach((p, j) => { p.hidden = j !== k && 'until-found'; }); car.classList.add('open'); if (user) { sound.lift(); if (!calm) $$('li', panes[k]).forEach((l, j) => l.animate([{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, delay: 60 + j * 38, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' })); } }; ms ? setTimeout(swap, ms) : swap();
      if (user) { used('Took the lift'); sound.tick(); }
    };
    floors.forEach((f, k) => { f.addEventListener('click', () => go(k, true)); f.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (k + d + floors.length) % floors.length; go(n, true); floors[n].focus(); } }); }); panes.forEach((p, k) => p.addEventListener('beforematch', () => go(k))); go(+el.dataset.at || 0);
  },

  /* The street: the auto on the road shows how far along you are */
  street(el) {
    const s = $('.street', el), auto = $('.ride', el), btn = $$('.walk button', el), w = $('.wheels', auto); let raf = 0, was = 0;
    const move = () => { raf = 0; const m = s.scrollWidth - s.clientWidth, k = m > 0 ? s.scrollLeft / m : 0; auto.style.transform = `translateX(${k * (el.clientWidth - auto.offsetWidth - 24)}px) scaleX(${s.scrollLeft < was - .5 ? -1 : 1})`; w.style.setProperty('--r', s.scrollLeft * 1.6 + 'deg'); was = s.scrollLeft; btn[0].disabled = k < .01; btn[1].disabled = k > .99; };
    s.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true }); addEventListener('resize', move); move();
    btn.forEach((b, i) => b.addEventListener('click', () => { const c = s.children[0].getBoundingClientRect().width + 20; s.scrollBy({ left: (i ? 1 : -1) * c, behavior: calm ? 'auto' : 'smooth' }); sound.tick(); }));
    auto.addEventListener('click', () => { sound.honk('auto'); if (!calm) auto.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); });
  },

  /* Keep it up */
  ball(el) {
    const cv = $('canvas', el), out = $('#keeps', el); let b = null, n = 0, best = 0, live = false; try { best = +localStorage.getItem('keeps') || 0; } catch {}
    const say = () => { out.innerHTML = `<b class="num">${n}</b> in a row${best ? `, best ${best}` : ''}`; };
    const s = stage(cv, (x, W, H, t) => {
      const R = Math.min(38, H * .13), floor = H - 16; if (!b || b.W !== W) b = { x: W / 2, y: floor - R, vx: 0, vy: 0, a: 0, W, t };
      const dt = Math.min(32, t - b.t) / 16.7; b.t = t;
      if (live) { b.vy += .42 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / R; if (b.x < R || b.x > W - R) { b.vx *= -.9; b.x = clamp(b.x, R, W - R); } if (b.y > floor - R) { b.y = floor - R; if (n) { best = Math.max(best, n); try { localStorage.setItem('keeps', best); } catch {} n = 0; say(); } b.vy *= -.52; b.vx *= .9; if (Math.abs(b.vy) < 1) { live = false; b.vy = 0; } } }
      x.clearRect(0, 0, W, H); x.fillStyle = '#2c6e4c'; x.fillRect(0, floor, W, 3); x.globalAlpha = .16; x.beginPath(); x.ellipse(b.x, floor + 6, R * clamp(1.15 - (floor - b.y) / H * .8, .3, 1.1), 5, 0, 0, 7); x.fill(); x.globalAlpha = 1;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip(); x.fillStyle = '#fbfaf5'; x.fillRect(-R, -R, R * 2, R * 2); const pent = (cx, cy, r, a0, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 5; i++) { const q = a0 + i * 1.25664; x.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r); } x.closePath(); x.fill(); }; x.strokeStyle = '#14262e'; x.lineWidth = 1.8; for (let i = 0; i < 5; i++) { const q = -1.5708 + i * 1.25664, h = q + .62832; x.beginPath(); x.moveTo(Math.cos(q) * R * .36, Math.sin(q) * R * .36); x.lineTo(Math.cos(q) * R * .72, Math.sin(q) * R * .72); x.lineTo(Math.cos(h) * R * .82, Math.sin(h) * R * .82); x.lineTo(Math.cos(q + 1.25664) * R * .72, Math.sin(q + 1.25664) * R * .72); x.stroke(); pent(Math.cos(q) * R * .98, Math.sin(q) * R * .98, R * .34, q + 3.14159, i % 2 ? css('--blue') : css('--garnet')); } pent(0, 0, R * .38, -1.5708, css('--blue')); x.beginPath(); x.arc(0, 0, R - 1, 0, 7); x.stroke(); x.restore(); s.play(live);
    });
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), dx = e.clientX - r.left - b.x, dy = e.clientY - r.top - b.y, R = Math.min(38, r.height * .13); if (Math.hypot(dx, dy) > R * 2) return; e.preventDefault(); live = true; b.vy = -Math.min(13, 9 + Math.random() * 1.5) * Math.sqrt(r.height / 300); b.vx = clamp(-dx / R * 2.6 + b.vx * .3, -5, 5); n++; b.t = performance.now(); say(); sound.pop(); used('Kept the ball up'); s.play(true); });
    say();
  },
};
