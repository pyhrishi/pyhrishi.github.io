export const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t) => 1 - Math.pow(1 - t, 3);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const font = (w, s) => `${w} ${s}px Schibsted, sans-serif`;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// live: it changes when someone changes the setting
import { calmNow } from '../comfort/prefs.js';
export let calm = calmNow(); addEventListener('comfort', () => { calm = calmNow(); });
export const base = () => document.body.dataset.base;
export const text = async (f) => (await fetch(base() + 'data/' + f)).text();
export const ints = async (f, T = Int16Array) => new T(Uint8Array.from(atob(await text(f)), (c) => c.charCodeAt(0)).buffer);
// every demo reports here once someone really uses it; the finish line reads it back
export const ran = new Set();
export const used = (name) => { ran.add(name); dispatchEvent(new Event('ran')); };

// Canvas that knows its size, redraws on resize and only animates while on screen.
const still = () => 'paused' in document.documentElement.dataset;
export function stage(cv, draw) {
  const x = cv.getContext('2d'); let W = 0, H = 0, on = false, raf = 0, run = false;
  const frame = (t) => { raf = 0; draw(x, W, H, t); if (on && run && !raf && !still()) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && W) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); if (Math.abs(r.width - W) < .5 && Math.abs(r.height - H) < .5) return; W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); kick(); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) kick(); }).observe(cv);
  addEventListener('pausing', (e) => { if (!e.detail && on && run) kick(); });
  return { kick, play(v) { run = v; if (v) kick(); }, get w() { return W; }, get h() { return H; } };
}
// Runs f(progress, elapsed ms) every frame for ms, then resolves.
export function tween(ms, f) {
  let id = 0, stop = false;
  const p = new Promise((res) => { let t0 = 0; const go = (t) => { if (stop) return res(false); t0 ||= t; const k = Math.min(1, (t - t0) / ms); f(k, t - t0); k < 1 ? (id = requestAnimationFrame(go)) : res(true); }; id = requestAnimationFrame(go); });
  p.cancel = () => { stop = true; cancelAnimationFrame(id); }; return p;
}
/* the drawn pictures move once as they come into view, and again if you point at one */
export const pictures = () => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('on'); } }), { threshold: .3 }); $$('.flow').forEach((f) => io.observe(f)); $$('.sc').forEach((s) => { io.observe(s); (s.closest('a') || s).addEventListener('pointerenter', (e) => { if (calm || e.pointerType !== 'mouse' || s.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return; s.classList.remove('on'); void s.getBoundingClientRect(); s.getAnimations({ subtree: true }).forEach((a) => { a.currentTime = 0; }); s.classList.add('on'); }); }); };
export const seen = (el, f, threshold = .5) => new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold }).observe(el);
