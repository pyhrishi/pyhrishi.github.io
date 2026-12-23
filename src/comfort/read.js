// Help for reading a long page: how much is left, where you were, what a word means, and links to a part.
import { $, $$, el, say, act, swipe, start, cameFrom, has, buzz } from './core.js';
const link = (r) => $(`link[rel=${r}]`), heads = $$('.ch'), titles = heads.map((h) => $('h2', h).textContent), smooth = () => (document.documentElement.dataset.motion === 'less' ? 'auto' : 'smooth');
const at = () => { let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) k = i; }); return k; };
const jump = (i) => heads[Math.max(0, Math.min(heads.length - 1, i))]?.scrollIntoView({ behavior: smooth() });
const place = (r) => { const l = link(r); return l && { text: l.title, go: () => { location.href = l.href; } }; };
export function reading() {
  start({
    pull: true, text: '.body',
    where: (k) => (k === 'back' ? (cameFrom() ? { text: 'Back', go: () => history.back() } : place('up')) : place(k)),
    keys(k) { if (k === 'j' || k === 'k') { jump(at() + (k === 'j' ? 1 : -1)); return true; } if (/^[1-5]$/.test(k)) { const a = $$('.menu a')[+k]; if (a) location.href = a.href; return true; } if (k === '/') { find(); return true; } if (k === 'Escape' && $('.gloss')) { shut(); return true; } return false; },
    describe() { const k = at(), h = heads[k], t = $('.trail', h), im = $('.shot img', h), on = t && $$(':scope>ol>li', t).findIndex((l) => l.classList.contains('on')); return `You are on the page "${$('h1').textContent.trim().replace(/[.]$/, '')}". This is part ${k + 1} of ${heads.length}, "${titles[k]}".${t ? ` It has a story in ${$$(':scope>ol>li', t).length} steps, and you are on step ${on + 1}.` : ''}${im ? ` There is a picture: ${im.alt.replace(/[.]$/, '')}.` : ''}${$('[data-lab]', h) ? ' There is something to try yourself.' : ''} ${left()}`; },
  });
  /* how far, and how long */
  const words = heads.map((h) => h.textContent.split(/\s+/).length), total = words.reduce((a, b) => a + b, 0), bar = $('.bar'), out = $$('.mins'), line = bar.appendChild(el('<i class="far" aria-hidden="true"></i>')); let q = 0;
  const gone = () => { const b = $('.body').getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight * .7 - b.top) / b.height)); }, mins = () => Math.ceil(total * (1 - gone()) / 230), left = () => (gone() > .985 ? 'You have reached the end.' : `About ${mins()} minute${mins() === 1 ? '' : 's'} of reading left.`);
  const paint = () => { q = 0; line.style.scale = `${gone().toFixed(4)} 1`; const t = gone() > .985 ? 'Finished' : `${mins()} min left`; out.forEach((o) => { if (o.textContent !== t) o.textContent = t; }); }; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(paint); }, { passive: true }); paint();
  /* where you were */
  const KEY = 'read:' + location.pathname; let was = null; try { was = localStorage.getItem(KEY); } catch {} const i0 = heads.findIndex((h) => h.id === was); if (i0 > 1 && i0 < heads.length - 1 && !location.hash && scrollY < 40) setTimeout(() => { if (scrollY < 300) say(`Last time you reached "${titles[i0]}".`, ['Carry on', () => jump(i0)]); }, 900);
  const save = () => { try { const k = at(); k > 1 && k < heads.length - 1 ? localStorage.setItem(KEY, heads[k].id) : k >= heads.length - 1 && localStorage.removeItem(KEY); } catch {} }; addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  /* a link to this part */
  heads.forEach((h) => { const t = $('h2', h), b = el(`<button class="anchor" type="button"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg></button>`); b.setAttribute('aria-label', `Share a link to "${t.textContent}"`); b.addEventListener('click', async () => { const url = location.href.split('#')[0] + '#' + h.id; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: `${t.textContent}, Hrishikesh Sarode`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); say('Link copied.'); } catch { history.replaceState(null, '', '#' + h.id); say('The link is in the address bar.'); } }); const w = el('<div class="hl"></div>'); t.before(w); w.append(t, b); });
  /* pictures open on their own */
  $$('.shot img,.phone img,.top .pic').forEach((im) => { const b = el(`<button class="look" type="button"></button>`); b.setAttribute('aria-label', 'Open the picture' + (im.alt ? ': ' + im.alt : '')); im.before(b); b.append(im); b.addEventListener('click', () => act.picture(im)); });
  /* stories: swipe sideways for the next step */
  $$('.trail').forEach((t) => swipe($(':scope>ol', t), (d) => { const [b, n] = $$('.steps button', t), k = $$(':scope>ol>li', t); if (d > 0) { if (!k[k.length - 1].classList.contains('on')) n.click(); } else b.click(); }));
  (window.requestIdleCallback || setTimeout)(gloss); if (location.hash === '#search') find();
}
function find() { const lab = $('[data-lab=atlas]'); if (!lab) { const s = $$('.menu a').find((a) => a.textContent === 'Skills'); if (s) location.href = s.href.split('#')[0] + '#search'; return; } lab.scrollIntoView({ block: 'start' }); let n = 0; const t = setInterval(() => { const i = $('#a-in'); if (i || ++n > 40) { clearInterval(t); i?.focus(); } }, 100); }
/* the words at the end of the page, explained where they first turn up */
let pop = null; const shut = () => { if (pop) { pop.by.setAttribute('aria-expanded', 'false'); pop.remove(); pop = null; } };
function gloss() {
  const T = $$('.terms details').map((d) => ({ w: $('summary', d).textContent.trim(), x: $('p', d).textContent, d })).sort((a, b) => b.w.length - a.w.length), spots = $$('.ch>p,.ch>ul>li,.tbl td,.cards p,.flow span,.flow em,.nums dd,.say p:not(.at),.note'); if (!T.length) return;
  for (const t of T) { const caps = /^[A-Za-z]*[A-Z]{2}/.test(t.w), re = new RegExp(`(^|[^\\w-])(${t.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es)?)(?![\\w-])`, caps ? '' : 'i'); let done = false;
    for (const p of spots) { if (done) break; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, m = re.exec(n.data); if (!m || n.parentElement.closest('a,button,code')) continue; const r = n.splitText(m.index + m[1].length); r.splitText(m[2].length); const b = el('<button class="word" type="button" aria-expanded="false"></button>'); b.textContent = m[2]; b.dataset.x = t.x; r.replaceWith(b); done = true; break; } } }
  document.addEventListener('click', (e) => { const b = e.target.closest('.word'), mine = b && pop?.by === b; if (!e.target.closest('.gloss')) shut(); if (!b || mine) return; pop = el('<div class="gloss" role="note"><b></b><p></p></div>'); $('b', pop).textContent = b.textContent; $('p', pop).textContent = b.dataset.x; pop.by = b; b.after(pop); b.setAttribute('aria-expanded', 'true'); const r = b.getBoundingClientRect(), w = Math.min(330, innerWidth - 32), h = b.closest('p,li,td,dd,div').getBoundingClientRect(); pop.style.width = w + 'px'; const par = pop.offsetParent.getBoundingClientRect(); pop.style.left = Math.max(16, Math.min(innerWidth - w - 16, r.left)) - par.left + 'px'; pop.style.top = r.bottom - par.top + 8 + 'px'; });
}
