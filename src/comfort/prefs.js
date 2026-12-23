// What each visitor asked for. It stays on their own device. The same few lines run in the page's head, before anything is drawn.
const KEY = 'comfort'; export const root = document.documentElement;
const media = (q) => matchMedia(q).matches, blank = () => ({ on: {} }); let P = blank();
try { P = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const has_ = (k) => P.on[k] ?? (k === 'contrast' && media('(prefers-contrast: more)'));
export const get = (k) => ({ size: 100, theme: 'auto', motion: 'auto', rate: 1 }[k] !== undefined ? P[k] ?? { size: 100, theme: 'auto', motion: 'auto', rate: 1 }[k] : has_(k));
export const has = (k) => (' ' + (root.dataset.c || '') + ' ').includes(` ${k} `);
export const calmNow = () => (root.dataset.motion ? root.dataset.motion === 'less' : media('(prefers-reduced-motion: reduce)'));
export function apply() {
  root.dataset.theme = get('theme') === 'auto' ? (media('(prefers-color-scheme: dark)') ? 'dark' : 'light') : get('theme');
  root.dataset.motion = get('motion') === 'auto' ? (media('(prefers-reduced-motion: reduce)') ? 'less' : 'full') : get('motion');
  if (get('size') === 100) root.style.removeProperty('--z'); else root.style.setProperty('--z', get('size') / 100); root.dataset.c = [...new Set([...Object.keys(P.on), 'contrast'])].filter(has_).concat(get('size') >= 115 ? 'lg' : [], get('size') >= 150 ? 'xl' : []).join(' ');
}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
export function set(k, v) { if (['size', 'theme', 'motion', 'rate'].includes(k)) P[k] = v; else P.on[k] = v; keep(); apply(); dispatchEvent(new CustomEvent('comfort', { detail: k })); }
export function many(o) { for (const [k, v] of Object.entries(o)) if (['size', 'theme', 'motion', 'rate'].includes(k)) P[k] = v; else P.on[k] = v; keep(); apply(); dispatchEvent(new CustomEvent('comfort', { detail: 'many' })); }
export function reset() { P = blank(); keep(); apply(); dispatchEvent(new CustomEvent('comfort', { detail: 'many' })); }
for (const q of ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(prefers-contrast: more)']) matchMedia(q).addEventListener?.('change', () => { apply(); dispatchEvent(new CustomEvent('comfort', { detail: 'many' })); });
// another tab, or coming back to a page the browser kept: pick up what changed
addEventListener('pageshow', (e) => { if (!e.persisted) return; try { P = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {} apply(); dispatchEvent(new CustomEvent('comfort', { detail: 'many' })); });
