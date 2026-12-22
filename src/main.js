import { createTrack, paintName, probe } from './track.js';
import { demos } from './demos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- hero: five lights, one reaction ---------- */
const hero = $('.hero'), canvas = $('#track');
const views = { idle: $('#v-idle'), wait: $('#v-wait'), result: $('#v-result') };
const FRAUD_MS = 80;
let track = null, state = 'idle', timers = [], outAt = 0;

function show(name) {
  for (const k in views) { const off = k !== name; views[k].setAttribute('aria-hidden', off); views[k].inert = off; }
}
function layout(a) {
  const H = hero.clientHeight, m = Math.min(1, Math.max(0, (a - .5) / .8)), mix = (x, y) => x + (y - x) * m;
  const nameEnd = mix(.235, .30);
  const foot = $('.stage').offsetHeight / H;
  const horizon = Math.min(.80, Math.max(mix(.63, .60), foot + nameEnd + mix(.02, .015)));
  const sky = 1 - horizon, bar = 60 / H;
  const lampY = Math.max(.06, sky - bar - Math.min(.088, a * .172) * mix(.72, .62)) * mix(.86, .80);
  return { horizon, nameEnd, lampY, gap: Math.min(.088, a * .172, sky * .30), half: Math.min((a / 2) * .95 / (nameEnd * .86), 2.35) };
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clear = () => { timers.forEach(clearTimeout); timers = []; };

function arm() {
  clear(); state = 'arming'; show('wait');
  $('#wait-title').textContent = 'Wait for it.';
  views.wait.focus({ preventScroll: true });
  track?.all(0);
  for (let i = 0; i < 5; i++) later(() => { track?.set(i, 1); setDots(i + 1); if (i === 4) state = 'holding'; }, 500 + i * 800);
  later(() => {
    requestAnimationFrame((t) => { track?.all(0); setDots(0); $('#wait-title').textContent = 'Go!'; state = 'out'; outAt = performance.now(); void t; });
  }, 500 + 4 * 800 + 700 + Math.random() * 2300);
}
const dots = $$('#dots i');
function setDots(n) { dots.forEach((d, i) => d.classList.toggle('on', i < n)); }

function finish(ms) {
  clear(); state = 'result';
  const out = $('#readout'), say = $('#say');
  if (ms == null) {
    out.className = 'readout r'; out.style.fontStretch = ''; fit(out, 'Jump start');
    say.textContent = 'You moved before the lights went out. Wait until all five go dark.';
  } else {
    const s = (ms / 1000).toFixed(3), n = Math.floor(ms / FRAUD_MS);
    out.className = 'readout ' + (ms < 200 ? 'p' : ms < 300 ? 'g' : 'y');
    out.style.fontStretch = Math.round(Math.min(150, Math.max(50, 50 + (ms - 150) * .27))) + '%';
    fit(out, s + ' s');
    const best = Math.min(+store.get('best') || 1e9, ms); store.set('best', best);
    const lead = n < 1 ? 'You beat a machine that takes 0.080 s.' : `The fraud engine I ran at Zigram needs 0.080 s to check a transaction. It cleared ${n} while you reacted.`;
    say.textContent = lead + (best < ms ? ` Your best is ${(best / 1000).toFixed(3)} s.` : '');
  }
  show('result'); setDots(0);
  $('#again').focus({ preventScroll: true });
  later(() => track?.all(0), 0);
}
function fit(el, text) {
  el.textContent = text; el.style.fontSize = '';
  const max = el.parentElement.clientWidth, w = el.scrollWidth;
  if (w > max) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * max / w * .985 + 'px';
}
function react(e) {
  if (state === 'out') { const t = e.timeStamp > outAt ? e.timeStamp : performance.now(); e.preventDefault(); finish(Math.max(1, t - outAt)); }
  else if (state === 'arming' || state === 'holding') { e.preventDefault(); finish(null); }
}
hero.addEventListener('pointerdown', (e) => { if (state !== 'idle' && state !== 'result') react(e); });
addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) react(e); if (e.key === 'Escape' && state !== 'idle') { clear(); state = 'idle'; show('idle'); track?.all(1); } });
// Buttons start on click, so the same press can't also count as the reaction.
$('#start').addEventListener('click', arm);
$('#again').addEventListener('click', arm);
document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'arming' || state === 'holding' || state === 'out')) { clear(); state = 'idle'; show('idle'); track?.all(1); setDots(0); } });

async function startTrack() {
  try {
    const kind = probe(canvas);
    // Without a real GPU the still picture stays up until someone actually does something.
    if (kind === 'soft') await new Promise((r) => ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'].forEach((e) => addEventListener(e, r, { once: true, passive: true })));
    if (kind) await Promise.all([document.fonts.load('900 condensed 100px Anybody'), document.fonts.load('900 expanded 100px Anybody')]);
    const name = paintName('Anybody, sans-serif'); await new Promise((r) => setTimeout(r));
    track = kind && await createTrack(canvas, name, { layout, still, soft: kind === 'soft' });
  } catch (err) { track = null; }
  if (!track) { hero.classList.add('flat'); $('#dots').hidden = false; return; }
  if (state === 'idle') { track.still ? track.all(1) : [0, 1, 2, 3, 4].forEach((i) => later(() => state === 'idle' && track.set(i, 1), 260 + i * 190)); }
  canvas.classList.add('ready');
  let w = innerWidth;
  new ResizeObserver(() => { track.resize(); w = innerWidth; }).observe(hero);
  new IntersectionObserver(([x]) => track.run(x.isIntersecting && !document.hidden), { threshold: .02 }).observe(hero);
  document.addEventListener('visibilitychange', () => track.run(!document.hidden && hero.getBoundingClientRect().bottom > 0));
}
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
if (document.readyState === 'complete') idle(startTrack); else addEventListener('load', () => idle(startTrack));

/* ---------- bar: the mark is a circuit, and you are the dot ---------- */
const bar = $('.bar'), path = $('#circuit'), dot = $('#you'), len = path.getTotalLength();
let ticking = false;
function place() {
  ticking = false;
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const p = path.getPointAtLength(len * Math.min(1, Math.max(0, y / max)));
  dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
  bar.classList.toggle('solid', y > hero.offsetHeight - 80);
  const l = lights.some((s) => { const r = s.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; });
  bar.classList.toggle('on-light', l);
}
const lights = $$('.light');
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(place); } }, { passive: true });
place();

/* ---------- live facts ---------- */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const ago = (iso) => { const s = (new Date(iso) - Date.now()) / 1000, a = Math.abs(s); return a < 90 ? 'just now' : a < 3600 ? rtf.format(Math.round(s / 60), 'minute') : a < 86400 ? rtf.format(Math.round(s / 3600), 'hour') : a < 86400 * 45 ? rtf.format(Math.round(s / 86400), 'day') : rtf.format(Math.round(s / 2629800), 'month'); };
const day = $('#day');
if (day) {
  // Day one was 21 December 2026 in India, wherever you are reading this.
  const ist = new Date(Date.now() + 5.5 * 36e5), first = Date.UTC(2026, 11, 21);
  day.textContent = Math.max(1, Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - first) / 864e5) + 1).toLocaleString('en-IN');
}
function applyPushes(list) {
  const by = Object.fromEntries(list.map((r) => [r.name, r.pushed_at]));
  const seen = [];
  $$('[data-repo]').forEach((el) => { const t = by[el.dataset.repo]; if (t) { el.textContent = 'Updated ' + ago(t); el.title = new Date(t).toLocaleString(); seen.push([t, el.dataset.name]); } });
  seen.sort((a, b) => (a[0] < b[0] ? 1 : -1));
  if (seen[0]) $('#last-push').innerHTML = `Last updated: <b>${seen[0][1]}, ${ago(seen[0][0])}</b>.`;
}
applyPushes(JSON.parse($('#pushes').textContent));
new IntersectionObserver((x, o) => {
  if (!x[0].isIntersecting) return; o.disconnect();
  const c = store.get('gh'), v = c && JSON.parse(c);
  if (v && Date.now() - v.t < 9e5) return applyPushes(v.d);
  fetch(`https://api.github.com/users/${document.body.dataset.gh}/repos?sort=pushed&per_page=30`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { d = d.map(({ name, pushed_at }) => ({ name, pushed_at })); store.set('gh', JSON.stringify({ t: Date.now(), d })); applyPushes(d); }).catch(() => {});
}, { rootMargin: '1200px' }).observe($('#built'));

/* ---------- finish line: your lap ---------- */
let lap = 0, since = performance.now(), done = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) lap += performance.now() - since; else since = performance.now(); });
new IntersectionObserver((x) => {
  if (!x[0].isIntersecting || done) return; done = true;
  const ms = lap + performance.now() - since, m = Math.floor(ms / 6e4), s = ((ms % 6e4) / 1000).toFixed(1).padStart(4, '0');
  $('#lap').textContent = `${m}:${s}`;
}, { threshold: .6 }).observe($('#lap-line'));

/* ---------- demos load when they are close ---------- */
$$('[data-demo]').forEach((el) => {
  new IntersectionObserver((x, o) => { if (x.some((e) => e.isIntersecting)) { o.disconnect(); demos[el.dataset.demo]?.(el, { still, $, $$ }); } }, { rootMargin: '500px' }).observe(el);
});
