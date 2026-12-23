// Gestures, shortcuts and settings that work on every page. Each gesture has a button that does the same thing.
import { get, set, has, many, reset, root } from './prefs.js';
export { has, get };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
export const buzz = (n = 8) => { if (!has('nobuzz')) try { navigator.vibrate?.(n); } catch {} };
const later = { sheets: () => import('./sheets.js'), listen: () => import('./listen.js') };

/* a short message at the bottom, read out by screen readers too */
let toast = null, tid = 0;
export function say(t, act, ms = 4200) { toast ||= el('<div class="toast" role="status"></div>'); const home = $('dialog[open]') || document.body; if (toast.parentNode !== home) { toast.classList.remove('on'); home.append(toast); void toast.offsetWidth; } toast.innerHTML = ''; toast.append(el(`<span></span>`)); toast.firstChild.textContent = t; if (act) { const b = el('<button type="button"></button>'); b.textContent = act[0]; b.addEventListener('click', () => { toast.classList.remove('on'); act[1](); }); toast.append(b, el('<button type="button" class="x" aria-label="Close">×</button>')); toast.lastChild.addEventListener('click', () => toast.classList.remove('on')); } toast.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => toast.classList.remove('on'), act ? 11000 : Math.max(ms, t.length * 60)); }

/* are swipes welcome right now? Not if they are switched off, not while the page is zoomed in, not under a sheet. */
const vv = window.visualViewport; let zoomed = false; vv?.addEventListener('resize', () => { zoomed = vv.scale > 1.05; root.toggleAttribute('data-zoomed', zoomed); });
export const able = () => !zoomed && !has('noswipe') && !$('dialog[open]');
export const EDGE = 26; const edge = (x) => (x <= EDGE ? 'back' : x >= innerWidth - EDGE ? 'next' : ''), OWN = 'input,pre,.street,.screens,.tbl>div,.scrub,.pad';

let O = { where: () => null, keys: () => false };
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
let g = null, cue = null; const FAR = 84, PULL = 150;
const hide = () => { if (cue) { const c = cue; cue = null; c.classList.add('off'); setTimeout(() => c.remove(), 200); } g = null; };
addEventListener('touchstart', (e) => {
  hide(); const t = e.touches[0];
  if (e.touches.length === 2) { two = e.target.closest?.('.pad') ? null : { t: e.timeStamp, a: [...e.touches].map((q) => [q.clientX, q.clientY]), ok: true }; return; }
  if (e.touches.length > 2) { two = null; return; } if (!able() || e.target.closest?.(OWN)) return;
  const k = edge(t.clientX); if (k) { const w = O.where(k); if (w) g = { k, w, x: t.clientX, y: t.clientY, on: false }; } else if (O.pull && scrollY <= 0) { const w = O.where('up'); if (w) g = { k: 'pull', w, x: t.clientX, y: t.clientY, on: false }; }
}, { passive: true });
addEventListener('touchmove', (e) => {
  if (two && e.touches.length === 2 && [...e.touches].some((q, i) => Math.hypot(q.clientX - two.a[i][0], q.clientY - two.a[i][1]) > 14)) two.ok = false;
  if (!g || e.touches.length !== 1) return; const t = e.touches[0], dx = (t.clientX - g.x) * (g.k === 'next' ? -1 : 1), dy = t.clientY - g.y, go = g.k === 'pull' ? dy : dx, side = Math.abs(g.k === 'pull' ? dx : dy);
  if (!g.on) { if (side > 12 && side > go) return void (g = null); if (go < -6) return void (g = null); if (go < (g.k === 'pull' ? 46 : 10)) return; g.on = true; cue = document.body.appendChild(el(`<div class="cue ${g.k}" aria-hidden="true">${ARROW}<span></span></div>`)); $('span', cue).textContent = g.w.text; dispatchEvent(new Event('slide')); }
  const k = Math.max(0, Math.min(1, go / (g.k === 'pull' ? PULL : FAR))), was = g.full; g.full = k >= 1; if (g.full !== was && g.full) buzz(12); cue.classList.toggle('go', g.full); cue.style.setProperty('--k', k.toFixed(3)); cue.style.setProperty('--y', t.clientY + 'px');
}, { passive: true });
let two = null; addEventListener('touchend', (e) => {
  if (two) { const q = two; two = null; if (q.ok && e.timeStamp - q.t < 300 && able()) { buzz(); act.comfort(); } return hide(); }
  const q = g, full = g?.on && g.full; hide(); if (full) q.w.go();
}, { passive: true }); addEventListener('touchcancel', () => { two = null; hide(); }, { passive: true });
// the last resort for a two-finger tap that lands on the city, which has pinch and twist of its own
export const cancelTwo = () => { if (two) two.ok = false; };

/* swipe left or right on one thing: fn(1) for the next one, fn(-1) for the one before */
export function swipe(node, fn) { if (!node) return; let s = null; node.addEventListener('touchstart', (e) => { const t = e.touches[0]; s = e.touches.length === 1 && able() && !edge(t.clientX) && !e.target.closest('input,pre') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true }); node.addEventListener('touchend', (e) => { if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; s = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) { buzz(); fn(dx < 0 ? 1 : -1); } }, { passive: true }); }
/* press and hold: fn(x, y). Moving or letting go early cancels it. */
export function hold(node, fn, ok = () => true) { let id = 0, x = 0, y = 0, done = false; const stop = () => { clearTimeout(id); id = 0; }; addEventListener('touchstart', (e) => { if (e.touches.length > 1) stop(); }, { passive: true, capture: true }); node.addEventListener('pointerdown', (e) => { done = false; stop(); if (e.button || !e.isPrimary || !ok(e)) return; x = e.clientX; y = e.clientY; id = setTimeout(() => { id = 0; if (fn(x, y, e) !== false) { done = true; buzz(18); } }, 480); }); node.addEventListener('pointermove', (e) => { if (id && Math.hypot(e.clientX - x, e.clientY - y) > 9) stop(); }); for (const n of ['pointerup', 'pointercancel']) node.addEventListener(n, stop); node.addEventListener('click', (e) => { if (done) { e.preventDefault(); e.stopImmediatePropagation(); done = false; } }, true); }

/* everything a button, a key or a gesture can ask for */
export const act = {
  back() { O.where('back')?.go(); }, next() { O.where('next')?.go(); }, up() { O.where('up')?.go(); },
  top() { scrollTo({ top: 0, behavior: root.dataset.motion === 'less' ? 'auto' : 'smooth' }); },
  comfort: async () => (await later.sheets()).comfort(), keys: async () => (await later.sheets()).keys(O.home), contents: async () => (await later.sheets()).contents(), peek: async (d) => (await later.sheets()).peek(d), picture: async (img) => (await later.sheets()).picture(img), describe: async () => { const t = await O.describe?.(); if (t) (await later.sheets()).describe(t); },
  listen: async () => { if (!('speechSynthesis' in window)) return say('This browser has no voice to read with.'); (await later.listen()).listen(O.text); },
  pause() { const v = !('paused' in root.dataset); if (v) root.dataset.paused = ''; else delete root.dataset.paused; dispatchEvent(new CustomEvent('pausing', { detail: v })); sync(); say(v ? 'Everything is still. Press M or use Comfort to start it again.' : 'Moving again.'); },
  reset() { reset(); say('Everything is back to how it was.'); },
};
export const PRESET = { read: { size: 125, letters: true, space: true, links: true }, low: { size: 150, contrast: true, big: true, focus: true, links: true }, calm: { motion: 'less', soft: true, brief: true }, hand: { big: true } };
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do],[data-set],[data-pick],[data-preset]'); if (!b) { const bar = e.target.closest?.('.bar'); if (bar && !e.target.closest('a,button,summary,details')) act.top(); return; }
  const d = b.dataset; if (d.do) act[d.do]?.(b); if (d.set) set(d.set, !get(d.set)); if (d.pick) { const [k, v] = d.pick.split(':'); set(k, k === 'size' ? +v : k === 'rate' ? +v : v); } if (d.preset) { many(PRESET[d.preset]); say(`${b.textContent.trim()} is on. "Put it all back" undoes it.`); } buzz();
});
export function sync(r = document) { for (const b of $$('[data-set]', r)) { const v = get(b.dataset.set) !== ('not' in b.dataset); b.setAttribute(b.getAttribute('role') === 'switch' ? 'aria-checked' : 'aria-pressed', String(!!v)); if (b.dataset.words) b.textContent = b.dataset.words.split('|')[v ? 1 : 0]; } for (const b of $$('[data-pick]', r)) { const [k, v] = b.dataset.pick.split(':'); b.setAttribute('aria-pressed', String(String(get(k)) === v)); } for (const b of $$('[data-do=pause][role=switch]', r)) b.setAttribute('aria-checked', String('paused' in root.dataset)); }
addEventListener('comfort', (e) => { sync(); ruler(); if (O.changed) O.changed(e.detail); });

/* shortcuts: one key each, and they can be switched off */
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || has('nokeys') || $('dialog[open]')) return; const t = e.target, typing = t.closest?.('input:not([type=range]),textarea,select,[contenteditable]'); if (typing) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (O.keys(k, e)) return void e.preventDefault(); const m = { '?': 'keys', c: 'comfort', l: 'listen', d: 'describe', m: 'pause', n: 'next', b: 'back' }[k]; if (m) { e.preventDefault(); act[m](); }
});

/* captions for the sounds of the city */
let cap = null, cid = 0; addEventListener('heard', (e) => { if (!has('captions')) return; cap ||= document.body.appendChild(el('<div class="cap" aria-hidden="true"></div>')); cap.textContent = `[${e.detail}]`; cap.classList.add('on'); clearTimeout(cid); cid = setTimeout(() => cap.classList.remove('on'), 1700); });

/* a reading ruler that follows the finger or the mouse */
let rule = null; const place = (y) => rule?.style.setProperty('--y', y + 'px'); function ruler() { if (has('ruler') && !rule) { rule = document.body.appendChild(el('<div class="ruler" aria-hidden="true"></div>')); place(innerHeight * .4); } else if (!has('ruler') && rule) { rule.remove(); rule = null; } }
addEventListener('pointermove', (e) => place(e.clientY), { passive: true }); addEventListener('pointerdown', (e) => place(e.clientY), { passive: true });

export function start(o) { O = { ...O, ...o }; sync(); ruler(); if (!('speechSynthesis' in window)) $$('[data-do=listen]').forEach((b) => (b.hidden = true)); }
// back to the page someone came from if it was one of ours, otherwise to a sensible place
export const cameFrom = () => { try { return history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin; } catch { return false; } };
