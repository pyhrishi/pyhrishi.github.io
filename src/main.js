import { $, $$, calm, clamp, tween, used, ran, seen, pictures } from './scenes/kit.js';
import { sound } from './sound.js';
import { start as comfort, swipe, hold, act as ask, able, cancelTwo, has, EDGE, cameFrom, get, say } from './comfort/core.js';
import { calmNow } from './comfort/prefs.js';

const canvas = $('#city'), hero = $('.hero'), stops = $$('[data-shot]'), pins = $$('.pin'), root = document.documentElement;
const bengaluru = () => { if (window.__hour != null) return window.__hour; const d = new Date(Date.now() + 5.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; };
const wide = () => innerWidth >= 900;
let city = null, PIN = {}, jump = null, kindNow = '';

/* ---------- where the city sits on the screen for each view ---------- */
function area(name, W, H) {
  if (name === 'hero') { const short = H <= 560 && W >= 560; if (W < 900 && !short) { const say = $('.hero .say'), h = has('xl') ? say.offsetTop - 80 : say.offsetTop + say.firstElementChild.offsetTop - 76; return { x: 0, y: 62, w: W, h: Math.max(220, h) }; } return { x: W * .37, y: 54, w: W * .63, h: H - 54 }; }
  if (name === 'sky') return wide() ? { x: W * .34, y: 0, w: W * .66, h: H } : { x: 0, y: 64, w: W, h: H * .59 - 64 };
  if (wide() || (H <= 560 && W >= 560)) return { x: Math.min(W * .42, 600), y: 70, w: W - Math.min(W * .42, 600) - 20, h: H - 100 };
  // on a phone the scene fills whatever the card leaves free, and a ride leaves more of it free
  const s = $(`[data-shot="${name}"]`), c = s?.querySelector('.board-card')?.getBoundingClientRect().top ?? H; return { x: 0, y: 64, w: W, h: clamp(c, H * .38, H * (s?.classList.contains('trip') ? .78 : .59)) - 72 };
}

/* ---------- the camera follows the page ---------- */
function where() {
  const H = innerHeight; let name = 'hero'; for (const s of stops) if (s.getBoundingClientRect().top < H * .52) name = s.dataset.shot; return name;
}
let skyUntil = 0; const go = (n) => { act[city.shot]?.leave?.(); city.look(n); act[n]?.enter?.(); }; // whoever we leave tidies up
function follow() { if (!city) return; let n = where(); if (jump) n = jump; if (n === 'tea' && performance.now() < skyUntil) n = 'sky'; if (n !== city.shot) go(n); }
addEventListener('scroll', follow, { passive: true }); addEventListener('scrollend', () => { if (jump) { jump = null; follow(); } });
function visit(id) { const el = document.getElementById(id), shot = el.dataset.shot; jump = null; const leap = () => { if (city && !calm) { jump = shot; if (shot !== city.shot) go(shot); setTimeout(() => { if (jump === shot) { jump = null; follow(); } }, 2600); } const card = id === 'contact' && !wide() && $('.board-card', el); /* on a phone, land where the buttons are already in view */ if (card) { const t = card.getBoundingClientRect().top, need = $('.acts', card).getBoundingClientRect().bottom - t + 18; scrollTo({ top: scrollY + t - Math.max(innerHeight <= 560 ? 72 : 64 + innerHeight * .2, Math.min(innerHeight - need, innerHeight * .59)), behavior: calm ? 'auto' : 'smooth' }); } else el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + id); }; if (city && !city.frozen && shot === id) { city.bounce(id); sound.pop(); setTimeout(leap, 330); } else leap(); }
$$('a[href="#contact"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); visit('contact'); }));
pins.forEach((p) => p.addEventListener('click', (e) => { e.preventDefault(); used('Tapped a building'); visit(p.dataset.id); }));

/* ---------- each frame: pins ride on their buildings, the clock ticks, the words stay readable ---------- */
const now = $('#now'), clockBtn = $('#clock'); let shown = '', sky = '', low = false;
const hhmm = (h) => { const m = Math.floor(h * 60 + .001) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const lum = (c) => c[0] * .30 + c[1] * .59 + c[2] * .11;
function onframe(S, screen, fly) {
  const h = city?.lapsing ? hhmm(S.hour) : hhmm(bengaluru()); if (h !== shown) now.textContent = shown = h;
  const k = (lum(S.light.top) > 0.446 ? 'T' : 't') + (lum(S.light.bot) > 0.456 ? 'B' : 'b') + (lum(S.light.mid) > 0.474 ? 'M' : 'm'); if (k !== sky) { sky = k; root.classList.toggle('sky-top', k[0] === 'T'); root.classList.toggle('sky-bot', k[1] === 'B'); root.classList.toggle('sky-mid', k[2] === 'M'); }
  const show = S.focus === 'hero' && S.intro > 1.9 && !low; pins.forEach((p, i) => { const [x, y] = screen(...PIN[p.dataset.id]); p.classList.toggle('on', show && S.intro > 1.9 + i * .12 && !(scrollY > 12 && y < 106)); /* never half under the bar */ if (S.focus === 'hero') { p.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } });
  act[S.focus]?.frame?.(S, screen, fly);
}

/* the still picture has its own sky, so the words follow the picture and not the clock */
const still = () => { document.body.classList.add('flat'); const k = root.dataset.still; root.classList.toggle('sky-top', k === 'd'); root.classList.toggle('sky-bot', k !== 'n'); root.classList.toggle('sky-mid', k !== 'n'); };

/* ---------- the menu on phones and tablets ---------- */
const menu = $('.menu'), shut = (back) => { if (menu.open) { menu.open = false; if (back) $('summary', menu).focus(); } };
menu.addEventListener('click', (e) => { if (e.target.closest('a')) shut(); }); document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target)) shut(); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(true); }); menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) shut(); });

/* ---------- start ---------- */
async function start() {
  if (get('photo')) return still();
  const { createCity, probe, PIN: P, homeCard, zintlrCard, zigramCard, datahashCard, medianetCard } = await import('./city/index.js'); PIN = P; const kind = kindNow = window.__gpu || probe();
  if (!kind) return still();
  // Without a real GPU a still picture stands in until someone actually does something.
  if (kind === 'soft') { still(); await new Promise((r) => ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'].forEach((e) => addEventListener(e, r, { once: true, passive: true }))); }
  await Promise.all([document.fonts.load('800 40px Baloo'), document.fonts.load('700 40px BalooKn', 'ಬ')]).catch(() => {});
  try { city = await createCity(canvas, { kind, still: calm, hour: bengaluru, area, onframe, onlapse: (h) => { clockBtn.classList.toggle('run', h != null); }, lean: () => lean }); } catch (e) { console.warn(e); }
  if (!city) return still();
  document.body.classList.remove('flat'); canvas.classList.add('ready'); window.__city = city; act.bidgely = homeCard($('#bidgely'), city); act.zintlr = zintlrCard($('#zintlr'), city); act.zigram = zigramCard($('#zigram'), city); act.datahash = datahashCard($('#datahash'), city); act.medianet = medianetCard($('#medianet'), city); city.life.sky.on = () => sound.boom();
  const first = where(); if (first !== 'hero') { city.look(first, true); act[first]?.enter?.(); } else city.poke();
  new ResizeObserver(() => city.resize()).observe(canvas); $$('.act').forEach((a) => (a.hidden = false)); city.resize();
  const vis = new Set(), run = () => city.run(vis.size > 0 && !document.hidden && !('paused' in root.dataset)), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))); run(); }); [hero, ...stops].forEach((s) => io.observe(s)); document.addEventListener('visibilitychange', run); addEventListener('pausing', (e) => { if (e.detail) city.run(false); else run(); });
  if (city.frozen) { setInterval(() => { if (!document.hidden && city.shot === 'hero') city.poke(); }, 60000); }
}
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60)); if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start));

/* ---------- touch the city: turn it, tap a building, honk at an auto ---------- */
let lean = 0, d = null; addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lean += ((e.clientX / innerWidth - .5) * -5 - lean) * .06; }, { passive: true });
const hits = [hero, ...stops];
hits.forEach((s) => {
  s.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input,.board-card,.say') || (e.pointerType === 'touch' && able() && (e.clientX <= EDGE || e.clientX >= innerWidth - EDGE))) return; d = { x: e.clientX, y: e.clientY, x0: e.clientX, v: 0, t: e.timeStamp, id: e.pointerId, moved: 0 }; });
  s.addEventListener('pointermove', (e) => { if (!d || !city || e.pointerId !== d.id) { if (e.pointerType === 'mouse' && city && s === hero) s.style.cursor = city.pick(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; } const dx = e.clientX - d.x; d.moved += Math.abs(dx); if (d.moved > 6) { city.drag(dx); d.v = d.v * .6 + dx / Math.max(1, e.timeStamp - d.t) * .4; } d.x = e.clientX; d.t = e.timeStamp; });
  const up = (e) => { if (!d) return; const q = d; d = null; city?.drop(q.moved > 6 ? q.v : 0); if (e.type === 'pointerup' && q.moved <= 6 && Math.abs(e.clientY - q.y) < 8 && city && !q.held) tap(e.clientX, e.clientY, e.timeStamp); if (q.moved > 40) used('Turned the city'); };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});
let tapped = 0; function tap(x, y, t = 0) {
  const p = city.pick(x, y); if (!p) { if (t - tapped < 420) { tapped = 0; closer(city.closer > 1.05 ? 1 : 2, x, y); } else tapped = t; return; } if (p.vehicle) { city.life.honk(p.vehicle, performance.now()); sound.honk(p.vehicle.kind); used('Honked at traffic'); return; } if (p.building === 'clock') { playDay(); return; } const id = p.building === 'tea' ? 'contact' : p.building; if (city.shot === 'hero') { used('Tapped a building'); visit(id); } else { city.bounce(p.building); sound.pop(); } }
const closer = (k, x, y) => { if (!city) return; if (k === 1) city.closer_(1); else city.closer_(k, x ?? innerWidth / 2, y ?? innerHeight / 2); if (k > 1.05) used('Looked closer'); };
/* two fingers: pinch to look closer, twist to turn */
let two = null; const span = (e) => { const [a, b] = e.touches; return { r: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), a: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; };
hits.forEach((s) => {
  s.addEventListener('touchstart', (e) => { if (e.touches.length !== 2 || !city || !able() || e.target.closest('.board-card')) return; d = null; two = { ...span(e), z: city.closer }; }, { passive: true });
  s.addEventListener('touchmove', (e) => { if (!two || e.touches.length !== 2) return; const n = span(e); if (Math.abs(n.r / two.r - 1) > .06) { cancelTwo(); city.closer_(two.z * n.r / two.r, two.x, two.y); used('Looked closer'); } let da = n.a - (two.l ?? two.a); da -= Math.round(da / 6.28319) * 6.28319; two.l = n.a; if (Math.abs(da) > .001) city.drag(da * 57.3 / .22); }, { passive: true });
  const end = () => { if (!two) return; two = null; city.drop(0); if (city.closer < 1.08) city.closer_(1); }; s.addEventListener('touchend', end, { passive: true }); s.addEventListener('touchcancel', end, { passive: true });
  hold(s, (x, y) => { const p = city?.pick(x, y); if (!p?.building || !PIN[p.building] || !document.getElementById(p.building)) return false; if (d) d.held = 1; peek(p.building); }, (e) => !!city && !e.target.closest('a,button,input,.board-card,.say'));
});
function peek(id) { const s = document.getElementById(id), t = $('.sign', s); if (!t) return; used('Peeked at a building'); ask.peek({ name: $('b', t).textContent.trim(), logo: $('img', t).src, when: $('.meta', s)?.innerText.split('\n').pop() || t.lastElementChild.textContent, role: $('.meta', s)?.innerText.split('\n')[0] || '', claim: $('h3', s).textContent, href: $('.full', s).getAttribute('href'), go: () => visit(id) }); }
pins.forEach((p) => { hold(p, () => peek(p.dataset.id)); p.addEventListener('contextmenu', (e) => { e.preventDefault(); if (e.pointerType !== 'touch' && !$('dialog[open]')) peek(p.dataset.id); }); });
function playDay() { if (!city || city.frozen) return; if (city.shot !== 'hero') scrollTo({ top: 0, behavior: 'smooth' }); const go = () => { if (city.lapse()) { used('Played a whole day'); sound.chime(); } }; city.shot === 'hero' ? go() : setTimeout(go, 1500); }
clockBtn.addEventListener('click', playDay); now.textContent = hhmm(bengaluru()); setInterval(() => { if (!city?.lapsing) now.textContent = hhmm(bengaluru()); }, 5000);

/* ---------- the five jobs ---------- */
const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
const life = () => city?.life, settle = () => city?.settle();
const act = {
  bidgely: {},
  zintlr: {},
  zigram: {},
  datahash: {},
  medianet: {},
};


/* ---------- the bar, sound, later sections ---------- */
const bar = $('.bar'), solid = $$('[data-bar]'); let tick = 0;
/* The city stands still while the page moves. So the opening words stop at the line where they began and fade there, before they can cross the rooftops. */
const words = $('.hero .say'); let left = -1;
function leaving() { const y = Math.max(0, Math.min(scrollY, innerHeight)); if (y === left) return; left = y; const flow = has('xl') && !wide(), u = flow ? 0 : Math.min(1, Math.max(0, (y / innerHeight - .16) / .22)); words.style.setProperty('--up', (y + Math.min(34, y * .4)).toFixed(0) + 'px'); words.style.opacity = u ? (1 - u).toFixed(3) : ''; words.classList.toggle('gone', !flow && y > words.offsetHeight * .55); low = y > innerHeight * .3; }
hero.addEventListener('focusin', (e) => { if (left > 40 && e.target.matches(':focus-visible')) scrollTo({ top: 0, behavior: 'instant' }); });
const paint = () => { tick = 0; leaving(); let s = null; for (const e of solid) { const r = e.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) s = e; } bar.classList.toggle('filled', !!s); bar.classList.toggle('over', !s && scrollY > 12); const bg = s ? getComputedStyle(s).backgroundColor : '', c = bg.match(/[\d.]+/g); bar.style.setProperty('--bar', c ? `rgb(${c.slice(0, 3).join(' ')}/.994)` : ''); bar.classList.toggle('dark', !!c && lum(c) < 110); }; new MutationObserver(() => { left = -1; paint(); }).observe(root, { attributeFilter: ['data-theme', 'data-c'] });
addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(paint); }, { passive: true }); addEventListener('resize', () => { left = -1; if (!tick) tick = requestAnimationFrame(paint); }); paint();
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
fire.addEventListener('click', () => { if (!city) return; const t = performance.now(), n = Math.max(6, THINGS.filter(([k]) => ran.has(k)).length); used('Lit the fireworks'); skyUntil = t + 900 + n * 420 + 2400; go('sky'); if (!wide()) $('#contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); city.life.sky.fire(t + 900, n); setTimeout(() => follow(), skyUntil - t + 30); if (city.frozen) { sound.boom(); } });

/* ---------- getting around: slides, swipes, keys ---------- */
const PLACES = [['top', 'The city'], ...pins.map((p) => [p.dataset.id, p.textContent.trim()]), ['contact', 'The tea stall'], ['start', 'Start with these two'], ['numbers', 'The numbers'], ['method', 'How I work'], ['skills', 'Skills'], ['built', 'Things I\'ve built'], ['end', 'The end']];
const nowAt = () => { let k = 0; PLACES.forEach(([id], i) => { const e = document.getElementById(id); if (i && e.getBoundingClientRect().top < innerHeight * .4) k = i; }); return scrollY + innerHeight > document.body.scrollHeight - 4 ? PLACES.length - 1 : k; };
const hop = (i) => { const p = PLACES[i]; if (!p) return null; return { text: p[1], go: () => { if (i && i < 7) return visit(p[0]); if (city && !calm) jump = null; i ? document.getElementById(p[0]).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) : scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } }; };
pictures();
comfort({
  home: true, text: 'main',
  where: (k) => { const i = nowAt(); if (k === 'next') return hop(i + 1); if (k === 'up') return hop(0); return i || scrollY > innerHeight * .4 ? hop(Math.max(0, i - 1)) : cameFrom() ? { text: 'Back', go: () => history.back() } : null; },
  keys(k, e) {
    if (k === 'j' || k === 'k') { hop(nowAt() + (k === 'j' ? 1 : -1))?.go(); return true; } if (/^[1-5]$/.test(k)) { visit(PLACES[+k][0]); return true; } if (k === '/') { location.href = $('#skills .acts a').href.split('#')[0] + '#search'; return true; }
    if (!city) return false; if ((k === 'ArrowLeft' || k === 'ArrowRight') && !e.target.closest('input,[role=tab],.street')) { city.drag(k === 'ArrowLeft' ? 60 : -60); city.drop(0); if (city.frozen) city.poke(); used('Turned the city'); return true; } if (k === '+' || k === '=') { closer(city.closer * 1.35); return true; } if (k === '-') { closer(Math.max(1, city.closer / 1.35)); return true; } if (k === '0') { closer(1); return true; } return false;
  },
  describe: async () => (await import('./comfort/words.js')).words(PLACES[nowAt()][0], bengaluru(), hhmm(bengaluru()), !!city),
  changed: (k) => { if ((k === 'motion' || k === 'photo' || k === 'many') && (get('photo') === !!city || (city && kindNow !== 'soft' && city.frozen !== calmNow()))) { say('One moment, setting that up.'); setTimeout(() => location.reload(), 500); } },
});
addEventListener('slide', () => { if (d) { d = null; city?.drop(0); } });
/* swipe a company's coloured sign for its neighbour, the board for the next group, the skills for the next floor */
$$('.stop .sign').forEach((s) => swipe(s, (n) => hop(nowAt() + n)?.go()));
const step = (list, on, n) => { const i = list.findIndex(on), b = list[i + n]; if (b) b.click(); };
swipe($('.flap ul'), (n) => step($$('#numbers .chip'), (b) => b.getAttribute('aria-pressed') === 'true', n)); swipe($('.tower>div:last-child'), (n) => step($$('.floor'), (b) => b.getAttribute('aria-selected') === 'true', n));
