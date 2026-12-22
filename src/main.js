import { $, $$, calm, clamp, tween, used, ran, seen } from './scenes/kit.js';
import { sound } from './sound.js';

const canvas = $('#city'), hero = $('.hero'), stops = $$('[data-shot]'), pins = $$('.pin'), root = document.documentElement;
const bengaluru = () => { if (window.__hour != null) return window.__hour; const d = new Date(Date.now() + 5.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; };
const wide = () => innerWidth >= 900;
let city = null, PIN = {}, jump = null;

/* ---------- where the city sits on the screen for each view ---------- */
function area(name, W, H) {
  if (name === 'hero') { const short = H <= 560 && W >= 560; if (W < 900 && !short) { const t = $('.hero .say').offsetHeight + 40, h = H - t - 58; return { x: 0, y: 62, w: W, h: Math.max(220, h) }; } return { x: W * .37, y: 54, w: W * .63, h: H - 54 }; }
  if (name === 'sky') return wide() ? { x: W * .34, y: 0, w: W * .66, h: H } : { x: 0, y: 64, w: W, h: H * .59 - 64 };
  return wide() || (H <= 560 && W >= 560) ? { x: Math.min(W * .42, 600), y: 70, w: W - Math.min(W * .42, 600) - 20, h: H - 100 } : { x: 0, y: 64, w: W, h: H * .57 - 72 };
}

/* ---------- the camera follows the page ---------- */
function where() {
  const H = innerHeight; let name = 'hero'; for (const s of stops) if (s.getBoundingClientRect().top < H * .52) name = s.dataset.shot; return name;
}
let skyUntil = 0;
function follow() { if (!city) return; let n = where(); if (jump) n = jump; if (n === 'tea' && performance.now() < skyUntil) n = 'sky'; if (n !== city.shot) { city.look(n); act[n]?.enter?.(); } }
addEventListener('scroll', follow, { passive: true }); addEventListener('scrollend', () => { if (jump) { jump = null; follow(); } });
function visit(id) { const el = document.getElementById(id); jump = null; const go = () => { if (city && !calm) { jump = id; city.look(id); act[id]?.enter?.(); setTimeout(() => { if (jump === id) { jump = null; follow(); } }, 2600); } el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + id); }; if (city && !city.frozen) { city.bounce(id); sound.pop(); setTimeout(go, 330); } else go(); }
pins.forEach((p) => p.addEventListener('click', (e) => { e.preventDefault(); used('Tapped a building'); visit(p.dataset.id); }));

/* ---------- each frame: pins ride on their buildings, the clock ticks, the words stay readable ---------- */
const now = $('#now'), clockBtn = $('#clock'); let shown = '', sky = '';
const hhmm = (h) => { const m = Math.floor(h * 60 + .001) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const lum = (c) => c[0] * .30 + c[1] * .59 + c[2] * .11;
function onframe(S, screen) {
  const h = city?.lapsing ? hhmm(S.hour) : hhmm(bengaluru()); if (h !== shown) now.textContent = shown = h;
  const k = (lum(S.light.top) > .50 ? 'T' : 't') + (lum(S.light.bot) > .42 ? 'B' : 'b') + (lum(S.light.mid) > .45 ? 'M' : 'm'); if (k !== sky) { sky = k; root.classList.toggle('sky-top', k[0] === 'T'); root.classList.toggle('sky-bot', k[1] === 'B'); root.classList.toggle('sky-mid', k[2] === 'M'); }
  const show = S.focus === 'hero' && S.intro > 1.9; pins.forEach((p, i) => { p.classList.toggle('on', show && S.intro > 1.9 + i * .12); if (S.focus === 'hero') { const [x, y] = screen(...PIN[p.dataset.id]); p.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } });
  act[S.focus]?.frame?.(S);
}

/* ---------- start ---------- */
async function start() {
  const { createCity, probe, PIN: P } = await import('./city/index.js'); PIN = P; const kind = window.__gpu || probe();
  if (!kind) return document.body.classList.add('flat');
  // Without a real GPU a still picture stands in until someone actually does something.
  if (kind === 'soft') { document.body.classList.add('flat'); await new Promise((r) => ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'].forEach((e) => addEventListener(e, r, { once: true, passive: true }))); }
  await Promise.all([document.fonts.load('800 40px Baloo'), document.fonts.load('700 40px BalooKn', 'ಬ')]).catch(() => {});
  try { city = await createCity(canvas, { kind, still: calm, hour: bengaluru, area, onframe, onlapse: (h) => { clockBtn.classList.toggle('run', h != null); }, lean: () => lean }); } catch (e) { console.warn(e); }
  if (!city) return document.body.classList.add('flat');
  document.body.classList.remove('flat'); canvas.classList.add('ready'); window.__city = city; city.life.sky.on = () => sound.boom();
  const first = where(); if (first !== 'hero') { city.look(first, true); act[first]?.enter?.(); } else city.poke();
  new ResizeObserver(() => city.resize()).observe(canvas); $$('.act').forEach((a) => (a.hidden = false)); city.resize();
  const vis = new Set(), run = () => city.run(vis.size > 0 && !document.hidden), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))); run(); }); [hero, ...stops].forEach((s) => io.observe(s)); document.addEventListener('visibilitychange', run);
  if (city.frozen) { setInterval(() => { if (!document.hidden && city.shot === 'hero') city.poke(); }, 60000); }
}
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60)); if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start));

/* ---------- touch the city: turn it, tap a building, honk at an auto ---------- */
let lean = 0, d = null; addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lean += ((e.clientX / innerWidth - .5) * -5 - lean) * .06; }, { passive: true });
const hits = [hero, ...stops];
hits.forEach((s) => {
  s.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input,.board-card,.say')) return; d = { x: e.clientX, y: e.clientY, x0: e.clientX, v: 0, t: e.timeStamp, id: e.pointerId, moved: 0 }; });
  s.addEventListener('pointermove', (e) => { if (!d || !city || e.pointerId !== d.id) { if (e.pointerType === 'mouse' && city && s === hero) s.style.cursor = city.pick(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; } const dx = e.clientX - d.x; d.moved += Math.abs(dx); if (d.moved > 6) { city.drag(dx); d.v = d.v * .6 + dx / Math.max(1, e.timeStamp - d.t) * .4; } d.x = e.clientX; d.t = e.timeStamp; });
  const up = (e) => { if (!d) return; const q = d; d = null; city?.drop(q.moved > 6 ? q.v : 0); if (e.type === 'pointerup' && q.moved <= 6 && Math.abs(e.clientY - q.y) < 8 && city) tap(e.clientX, e.clientY); if (q.moved > 40) used('Turned the city'); };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});
function tap(x, y) { const p = city.pick(x, y); if (!p) return; if (p.vehicle) { city.life.honk(p.vehicle, performance.now()); sound.honk(p.vehicle.kind); used('Honked at traffic'); return; } if (p.building === 'clock') { playDay(); return; } const id = p.building === 'tea' ? 'contact' : p.building; if (city.shot === 'hero') { used('Tapped a building'); visit(id); } else { city.bounce(p.building); sound.pop(); } }
function playDay() { if (!city || city.frozen) return; if (city.shot !== 'hero') scrollTo({ top: 0, behavior: 'smooth' }); const go = () => { if (city.lapse()) { used('Played a whole day'); sound.chime(); } }; city.shot === 'hero' ? go() : setTimeout(go, 1500); }
clockBtn.addEventListener('click', playDay); now.textContent = hhmm(bengaluru()); setInterval(() => { if (!city?.lapsing) now.textContent = hhmm(bengaluru()); }, 5000);

/* ---------- the five jobs ---------- */
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
const life = () => city?.life, settle = () => city?.settle();
const act = {
  bidgely: (() => { const el = $('#bidgely'), chips = $$('[data-k]', el), split = $('.split', el), tell = $('.tell', el), cv = $('canvas', el), x = cv.getContext('2d'), kw = $('#kw'), hist = [], COL = { fridge: '#5aa0c8', lights: '#ffd15c', washer: '#8fd0b5', ac: '#3a6fb0', geyser: '#e4573d' }, NAME = { geyser: 'the geyser', ac: 'the AC', washer: 'the washing machine', lights: 'the lights and TV' }; let last = 0, both = false;
    chips.forEach((c) => c.addEventListener('click', () => { const h = life()?.home; if (!h) return; const k = c.dataset.k, on = !h.on[k]; h.on[k] = on ? 1 : 0; c.setAttribute('aria-pressed', String(on)); tell.textContent = `${on ? 'Up' : 'Down'} ${h.kw[k].toFixed(1)} kW in one step. That's ${NAME[k]} going ${on ? 'on' : 'off'}.`; used('Read a smart meter'); sound.tone(on ? 520 : 390, .12); if (city.frozen) { settle(); for (let i = 0; i < 160; i++) hist.push({ ...h.lvl }); draw(); } }));
    split.addEventListener('click', () => { both = !both; split.setAttribute('aria-pressed', String(both)); used('Read a smart meter'); sound.tick(); draw(); });
    const draw = () => { const W = cv.clientWidth, H = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), h = life().home; if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H); const n = 160, top = 4.6, X = (i) => W - (hist.length - 1 - i) / (n - 1) * W, Y = (v) => H - 3 - v / top * (H - 10); x.strokeStyle = '#d5dfe0'; x.lineWidth = 1; for (const v of [1, 2, 3, 4]) { x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke(); }
      const line = (f) => { x.beginPath(); hist.forEach((p, i) => (i ? x.lineTo(X(i), Y(f(p))) : x.moveTo(X(i), Y(f(p))))); }; if (both) { let base = () => 0; for (const k in COL) { const b = base, t = (p) => b(p) + p[k] * h.kw[k]; line(t); for (let i = hist.length - 1; i >= 0; i--) x.lineTo(X(i), Y(b(hist[i]))); x.closePath(); x.fillStyle = COL[k]; x.fill(); base = t; } } x.strokeStyle = '#14262e'; x.lineWidth = 2.5; x.lineJoin = 'round'; line((p) => { let s = 0; for (const k in p) s += p[k] * h.kw[k]; return s; }); x.stroke(); kw.textContent = h.total().toFixed(1); };
    return { frame(S) { if (S.now - last < 60) return; last = S.now; hist.push({ ...life().home.lvl }); if (hist.length > 160) hist.shift(); draw(); }, enter() { if (city.frozen && !hist.length) { settle(); for (let i = 0; i < 160; i++) hist.push({ ...life().home.lvl }); draw(); } } }; })(),
  zintlr: (() => { const el = $('#zintlr'), b = $$('.seg .chip', el), bars = $$('.wait i', el), team = $('.team', el), out = $('.tell', el);
    const set = (fast) => { press(b, b[fast]); const l = life(); if (l) { l.leads.fast = fast; l.leads.at.forEach((q, i) => (q.t = -i * .3)); } bars[0].parentElement.classList.toggle('dim', !!fast); bars[1].parentElement.classList.toggle('dim', !fast); settle(); };
    b.forEach((c, i) => c.addEventListener('click', () => { set(i); used('Answered some leads'); i ? sound.yes() : sound.tick(); })); team.addEventListener('click', () => { const l = life(); if (l) l.leads.wave = performance.now(); out.textContent = '3 in product, 7 engineers, 1 designer and 3 in QA. That\'s the team of 14 waving.'; used('Met the team'); [523, 587, 659, 784].forEach((f, i) => sound.tone(f, .14, 'triangle', .05, 0, i * .12)); }); return { enter() { settle(); } }; })(),
  zigram: (() => { const el = $('#zigram'), r = $('input', el), o = $('output', el), n = $('#count'), t0 = performance.now(); let last = 0, k = 1;
    const set = () => { const v = +r.value / 100; k = Math.pow(60, v); o.textContent = k < 1.5 ? 'Real speed' : `${Math.round(k)} times slower`; r.setAttribute('aria-valuetext', o.textContent); city?.rate(1 / k); };
    r.addEventListener('input', () => { set(); used('Slowed the city down'); sound.tone(700 - r.value * 4, .05, 'sine', .04); }); $('.slow', el).addEventListener('click', () => { const from = +r.value, to = from > 50 ? 0 : 100; used('Slowed the city down'); sound.tone(to ? 500 : 200, .6, 'sine', .08, to ? 120 : 520); tween(calm ? 1 : 900, (q) => { r.value = from + (to - from) * q; set(); }).then(() => ($('.slow', el).textContent = to ? 'Back to real speed' : 'Slow the city down')); });
    return { enter: set, leave() { city?.rate(1); }, frame(S) { if (S.now - last < 100) return; last = S.now; n.textContent = Math.floor((S.now - t0) / 1000 * 23.148).toLocaleString('en-IN'); } }; })(),
  datahash: (() => { const el = $('#datahash'), b = $$('.seg .chip', el), n = $('#left'); let was = -1; b.forEach((c, i) => c.addEventListener('click', () => { const l = life(); if (!l) return; press(b, c); if (l.desk.five !== i) { l.desk.five = i; l.desk.next = 0; l.desk.crowd.forEach((p) => (p.gone = 0)); } used('Opened five doors'); i ? sound.doors() : sound.bad(); settle(); }));
    return { enter() { settle(); }, frame() { const v = Math.round(life().desk.tickets); if (v !== was) n.textContent = was = v; } }; })(),
  medianet: (() => { const el = $('#medianet'), b = $('.race', el), out = $('.tell', el); let on = false; const go = () => { const l = life(); if (!l) return; l.ads.race(); on = true; out.textContent = 'Loading both hoardings.'; }; b.addEventListener('click', () => { go(); used('Raced two ads'); sound.tick(); if (city.frozen) { settle(); } });
    return { enter() { if (!city.frozen) setTimeout(go, 900); }, frame() { if (on && life().ads.t >= 3 && out.dataset.s !== '1' && life().ads.t < 4) { out.dataset.s = '1'; out.textContent = 'After: loaded.'; sound.yes(); } if (on && life().ads.t >= 4) { on = false; out.dataset.s = ''; out.textContent = 'After finished in three quarters of the time.'; sound.tick(); } } }; })(),
};
// leaving the bank puts time back to normal
{ let f = ''; addEventListener('scroll', () => { const n = city?.shot; if (n !== f) { if (f === 'zigram') act.zigram.leave(); f = n; } }, { passive: true }); }

/* ---------- the bar, sound, later sections ---------- */
const bar = $('.bar'), solid = $$('[data-bar]'); let tick = 0;
const paint = () => { tick = 0; let s = null; for (const e of solid) { const r = e.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) s = e; } bar.classList.toggle('filled', !!s); bar.classList.toggle('over', !s && scrollY > innerHeight * .55); bar.style.setProperty('--bar', s ? getComputedStyle(s).backgroundColor : ''); bar.classList.toggle('dark', !!s && 'dark' in s.dataset); };
addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(paint); }, { passive: true }); paint();
const snd = $('#sound'); snd.addEventListener('click', () => { const v = sound.toggle(); snd.setAttribute('aria-pressed', String(v)); if (v) sound.chime(); });
const near = new IntersectionObserver((es) => es.forEach(async (e) => { if (!e.isIntersecting) return; near.unobserve(e.target); const [f, n] = e.target.dataset.scene.split('.'), m = f === 'built' ? await import('./scenes/built.js') : await import('./scenes/more.js'); try { await m[f][n](e.target); } catch (err) { console.warn(n, err); } }), { rootMargin: '700px 300px' }); $$('[data-scene]').forEach((e) => near.observe(e));

/* ---------- GitHub: when each project last changed ---------- */
const ago = (t) => { const s = (Date.now() - new Date(t)) / 1000, r = new Intl.RelativeTimeFormat('en', { numeric: 'auto' }); for (const [u, n] of [['year', 31536e3], ['month', 2592e3], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (s >= n) return r.format(-Math.floor(s / n), u); return 'just now'; };
const stamp = (list) => { const m = new Map(list.map((p) => [p.name, p.pushed_at])), hit = $$('[data-repo]').filter((e) => m.has(e.dataset.repo)); hit.forEach((e) => (e.textContent = `Updated ${ago(m.get(e.dataset.repo))}`)); };
stamp(JSON.parse($('#pushes').textContent)); seen($('#built'), async () => { try { const r = await fetch(`https://api.github.com/users/${document.body.dataset.gh}/repos?sort=pushed&per_page=30`); if (r.ok) stamp(await r.json()); } catch {} }, 0);

/* ---------- tea, and what you did in the city ---------- */
const THINGS = JSON.parse($('#things').textContent), did = $('#did'), fire = $('#fire');
const report = () => { const n = THINGS.filter(([k]) => ran.has(k)).length, left = THINGS.filter(([k]) => !ran.has(k)).slice(0, 2); did.innerHTML = n ? `You tried ${n} of the ${THINGS.length} things to do here.` : 'There are ' + THINGS.length + ' things to try here.'; if (left.length && n < THINGS.length) did.innerHTML += ` Still waiting: ${left.map(([, h, t]) => `<a href="${h}">${t}</a>`).join(' and ')}.`; };
addEventListener('ran', report); report();
fire.addEventListener('click', () => { if (!city) return; const t = performance.now(), n = Math.max(6, THINGS.filter(([k]) => ran.has(k)).length); used('Lit the fireworks'); skyUntil = t + 900 + n * 420 + 2400; city.look('sky'); if (!wide()) $('#contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); city.life.sky.fire(t + 900, n); setTimeout(() => follow(), skyUntil - t + 30); if (city.frozen) { sound.boom(); } });
