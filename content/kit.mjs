// Small building blocks for the detail pages. Text takes a little markdown: **bold**, [words](link), `code`.
import { readFileSync } from 'node:fs';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => `<a href="${u}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
const ICONS = JSON.parse(readFileSync(new URL('./icons.json', import.meta.url)));
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const p = (...t) => t.map((x) => `<p>${md(x)}</p>`).join('');
export const ul = (...t) => `<ul class="dots">${t.map((x) => `<li>${md(x)}</li>`).join('')}</ul>`;
export const h = (t) => `<h3>${md(t)}</h3>`;
export const ch = (title, ...body) => ({ title, id: slug(title), html: body.join('') });
export const fig = (name, alt, cap, play) => `<figure class="shot"><img src="%B%still/${name}.webp" width="1100" height="688" loading="lazy" decoding="async" alt="${esc(alt)}"><figcaption>${md(cap)}${play ? ` <a class="play" href="%B%#${play}">Play it in the city</a>` : ''}</figcaption></figure>`;
// a process, as stops on a line. Each step: [name, what happens, small note, colour]
export const flow = (label, steps, note = '') => `<figure class="flow"><ol style="--n:${steps.length}" aria-label="${esc(label)}">${steps.map(([t, x, s, c]) => `<li${c ? ` style="--c:${c}"` : ''}><b>${md(t)}</b>${x ? `<span>${md(x)}</span>` : ''}${s ? `<em>${md(s)}</em>` : ''}</li>`).join('')}</ol>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>`;
export const table = (head, rows, note = '') => `<figure class="tbl"><div tabindex="0" role="region" aria-label="${esc(head.join(', '))}"><table><thead><tr>${head.map((x) => `<th scope="col">${md(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-h="${esc(head[i])}">${md(x)}</td>` : `<th scope="row">${md(x)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>`;
export const nums = (rows) => `<dl class="nums">${rows.map(([v, t, x]) => `<div><dt><b class="num">${v.replace('-', '−')}</b>${md(t)}</dt><dd>${md(x)}</dd></div>`).join('')}</dl>`;
export const terms = (rows) => `<div class="terms">${rows.map(([t, x]) => `<details><summary>${md(t)}</summary><p>${md(x)}</p></details>`).join('')}</div>`;
export const links = (rows) => `<ul class="links">${rows.map(([t, u, x]) => `<li><a href="${u}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}><b>${md(t)}</b><span>${md(x)}</span></a></li>`).join('')}</ul>`;
export const icon = (n) => (ICONS[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#${ICONS[n][0]}"><path d="${ICONS[n][1]}"/></svg>` : '');
export const tools = (...n) => `<ul class="tools">${n.map((x) => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<li>${icon(b)}<span>${esc(a)}</span></li>`; }).join('')}</ul>`;
export const code = (lang, text, note = '') => `<figure class="code"><pre tabindex="0"><code>${esc(text.trim())}</code></pre><figcaption>${lang}${note ? `. ${md(note)}` : ''}</figcaption></figure>`;
export const cards = (rows) => `<div class="cards">${rows.map(([t, x, c]) => `<div${c ? ` style="--c:${c}"` : ''}><b>${md(t)}</b><p>${md(x)}</p></div>`).join('')}</div>`;
export const bars = (label, rows, unit = '', note = '') => { const top = Math.max(...rows.map((r) => r[1])); return `<figure class="bars"><div role="img" aria-label="${esc(label)}: ${rows.map((r) => `${r[0]} ${r[1]}${unit}`).join(', ')}">${rows.map(([t, v, c]) => `<div><span>${esc(t)}</span><i style="--w:${(v / top * 100).toFixed(1)}%;--c:${c || '#1f5c86'}"></i><b class="num">${v.toLocaleString('en-GB')}${unit}</b></div>`).join('')}</div>${note ? `<figcaption>${md(note)}</figcaption>` : ''}</figure>`; };
export const team = (rows) => { let i = 0; const c = ['#e4573d', '#1f6fa8', '#7d3fa0', '#2f9a5f', '#d99100']; return `<figure class="team">${rows.map(([n, t], k) => `<div style="--c:${c[k]}"><span aria-hidden="true">${Array.from({ length: n }, () => { i++; return '<i></i>'; }).join('')}</span><b>${n} ${md(t)}</b></div>`).join('')}</figure>`; };
export const note = (t) => `<p class="note">${md(t)}</p>`;
export const lab = (id, html = '') => `<div class="lab" data-lab="${id}">${html}</div>`;

// "follow one of these": the whole story is in the page, and the script turns it into one step at a time
export const trail = (what, small, steps) => `<div class="trail" data-steps="${steps.length}" role="group" aria-label="Follow ${esc(what)}"><ol>${steps.map((s, i) => `<li${i ? '' : ' class="on"'}><div class="say"><p class="at">${md(s.at)}</p><h3>${md(s.t)}</h3><p>${md(s.x)}</p></div><div class="rec"><dl>${s.rec.map(([a, b]) => `<div><dt>${md(a)}</dt><dd>${md(b)}</dd></div>`).join('')}</dl></div><div class="think"><p><b>What can go wrong</b>${md(s.bad)}</p><p><b>What I'd ask</b>${md(s.ask)}</p></div></li>`).join('')}</ol><p class="small">${md(small)}</p></div>`;
export const chat = (label, rows, small) => `<figure class="chat"><ol aria-label="${esc(label)}">${rows.map(([who, t, n]) => `<li class="${who}"><p>${md(t)}</p>${n ? `<small>${md(n)}</small>` : ''}</li>`).join('')}</ol><figcaption>${md(small)}</figcaption></figure>`;
