import { createTrack, probe, lightAt } from './track.js';
import { $, $$, calm, clamp, tween, used, ran, seen, ease } from './scenes/kit.js';
import { sound } from './sound.js';

const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const NAMES = JSON.parse($('#names').textContent);

/* ---------- where the camera is ---------- */
const hero = $('.hero'), canvas = $('#track'), stageBox = $('.stage'), drives = $$('[data-drive]').map((el) => ({ el, layer: +el.dataset.layer, hour: isNaN(el.dataset.hour) ? el.dataset.hour : +el.dataset.hour, bend: +el.dataset.bend || 0, finish: 'finish' in el.dataset }));
let track = null, hour = null;
const bengaluru = () => { if (window.__hour != null) return window.__hour; const d = new Date(Date.now() + 5.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60; };
const mix = (x, y, m) => x + (y - x) * m;
function layout(a, H) {
  const m = clamp((a - .5) / .8), nameEnd = mix(.235, .30, m), foot = 1 - (hero.offsetHeight - stageBox.offsetHeight) / H;
  const horizon = Math.min(.80, Math.max(mix(.63, .60, m), foot + nameEnd + mix(.02, .015, m))), sky = 1 - horizon, bar = 60 / H;
  return { horizon, nameEnd, lampY: Math.max(.06, sky - bar - Math.min(.088, a * .172) * mix(.72, .62, m)) * mix(.86, .80, m), gap: Math.min(.088, a * .172, sky * .30), half: Math.min((a / 2) * .95 / (nameEnd * .86), 2.35) };
}
function open(a) { const m = clamp((a - .5) / .8), nameEnd = mix(.25, .30, m); return { horizon: mix(.62, .60, m), nameEnd, half: Math.min((a / 2) * .95 / (nameEnd * .86), 2.35) }; }
function scene(a, now) {
  const H = canvas.clientHeight, y = Math.max(0, scrollY), s = y / H;
  if (y < drives[0].el.offsetTop + drives[0].el.offsetHeight) {
    const L = layout(a, H), O = open(a), k = ease(clamp(s * 1.3));
    return { ...L, horizon: mix(L.horizon, O.horizon, k), nameEnd: mix(L.nameEnd, O.nameEnd, k), half: mix(L.half, O.half, k), cam: s * 9.5, bend: 0, layer: 0, light: lightAt(hour ?? bengaluru()), car: 0 };
  }
  let best = null, area = 0;
  for (const d of drives) { const r = d.el.getBoundingClientRect(), v = Math.min(H, r.bottom) - Math.max(0, r.top); if (v > area) { area = v; best = [d, r]; } }
  if (!best) return null;
  const [d, r] = best, p = (H - r.top) / (H + r.height), sway = Math.sin(now / 2600);
  return { ...open(a), lampY: .2, gap: .05, cam: (p - .5) * 23, bend: d.bend, layer: d.layer, finish: d.finish, car: d.finish ? 0 : 14.5 + sway * 1.6 + (p - .5) * 6, light: lightAt(d.hour) };
}

/* ---------- the road ---------- */
let kind = null, visible = false;
async function startTrack() {
  try {
    kind = probe();
    // Without a real GPU the still picture stays up until someone actually does something.
    if (kind === 'soft') await new Promise((r) => ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'].forEach((e) => addEventListener(e, r, { once: true, passive: true })));
    if (kind) { await Promise.all(['condensed', 'semi-expanded', 'expanded', 'ultra-expanded'].map((s) => document.fonts.load(`900 ${s} 100px Anybody`))); track = await createTrack(canvas, NAMES, { scene, still: calm, soft: kind === 'soft' }); }
  } catch (err) { console.warn(err); track = null; }
  if (!track) { document.body.classList.add('flat'); $('#dots').hidden = false; return; }
  if (state === 'idle') { track.still ? track.all(1) : [0, 1, 2, 3, 4].forEach((i) => later(() => state === 'idle' && track.set(i, 1), 260 + i * 190)); }
  canvas.classList.add('ready');
  new ResizeObserver(() => track.resize()).observe(canvas);
  const io = new IntersectionObserver((es) => { es.forEach((e) => (e.target._in = e.isIntersecting)); visible = [hero, ...drives.map((d) => d.el)].some((e) => e._in); track.run(visible && !document.hidden); if (visible && track.still) track.poke(); }); [hero, ...drives.map((d) => d.el)].forEach((e) => io.observe(e));
  document.addEventListener('visibilitychange', () => track.run(visible && !document.hidden));
  let hold = 0; if (track.still) addEventListener('scroll', () => { if (visible && !hold) hold = setTimeout(() => { hold = 0; track.poke(); }, kind === 'soft' ? 130 : 0); }, { passive: true });
}
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
if (document.readyState === 'complete') idle(startTrack); else addEventListener('load', () => idle(startTrack));

/* ---------- five lights, one reaction ---------- */
const views = { idle: $('#v-idle'), wait: $('#v-wait'), result: $('#v-result') }, FRAUD_MS = 80;
let state = 'idle', timers = [], outAt = 0;
const show = (name) => { for (const k in views) { const off = k !== name; views[k].setAttribute('aria-hidden', off); views[k].inert = off; } };
const later = (fn, ms) => timers.push(setTimeout(fn, ms)), clear = () => { timers.forEach(clearTimeout); timers = []; };
const dots = $$('#dots i'), setDots = (n) => dots.forEach((d, i) => d.classList.toggle('on', i < n));
function reset() { clear(); state = 'idle'; show('idle'); track?.all(1); setDots(0); }
function arm() {
  clear(); state = 'arming'; show('wait'); $('#wait-title').textContent = 'Wait for it.'; views.wait.focus({ preventScroll: true }); track?.all(0);
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  for (let i = 0; i < 5; i++) later(() => { track?.set(i, 1); setDots(i + 1); sound.light(); if (i === 4) state = 'holding'; }, 500 + i * 800);
  later(() => requestAnimationFrame(() => { track?.all(0); setDots(0); $('#wait-title').textContent = 'Go!'; state = 'out'; outAt = performance.now(); sound.go(); }), 4400 + Math.random() * 2300);
}
let lastReaction = null;
function finish(ms) {
  clear(); state = 'result'; const out = $('#readout'), say = $('#say');
  if (ms == null) { out.className = 'readout r'; out.style.fontStretch = ''; fit(out, 'Jump start'); say.textContent = 'You moved before the lights went out. Wait until all five go dark.'; sound.bad(); }
  else {
    const n = Math.floor(ms / FRAUD_MS), best = Math.min(+store.get('best') || 1e9, ms); store.set('best', best); lastReaction = best; used('Tested your reactions');
    out.className = 'readout ' + (ms < 200 ? 'p' : ms < 300 ? 'g' : 'y'); const wide = Math.round(clamp(50 + (ms - 150) * .27, 50, 150));
    fit(out, (ms / 1000).toFixed(3) + ' s', wide);
    if (!calm) tween(420, (k) => { out.style.fontStretch = mix(150, wide, ease(k)) + '%'; });
    say.textContent = (n < 1 ? 'You beat a machine that takes 0.080 s.' : `The fraud engine I ran at Zigram needs 0.080 s to check a transaction. It cleared ${n} while you reacted.`) + (best < ms ? ` Your best is ${(best / 1000).toFixed(3)} s.` : '');
  }
  show('result'); setDots(0); $('#again').focus({ preventScroll: true });
}
function fit(el, text, stretch) { el.textContent = text; el.style.fontSize = ''; el.style.fontStretch = stretch ? stretch + '%' : ''; const max = el.parentElement.clientWidth, w = el.scrollWidth; if (w > max) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * max / w * .985 + 'px'; }
function react(e) {
  if (state === 'out') { const t = e.timeStamp > outAt ? e.timeStamp : performance.now(); e.preventDefault(); finish(Math.max(1, t - outAt)); }
  else if (state === 'arming' || state === 'holding') { e.preventDefault(); finish(null); }
}
hero.addEventListener('pointerdown', (e) => { if (state !== 'idle' && state !== 'result') return react(e); if (!e.target.closest('button,a')) track?.drop(e.clientX, e.clientY); });
drives.forEach((d) => d.el.addEventListener('pointerdown', (e) => track?.drop(e.clientX, e.clientY)));
addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) react(e); if (e.key === 'Escape' && state !== 'idle') reset(); });
// Buttons start on click, so the same press can't also count as the reaction.
$('#start').addEventListener('click', arm); $('#again').addEventListener('click', arm);
const racing = () => ['arming', 'holding', 'out'].includes(state);
document.addEventListener('visibilitychange', () => { if (document.hidden && racing()) reset(); });

/* ---------- the clock: the sky up there is Bengaluru's ---------- */
const clock = $('#clock'), hm = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
const tell = () => { if (hour == null) { $('#now').textContent = hm(bengaluru()); clock.setAttribute('aria-label', `It is ${hm(bengaluru())} in Bengaluru, and the sky here matches. Play a whole day.`); track?.poke(); } };
tell(); setInterval(tell, 15e3);
let lapse = null;
clock.addEventListener('click', async () => { if (lapse) return; used('Played a day in Bengaluru'); const from = bengaluru(); if (scrollY > innerHeight * .5) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); lapse = tween(9000, (k) => { hour = from + 24 * k; $('#now').textContent = hm(hour); track?.poke(); }); await lapse; lapse = null; hour = null; tell(); });

const spk = $('#sound'); spk.addEventListener('click', () => { const v = sound.toggle(); spk.setAttribute('aria-pressed', String(v)); if (v) sound.yes(); });

/* ---------- bar: the mark is a circuit, and you are the dot ---------- */
const bar = $('.bar'), path = $('#circuit'), dot = $('#you'), len = path.getTotalLength(), solids = $$('[data-bar]'), roles = $$('.role'), codes = $$('.codes a'), work = $('#work-zone');
let ticking = false;
function place() {
  ticking = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, p = path.getPointAtLength(len * clamp(y / max));
  dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); hero.style.setProperty('--out', clamp(y / innerHeight * 2.4).toFixed(3));
  const under = solids.find((s) => { const r = s.getBoundingClientRect(); return r.top < 34 && r.bottom > 34; });
  bar.classList.toggle('filled', !!under); bar.classList.toggle('on-light', !!under?.classList.contains('light')); if (under) bar.style.setProperty('--bar', getComputedStyle(under).backgroundColor);
  const w = work.getBoundingClientRect(), inW = w.top < innerHeight * .4 && w.bottom > innerHeight * .5; document.body.classList.toggle('in-work', inW);
  if (inW) { let a = -1; roles.forEach((r, i) => { if (r.parentElement.getBoundingClientRect().top < innerHeight * .75) a = i; }); codes.forEach((c, i) => { c.classList.toggle('on', i === a); c.classList.toggle('past', i < a); }); }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(place); } }, { passive: true }); addEventListener('resize', place); place();

/* ---------- width is time: headings arrive wide and lose their waiting ---------- */
if (!calm) document.fonts.ready.then(() => {
  for (const h of $$('.squeeze')) {
    if (h.getBoundingClientRect().top < innerHeight) continue;
    if (!h.children.length) { // split into the lines it already breaks into
      const words = h.textContent.split(' '); h.textContent = ''; const sp = words.map((w, i) => { const s = document.createElement('span'); s.textContent = w + (i < words.length - 1 ? ' ' : ''); h.append(s); return s; });
      const lines = []; let top = null; for (const s of sp) { const t = s.offsetTop; if (top == null || Math.abs(t - top) > 6) { lines.push([]); top = t; } lines.at(-1).push(s.textContent); }
      h.textContent = ''; lines.forEach((l, i) => { const s = document.createElement('span'); s.className = 'ln'; s.style.setProperty('--i', i); s.textContent = l.join(''); h.append(s); });
    } else h.classList.add('one');
    h.classList.add('wide'); seen(h, () => { h.classList.add('run'); setTimeout(() => { h.classList.remove('wide', 'run'); if (h.querySelector('.ln')) h.textContent = h.textContent; }, 1500); }, .3);
  }
});

/* ---------- live facts ---------- */
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const ago = (iso) => { const s = (new Date(iso) - Date.now()) / 1000, a = Math.abs(s); return a < 90 ? 'just now' : a < 3600 ? rtf.format(Math.round(s / 60), 'minute') : a < 86400 ? rtf.format(Math.round(s / 3600), 'hour') : a < 86400 * 45 ? rtf.format(Math.round(s / 86400), 'day') : rtf.format(Math.round(s / 2629800), 'month'); };
{ // Day one was 21 December 2026 in India, wherever you are reading this.
  const ist = new Date(Date.now() + 5.5 * 36e5); $('#day').textContent = Math.max(1, Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(2026, 11, 21)) / 864e5) + 1).toLocaleString('en-IN');
}
function applyPushes(list) {
  const by = Object.fromEntries(list.map((r) => [r.name, r.pushed_at])), fresh = [];
  $$('[data-repo]').forEach((el) => { const t = by[el.dataset.repo]; if (t) { el.textContent = 'Updated ' + ago(t); el.title = new Date(t).toLocaleString(); fresh.push([t, el.dataset.name]); } });
  fresh.sort((a, b) => (a[0] < b[0] ? 1 : -1)); if (fresh[0]) $('#last-push').innerHTML = `Last updated: <b>${fresh[0][1]}, ${ago(fresh[0][0])}</b>.`;
}
applyPushes(JSON.parse($('#pushes').textContent));
new IntersectionObserver((x, o) => {
  if (!x[0].isIntersecting) return; o.disconnect(); let v = null; try { v = JSON.parse(store.get('gh')); } catch {}
  if (v && Date.now() - v.t < 9e5) return applyPushes(v.d);
  fetch(`https://api.github.com/users/${document.body.dataset.gh}/repos?sort=pushed&per_page=30`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { d = d.map(({ name, pushed_at }) => ({ name, pushed_at })); store.set('gh', JSON.stringify({ t: Date.now(), d })); applyPushes(d); }).catch(() => {});
}, { rootMargin: '1200px' }).observe($('#built'));

/* ---------- finish line: your race report ---------- */
let lap = 0, since = performance.now(), moved = 0, lastY = scrollY, closed = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) lap += performance.now() - since; else since = performance.now(); });
addEventListener('scroll', () => { moved += Math.abs(scrollY - lastY); lastY = scrollY; }, { passive: true });
const THINGS = JSON.parse($('#things').textContent);
function report() {
  const n = ran.size, metres = moved * .0254 / 96, best = lastReaction ?? (+store.get('best') || null);
  $('#r-react').textContent = best ? (best / 1000).toFixed(3) + ' s' : 'Not tested yet'; $('#r-ran').textContent = `${n} of ${THINGS.length}`; $('#r-dist').textContent = metres < 1000 ? metres.toFixed(1) + ' m' : (metres / 1000).toFixed(2) + ' km';
  $('#r-tx').textContent = Math.floor(performance.now() / 1000 * 2e6 / 86400).toLocaleString('en-IN');
  const left = THINGS.filter((t) => !ran.has(t[0])).slice(0, 3); $('#r-next').innerHTML = left.length ? 'Still to try: ' + left.map((t) => `<a href="${t[1]}">${t[2]}</a>`).join(', ') + '.' : 'You tried everything. Purple in every sector.';
}
new IntersectionObserver((x) => {
  if (!x[0].isIntersecting) return; report(); if (closed) return; closed = true; const ms = lap + performance.now() - since;
  const put = (v) => { const m = Math.floor(v / 6e4); $('#lap').textContent = `${m}:${((v % 6e4) / 1000).toFixed(1).padStart(4, '0')}`; }; calm ? put(ms) : tween(900, (k) => put(ms * ease(k))); sound.go();
}, { threshold: .5 }).observe($('#lap-line'));
addEventListener('ran', () => closed && report());

/* ---------- scenes load just before you reach them ---------- */
const packs = { jobs: () => import('./scenes/jobs.js').then((m) => m.jobs), built: () => import('./scenes/built.js').then((m) => m.built), more: () => import('./scenes/more.js').then((m) => m.more) };
$$('[data-scene]').forEach((el) => { const [pack, name] = el.dataset.scene.split('.'); new IntersectionObserver((x, o) => { if (x.some((e) => e.isIntersecting)) { o.disconnect(); packs[pack]().then((m) => m[name](el)).catch((e) => console.warn(name, e)); } }, { rootMargin: '900px' }).observe(el); });
