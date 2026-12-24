// Small building blocks for the detail pages. Text takes a little markdown: **bold**, [words](link), `code`.
import { readFileSync } from 'node:fs';
import { scene, ALT, drawn } from './scenes.mjs';
import { LEADS } from './leads.mjs';
import { STEPS, stepIcon } from './steps.mjs';
import { story } from './stories.mjs';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => `<a href="${u}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
const ICONS = JSON.parse(readFileSync(new URL('./icons.json', import.meta.url)));
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const p = (...t) => t.map((x) => `<p>${md(x)}</p>`).join('');
export const ul = (...t) => `<ul class="dots">${t.map((x) => `<li>${md(x)}</li>`).join('')}</ul>`;
export const h = (t) => `<h3>${md(t)}</h3>`;
// Picture first. A chapter shows its opening sentence and its pictures; the rest of the words wait behind "Read the rest".
// PICS gives a drawing (content/scenes.mjs) to chapters that would otherwise be all text.
const PICS = { 'How a machine reads a meter': 'meter', 'The company and the problem': 'direct', 'Five doors instead of one': 'doors', 'AI in the product, and behind it': 'human', 'Finding out what to build, and selling it': 'desk', 'The company': 'hoarding', 'Four rulebooks, one product': 'rulebooks', 'Forward deployed: working at the client\'s desk': 'desk', 'Writing down what can break': 'breaks', 'Find where the time goes': 'trace', 'Write down what can break': 'breaks', 'Build one you can click': 'click', 'Keep a person in the loop': 'loop', 'Measure, then go again': 'measure', 'An assistant that can\'t invent a cafe': 'rag', 'An assistant that can\'t invent a café': 'rag', 'What I bring to it': 'plugs', 'AI that sorts, people who decide': 'loop' };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), count = (h) => (text(h) ? text(h).split(' ').length : 0);
const SOFT = /^<p>|^<div class="steps-w">|^<ul class="dots">|^<figure class="(tbl|code)"/, SHOWN = /class="(shot|flow|lab|trail|chat|bars|team|screens|nums|pair|cards|stage-c|scene|plat|fours)[ "]/;
const even = (s) => ['a', 'b', 'code'].every((t) => (s.match(new RegExp(`<${t}[ >]`, 'g')) || []).length === (s.match(new RegExp(`</${t}>`, 'g')) || []).length);
const first = (para) => { const s = para.slice(3, -4), re = /[.!?]["”]?(?:<\/[ab]>)?\s+(?=[A-Z"“<[0-9])/g; let m; while ((m = re.exec(s))) { const k = m.index + m[0].trimEnd().length, a = s.slice(0, k); if (even(a) && text(a).length >= 42) return [a, s.slice(k).trim()]; } return [s, '']; };
export const lead = (t) => `<!--lead-->${md(t)}`;
export const picture = (n) => `<div class="scene">${scene(n, ALT[n])}</div>`;
export const rest = (html, label = 'Read the rest') => { const s = Math.round(count(html) / 230 * 60); return `<details class="rest"><summary>${label}<small>${s < 50 ? `${Math.max(10, Math.round(s / 10) * 10)} seconds` : `${Math.round(s / 60) || 1} min`}</small></summary><div>${html}</div></details>`; };
export const ch = (title, ...body) => {
  const o = { title, id: slug(title) }, bl = body.flatMap((b) => (b.startsWith('<p>') ? b.match(/<p>[\s\S]*?<\/p>/g) : [b])), said = bl[0]?.startsWith('<!--lead-->') ? bl.shift().slice(11) : LEADS[title] && md(LEADS[title]), own = bl[0]?.startsWith('<div class="scene">') ? bl.shift() : '', pic = own || (PICS[title] && picture(PICS[title])), soft = bl.filter((b) => SOFT.test(b));
  // the full sentence for each step moves out of its picture and into the fold
  for (let i = 0; i < bl.length; i++) { const m = bl[i].match(/<!--words-->([\s\S]*?)<!--\/words-->/); if (m) { bl[i] = bl[i].replace(m[0], ''); bl.splice(i + 1, 0, `<div class="steps-w">${m[1]}</div>`); } }
  const told = bl.some((b) => b.startsWith('<div class="steps-w">'));
  if (!told && (!(pic || bl.some((b) => SHOWN.test(b))) || soft.reduce((n, b) => n + count(b), 0) < 34)) { if (pic) bl.splice(bl[0]?.startsWith('<p>') ? 1 : 0, 0, pic); return { ...o, html: bl.join('') }; }
  const show = [], fold = []; let k = 0; if (said) show.push(`<p>${said}</p>`); else if (bl[0].startsWith('<p>')) { const [a, b] = first(bl[0]); show.push(`<p>${a}</p>`); if (b) fold.push(`<p>${b}</p>`); k = 1; } if (pic) show.push(pic);
  for (; k < bl.length; k++) { const b = bl[k]; if (b.startsWith('<h3>')) { let j = k + 1; while (bl[j]?.startsWith('<p>')) j++; const open = bl[j] && !SOFT.test(bl[j]) && !bl[j].startsWith('<h3>'); if (open) show.push(b); if (!open || j > k + 1) fold.push(b.replace(/h3>/g, 'h4>')); } else (SOFT.test(b) ? fold : show).push(b); }
  return { ...o, html: show.join('') + (fold.length ? rest(fold.join('')) : '') };
};
export const fig = (name, alt, cap, play) => `<figure class="shot"><img src="%B%still/${name}.webp" width="1100" height="688" loading="lazy" decoding="async" alt="${esc(alt)}"><figcaption>${md(cap)}${play ? ` <a class="play" href="%B%#${play}">Play it in the city</a>` : ''}</figcaption></figure>`;
// a process, as stops on a line. Each step: [name, what happens, small note, colour]
export const flow = (label, steps, note = '') => {
  const S = STEPS[label]; if (S?.length !== steps.length) throw new Error(`content/steps.mjs needs ${steps.length} icons for "${label}"`);
  const same = steps.every(([, x, s], i) => (x === S[i][1] && !s)), long = same ? '' : `<!--words--><h4>${esc(label)}</h4><ol class="said">${steps.map(([t, x, s]) => `<li><b>${md(t)}.</b> ${md(x)}${s ? `${/[.?!]$/.test(x) ? '' : '.'} <em>${md(s)}</em>` : ''}</li>`).join('')}</ol><!--/words-->`;
  return `<figure class="flow"><ol style="--n:${steps.length}" aria-label="${esc(label)}">${steps.map(([t, , s, col], i) => `<li style="--c:${col};--i:${i}">${stepIcon(S[i][0], col)}<b>${md(t)}</b><span>${md(S[i][1])}</span>${S[i][2] ? `<em>${md(s)}</em>` : ''}</li>`).join('')}</ol>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>${long}`;
};
export const table = (head, rows, note = '') => `<figure class="tbl"><div tabindex="0" role="region" aria-label="${esc(head.join(', '))}"><table><thead><tr>${head.map((x) => `<th scope="col">${md(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-h="${esc(head[i])}">${md(x)}</td>` : `<th scope="row">${md(x)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>`;
const DRAWN = new Set(['20 lakh', '80 ms', '150+', '500+', '400', '20,000+', '14']);
export const nums = (rows) => `<dl class="nums">${rows.map(([v, t, x]) => `<div><dt><b class="num">${v.replace('-', '−')}</b>${md(t)}${/^-\d+%$/.test(v) ? drawn(v, 'time') : /^\+\d+%$/.test(v) ? drawn(v, 'growth') : DRAWN.has(v) ? drawn(v, 'scale') : ''}</dt><dd>${md(x)}</dd></div>`).join('')}</dl>`;
export const terms = (rows) => `<div class="terms">${rows.map(([t, x]) => `<details><summary>${md(t)}</summary><p>${md(x)}</p></details>`).join('')}</div>`;
export const links = (rows) => `<ul class="links">${rows.map(([t, u, x]) => `<li><a href="${u}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}><b>${md(t)}</b><span>${md(x)}</span></a></li>`).join('')}</ul>`;
export const icon = (n) => (ICONS[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#${ICONS[n][0]}"><path d="${ICONS[n][1]}"/></svg>` : '');
export const tools = (...n) => `<ul class="tools">${n.map((x) => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<li>${icon(b)}<span>${esc(a)}</span></li>`; }).join('')}</ul>`;
export const code = (lang, text, note = '') => `<figure class="code"><pre tabindex="0"><code>${esc(text.trim())}</code></pre><figcaption>${lang}${note ? `. ${md(note)}` : ''}</figcaption></figure>`;
export const cards = (rows) => `<div class="cards">${rows.map(([t, x, c]) => `<details${c ? ` style="--c:${c}"` : ''}><summary>${md(t)}</summary><p>${md(x)}</p></details>`).join('')}</div>`;
export const bars = (label, rows, unit = '', note = '') => { const top = Math.max(...rows.map((r) => r[1])); return `<figure class="bars"><div role="img" aria-label="${esc(label)}: ${rows.map((r) => `${r[0]} ${r[1]}${unit}`).join(', ')}">${rows.map(([t, v, c]) => `<div><span>${esc(t)}</span><i style="--w:${(v / top * 100).toFixed(1)}%;--c:${c || '#1f5c86'}"></i><b class="num">${v.toLocaleString('en-GB')}${unit}</b></div>`).join('')}</div>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>`; };
export const team = (rows) => { let i = 0; const c = ['#e4573d', '#1f6fa8', '#7d3fa0', '#2f9a5f', '#d99100']; return `<figure class="team">${rows.map(([n, t], k) => `<div style="--c:${c[k]}"><span aria-hidden="true">${Array.from({ length: n }, () => { i++; return '<i></i>'; }).join('')}</span><b>${n} ${md(t)}</b></div>`).join('')}</figure>`; };
export const note = (t) => `<p class="note">${md(t)}</p>`;
export const lab = (id, html = '') => `<div class="lab" data-lab="${id}">${html}</div>`;

// "follow one of these": the whole story is in the page, and the script turns it into one step at a time
export const trail = (what, small, steps) => { const pics = story(what, steps.length); return `<div class="trail" data-steps="${steps.length}" role="group" aria-label="Follow ${esc(what)}"><ol>${steps.map((s, i) => `<li${i ? '' : ' class="on"'}><div class="pic">${pics[i]}</div><div class="tell"><div class="say"><p class="at">${md(s.at)}</p><h3>${md(s.t)}</h3><p>${md(s.s)}</p></div><div class="rec"><dl>${s.rec.map(([a, b]) => `<div><dt>${md(a)}</dt><dd>${md(b)}</dd></div>`).join('')}</dl></div></div><details class="rest think"><summary>Read the rest <small>and what can fail</small></summary><div><p>${md(s.x)}</p><p><b>What can go wrong</b>${md(s.bad)}</p><p><b>What I'd ask</b>${md(s.ask)}</p></div></details></li>`).join('')}</ol><p class="small">${md(small)}</p></div>`; };
export const chat = (label, rows, small) => `<figure class="chat"><ol aria-label="${esc(label)}">${rows.map(([who, t, n]) => `<li class="${who}"><p>${md(t)}</p>${n ? `<small>${md(n)}</small>` : ''}</li>`).join('')}</ol><figcaption>${md(small)}</figcaption></figure>`;
