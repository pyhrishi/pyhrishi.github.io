// Writes the detail pages: one for each company, plus numbers, method, skills and projects.
import { mkdir, writeFile } from 'node:fs/promises';
import { esc, md } from './content/kit.mjs';
import * as A from './content/pages/work-a.mjs';
import * as B from './content/pages/work-b.mjs';
import * as M from './content/pages/more.mjs';
const S = { ...A, ...B };
export const PAGES = ['work/bidgely/', 'work/zintlr/', 'work/zigram/', 'work/datahash/', 'work/medianet/', 'numbers/', 'method/', 'skills/', 'projects/'];
export async function buildPages({ D, head, css, mark, script, paint }) {
  const names = { 'numbers/': 'Numbers', 'method/': 'How I work', 'skills/': 'Skills', 'projects/': 'Projects', 'resume/': 'Résumé' };
  const nav = (b, on) => [[`${b}#work`, 'City', ''], ...D.roles.map((r) => [`${b}work/${r.id}/`, r.company, `work/${r.id}/`]), ...Object.entries(names).map(([u, t]) => [b + u, t, u])].map(([u, t, k]) => [t, `<a href="${u}"${k && k === on ? ' aria-current="page"' : ''}>${t}</a>`]);
  const write = async (path, o) => { const b = '../'.repeat(path.split('/').length - 1), fix = (s) => s.replaceAll('%B%', b), links = nav(b, path), wide = links.filter(([t]) => path.startsWith('work/') ? !['Numbers', 'How I work', 'Skills', 'Projects'].includes(t) : !D.roles.some((r) => r.company === t));
    const toc = (cls) => `<ol>${o.chapters.map((c) => `<li><a href="#${c.id}">${md(c.title)}</a></li>`).join('')}</ol>`;
    const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: D.name, item: D.url }, { '@type': 'ListItem', position: 2, name: o.name, item: D.url + path }] };
    const html = `${head(b, `${o.name}, Hrishikesh Sarode`, o.desc, path, css)}<script type="application/ld+json">${JSON.stringify(ld)}</script><script type="module" src="${b}${script}"></script></head>
<body data-base="${b}"><a class="skip" href="#read">Skip to the page</a>
<header class="bar"><a class="mark" href="${b}" aria-label="Hrishikesh Sarode, back to the city">${mark}<span>Hrishikesh Sarode</span></a><nav aria-label="Main">${wide.map((x) => x[1]).join('')}</nav><details class="menu"><summary>Menu</summary><div>${links.map((x) => x[1]).join('')}</div></details></header>
<main id="read"><div class="top">${o.pic ? `<img class="pic" src="${b}still/${o.pic[0]}-hero.webp" srcset="${b}still/${o.pic[0]}.webp 1100w, ${b}still/${o.pic[0]}-hero.webp 1760w" sizes="100vw" width="1760" height="1100" alt="${esc(o.pic[1])}" fetchpriority="high">` : `<img class="pic" src="${b}still/${o.sky}-wide.webp" width="1800" height="1075" alt="" fetchpriority="high">`}</div>
<div class="board" style="--c:${o.c}${o.on ? `;--on:${o.on}` : ''}"><p class="sign">${o.logo ? `<img src="${b}logos/${o.logo}.webp" width="52" height="52" alt="">` : ''}<b>${esc(o.sign)}</b><span>${esc(o.when || '')}</span></p><div class="in"><h1>${esc(o.title)}</h1><p class="lead">${esc(o.lead)}</p>${o.facts ? `<dl class="facts">${o.facts.map(([a, x]) => `<div><dt>${a}</dt><dd>${md(x)}</dd></div>`).join('')}</dl>` : ''}${o.acts ? `<div class="acts">${o.acts.map(([t, u, k]) => `<a class="btn ${k || ''}" href="${fix(u)}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`).join('')}</div>` : ''}</div></div>
<div class="wrap" style="--c:${o.c2 || o.c}"><nav class="toc fold" aria-label="On this page"><details><summary>On this page</summary>${toc()}</details></nav><nav class="toc side" aria-label="Chapters">${toc()}</nav><div class="body">${o.chapters.map((c) => `<section class="ch" id="${c.id}"><h2>${md(c.title)}</h2>${fix(c.html)}</section>`).join('\n')}</div></div></main>
<div class="end night"><h2>${o.nextT}</h2><ul class="next">${o.next.map(([t, x, u, l]) => `<li><a href="${fix(u)}">${l ? `<img src="${b}logos/${l}.webp" width="44" height="44" alt="" loading="lazy">` : ''}<span>${esc(t)}<small>${esc(x)}</small></span></a></li>`).join('')}</ul><footer><a href="mailto:${D.email}">${D.email}</a><a href="${D.linkedin}">LinkedIn</a><a href="${D.github}">GitHub</a><a href="${b}resume/">One-page résumé</a></footer></div></body></html>`;
    await mkdir(path, { recursive: true }); await writeFile(path + 'index.html', html); return html.length; };
  let bytes = 0; const more = [['The numbers', 'All 17, explained', '%B%numbers/'], ['How I work', 'Five stops, with examples', '%B%method/'], ['Skills', '40 skills and a 954-topic study map', '%B%skills/'], ['Projects', 'Things I\'ve built', '%B%projects/']];
  for (const r of D.roles) { const s = S[r.id], c = paint[r.id][0]; bytes += await write(`work/${r.id}/`, { ...s, name: r.company, title: s.title || r.claim.replace('Day {day}.', 'I\'ve just moved in.'), sign: r.company, when: r.when, logo: r.id, c, c2: r.id === 'bidgely' ? '#8a5f00' : c, on: paint[r.id][1], acts: [['Play it in the city', `%B%#${r.id}`, ''], [`Visit ${r.company}`, s.site, 'line']], nextT: 'The other buildings', next: [...D.roles.filter((x) => x.id !== r.id).map((x) => [x.company, x.dates, `%B%work/${x.id}/`, x.id])] }); }
  for (const [k, sky] of [['numbers', 'night'], ['method', 'dusk'], ['skills', 'day'], ['projects', 'dusk']]) { const s = M[k](D); bytes += await write(k + '/', { ...s, name: names[k + '/'], sky, nextT: 'Where to next', next: [...more.filter((m) => m[2] !== `%B%${k}/`), ['The city', 'Five jobs, five buildings', '%B%']] }); }
  return bytes;
}
