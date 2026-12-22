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
/* ---------- the race: everyone follows the same curve, they just start it at different moments ---------- */
const VMAX = 27, TAU = 1.05, CRUISE = 8, T1 = 2.7, V1 = VMAX * (1 - Math.exp(-T1 / TAU)), D1 = VMAX * (T1 - TAU * (1 - Math.exp(-T1 / TAU)));
const dist = (t) => (t <= 0 ? 0 : t < T1 ? VMAX * (t - TAU * (1 - Math.exp(-t / TAU))) : D1 + CRUISE * (t - T1) + (V1 - CRUISE) * .9 * (1 - Math.exp(-(t - T1) / .9)));
const velo = (t) => (t <= 0 ? 0 : t < T1 ? VMAX * (1 - Math.exp(-t / TAU)) : CRUISE + (V1 - CRUISE) * Math.exp(-(t - T1) / .9));
let side = .8, race = null, wasY = scrollY, wasT = 0, rush = 0;
function run(now) {
  const rival = race.go ? (now - race.go) / 1000 - .08 : -1, me = race.tap ? (now - race.tap) / 1000 : -1, inn = clamp((now - race.t0) / 1700), v = velo(me), hot = v / VMAX;
  const z = 1.05 + 4.15 * (1 - Math.pow(1 - inn, 3)) + dist(rival) - dist(me) + (me > T1 ? 2.6 * (1 - Math.exp(-(me - T1) / 1.2)) : 0), bend = me > 3.4 ? .022 * Math.sin((me - 3.4) * .33) * clamp((me - 3.4) / 2) : 0, kick = me > 0 && me < .5 ? 1 - me * 2 : 0;
  return { cam: dist(me), v, hot, me, rival, bend, car: z, carX: (z < 26 ? side * (1 - .75 * clamp(me / 5)) : 0) + (me > 2 ? .16 * Math.sin(now / 1900) * clamp(me - 2) : 0), speed: clamp((v - 5) / 19), spray: clamp((velo(rival) - 3) / 14), smoke: me > 0 ? clamp(1 - me / 1.1) : (rival > 0 ? .0 : 0),
    fov: .95 - .27 * hot * clamp(1.25 - Math.max(0, me - T1) / 1.6), shakeX: (Math.sin(now * .071) + Math.sin(now * .113)) * .0014 * hot + kick * .004 * Math.sin(now * .09), shakeY: (Math.sin(now * .083) + Math.sin(now * .131)) * .0016 * hot - kick * .022 + (race.go && !race.tap ? Math.sin(now * .05) * .0006 : 0) };
}
function scene(a, now) {
  const H = canvas.clientHeight, y = Math.max(0, scrollY), s = y / H, dt = now - wasT;
  if (dt > 0) { rush += (clamp(Math.abs(y - wasY) / dt / H * 520 - .12) - rush) * Math.min(1, dt / 110); wasY = y; wasT = now; }
  if (y < drives[0].el.offsetTop + drives[0].el.offsetHeight) {
    const L = layout(a, H), O = open(a), k = ease(clamp(s * 1.3)), q = race && !track?.still ? run(now, side = clamp(L.half * .62, .78, 1.3)) : null;
    if (q) { const cam = q.cam + s * 9.5; race.car = q; race.lay = L; return { ...L, ...q, horizon: mix(mix(L.horizon, O.horizon, k), .60, clamp(q.me / 1.4) * .5), nameEnd: L.nameEnd, half: L.half, cam, layer: cam < 16 ? 0 : -1, bridge: cam > 20, speed: Math.max(q.speed, rush), light: lightAt(hour ?? bengaluru()) }; }
    return { ...L, horizon: mix(L.horizon, O.horizon, k), nameEnd: mix(L.nameEnd, O.nameEnd, k), half: mix(L.half, O.half, k), cam: s * 9.5 + (calm || s > .02 ? 0 : Math.sin(now / 2300) * .05), bend: 0, layer: 0, light: lightAt(hour ?? bengaluru()), car: 0, speed: rush };
  }
  let best = null, area = 0;
  for (const d of drives) { const r = d.el.getBoundingClientRect(), v = Math.min(H, r.bottom) - Math.max(0, r.top); if (v > area) { area = v; best = [d, r]; } }
  if (!best) return null;
  const [d, r] = best, p = (H - r.top) / (H + r.height), sway = Math.sin(now / 2600);
  return { ...open(a), lampY: .2, gap: .05, cam: (p - .5) * 23, bend: d.bend, layer: d.layer, finish: d.finish, car: d.finish ? 0 : 14.5 + sway * 1.6 + (p - .5) * 6, carX: .42 * Math.sin(now / 2400), speed: rush, spray: clamp(.25 + rush * .7) * (d.hour === 'storm' ? 1 : .55), light: lightAt(d.hour) };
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

/* ---------- five lights, one reaction, one launch ---------- */
const views = { idle: $('#v-idle'), wait: $('#v-wait'), result: $('#v-result') }, FRAUD_MS = 80;
const dash = $('#wait-title'), speedo = $('#speed-o .num'), gear = $('#gear'), helm = $('.helm .rot'), leds = $$('.helm .leds i'), tread = $$('.tread'), nose = $('.nose'), tag = $('#tag'), blink = $('.blink');
let state = 'idle', timers = [], outAt = 0, revs = 0, loopId = 0;
const show = (name) => { for (const k in views) { const off = k !== name; views[k].setAttribute('aria-hidden', off); views[k].inert = off; } };
const later = (fn, ms) => timers.push(setTimeout(fn, ms)), clear = () => { timers.forEach(clearTimeout); timers = []; };
const dots = $$('#dots i'), setDots = (n) => dots.forEach((d, i) => d.classList.toggle('on', i < n));
const seat = (v) => { hero.classList.toggle('racing', v); if (v && !loopId) loopId = requestAnimationFrame(drive); };
const buzz = (ms) => navigator.vibrate?.(ms);
function park() { race = null; tag.classList.remove('on'); sound.cut(); track?.all(1); }
function reset() { clear(); state = 'idle'; seat(false); hero.classList.remove('arming'); park(); show('idle'); setDots(0); }

// Everything inside the cockpit: revs, gears, speed, the shake in the wheel
let lastGear = 0, lit = 0;
function drive(now) {
  loopId = 0; if (!hero.classList.contains('racing')) return;
  const me = race?.tap ? (now - race.tap) / 1000 : -1, v = velo(me), kmh = Math.round(v / VMAX * 332);
  let want = state === 'arming' || state === 'holding' ? .28 + lit * .12 + (state === 'holding' ? .06 * Math.sin(now / 38) : 0) : state === 'out' ? .92 : .2, g = 'N';
  if (me >= 0) { const n = Math.min(8, 1 + Math.floor(kmh / 42)); g = String(n); want = .5 + .5 * ((kmh % 42) / 42); if (n === 8) want = .82 + .1 * Math.sin(now / 90); if (n > lastGear) { if (lastGear) revs = .42; lastGear = n; } }
  revs += (want - revs) * .25; sound.engine(revs);
  const n = Math.round(clamp((revs - .22) / .74) * 15); leds.forEach((l, i) => l.classList.toggle('on', i < n));
  speedo.textContent = kmh; gear.textContent = g;
  const j = calm ? 0 : .25 + v / VMAX * 1.1; helm.style.transform = `translate(${(Math.sin(now * .09) * j).toFixed(2)}px,${(Math.sin(now * .13) * j).toFixed(2)}px) rotate(${(Math.sin(now / 620) * v / VMAX * 2.2).toFixed(2)}deg)`;
  nose.style.transform = `translateY(${(Math.sin(now * .11) * j + (me > 0 && me < .6 ? -9 * (1 - me / .6) : 0)).toFixed(2)}px)`;
  const sp = me > 0 ? (dist(me) * 240) % 32 : 0; tread.forEach((t) => t.setAttribute('transform', `translate(0 ${sp.toFixed(1)})`));
  const c = race?.car; // the label rides above the blue car
  if (c && race.lay && state !== 'launch') { const H = canvas.clientHeight, k = c.fov / c.car; tag.style.transform = `translate(${canvas.clientWidth / 2 + c.carX * k * H}px,${(1 - race.lay.horizon + k * (1 - .82)) * H}px) translate(-50%,-100%)`; tag.classList.toggle('on', c.car > 4.6 && c.car < 9); } else tag.classList.remove('on');
  loopId = requestAnimationFrame(drive);
}
const face = (text, cls = '') => { dash.textContent = text; dash.className = cls; };
async function arm() {
  clear(); const again = !!race; state = 'arming'; lit = 0; lastGear = 0; show('wait'); face('Wait'); views.wait.focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  if (again && !calm) await blink.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' }).finished;
  if (state !== 'arming') return;
  race = { t0: performance.now(), go: 0, tap: 0 }; track?.all(0); seat(true); hero.classList.add('arming');
  if (again && !calm) blink.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
  for (let i = 0; i < 5; i++) later(() => { track?.set(i, 1); setDots(i + 1); lit = i + 1; sound.light(); buzz(12); if (i === 4) state = 'holding'; }, 900 + i * 800);
  later(() => requestAnimationFrame(() => { track?.all(0); setDots(0); face('GO', 'g'); state = 'out'; outAt = performance.now(); if (race) race.go = outAt; sound.go(); buzz(45); }), 4800 + Math.random() * 2300);
}
let lastReaction = null;
function finish(ms) {
  clear(); hero.classList.remove('arming'); setDots(0);
  const out = $('#readout'), say = $('#say'), gap = $('#gap'), cls = ms == null ? 'r' : ms < 200 ? 'p' : ms < 300 ? 'g' : 'y';
  gap.style.cssText = ''; gap.hidden = ms == null;
  if (ms == null) { face('Jump start', 'r'); say.textContent = 'You moved before the lights went out. Wait until all five go dark.'; sound.bad(); buzz([30, 40, 30]); sound.cut(.1); }
  else {
    const best = Math.min(+store.get('best') || 1e9, ms), lost = Math.max(0, ms - FRAUD_MS); store.set('best', best); lastReaction = best; used('Tested your reactions');
    face((ms / 1000).toFixed(3), cls); if (race) race.tap = performance.now(); sound.pass();
    say.textContent = (lost ? `You left ${(lost / 1000).toFixed(3)} s after Fraud Fighter, the fraud engine I ran at Zigram. It needs 0.080 s to check a transaction.` : 'You beat Fraud Fighter, the fraud engine I ran at Zigram. It needs 0.080 s to check a transaction.') + (best < ms ? ` Your best is ${(best / 1000).toFixed(3)} s.` : '');
  }
  state = 'launch'; const quick = calm || !track || track.still;
  later(() => {
    state = 'result'; seat(false); show('result'); sound.cut(.5);
    out.className = 'readout ' + cls;
    if (ms == null) fit(out, 'Jump start');
    else {
      const wide = Math.round(clamp(50 + (ms - 150) * .27, 50, 150)); fit(out, (ms / 1000).toFixed(3) + ' s', wide);
      if (!calm) tween(420, (k) => { out.style.fontStretch = mix(150, wide, ease(k)) + '%'; });
      const span = Math.max(420, ms * 1.12), w = gap.clientWidth; gap.style.setProperty('--w', w + 'px'); const [f, m] = [$('.ff', gap), $('.me', gap)], put = (t) => { f.style.setProperty('--x', Math.min(t, FRAUD_MS) / span + 60 / w); m.style.setProperty('--x', Math.min(t, ms) / span + 60 / w); };
      calm ? put(1e4) : tween(700, (k) => put(ms * k));
    }
    $('#loud').hidden = sound.on; $('#again').focus({ preventScroll: true });
  }, quick ? (ms == null ? 700 : 900) : ms == null ? 1300 : 3100);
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
$('#loud').addEventListener('click', () => { spk.click(); $('#loud').hidden = true; arm(); });
$('#dare').addEventListener('click', async (e) => {
  const best = +store.get('best'), t = `I reacted in ${(best / 1000).toFixed(3)} s at the start lights on Hrishikesh Sarode's résumé. Can you beat it?`, b = e.currentTarget, url = location.origin + location.pathname;
  try { if (navigator.share) await navigator.share({ text: t, url }); else { await navigator.clipboard.writeText(t + ' ' + url); b.textContent = 'Copied, now paste it to them'; } } catch (x) { if (x.name !== 'AbortError') b.textContent = 'Sharing is blocked here'; }
  setTimeout(() => { b.textContent = 'Challenge a friend'; }, 2600);
});
// "Drive to the work" really does: one smooth run down the road, handed back the moment you touch the page
const ride = (e) => {
  if (calm) return; e.preventDefault(); const to = $('#work').getBoundingClientRect().top + scrollY - 60, from = scrollY; let stop = false; const quit = () => { stop = true; }; ['wheel', 'touchstart', 'keydown'].forEach((n) => addEventListener(n, quit, { once: true, passive: true })); sound.pass();
  tween(2600, (k) => { if (!stop) scrollTo({ top: from + (to - from) * ease(k), behavior: 'instant' }); }).then(() => { if (!stop) { history.replaceState(null, '', '#work'); $('#work').setAttribute('tabindex', '-1'); $('#work').focus({ preventScroll: true }); } });
};
$('#go').addEventListener('click', ride); $('#see').addEventListener('click', ride);
const racing = () => ['arming', 'holding', 'out'].includes(state);
document.addEventListener('visibilitychange', () => { if (document.hidden && racing()) reset(); });
addEventListener('scroll', () => { if (racing() && scrollY > innerHeight * .4) reset(); }, { passive: true });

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
