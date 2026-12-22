// Builds the whole site from content/resume.json. Run: npm run build
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { build, transform } from 'esbuild';

const D = JSON.parse(await readFile('content/resume.json', 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const role = (id) => D.roles.find((r) => r.id === id);
const proj = (id) => D.projects.find((p) => p.id === id);
const min = async (css) => (await transform(css, { loader: 'css', minify: true, target: ['safari16', 'chrome111', 'firefox115'] })).code.trim();

/* GitHub push times: refreshed here on every build, then again in the visitor's browser. */
let pushes = JSON.parse(await readFile('data/github.json', 'utf8'));
try {
  const r = await fetch(`https://api.github.com/users/${D.githubUser}/repos?sort=pushed&per_page=30`, { headers: process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}, signal: AbortSignal.timeout(8000) });
  if (r.ok) { pushes = (await r.json()).map(({ name, pushed_at }) => ({ name, pushed_at })); await writeFile('data/github.json', JSON.stringify(pushes, null, 1)); }
} catch { /* keep the last snapshot */ }
const known = new Set(D.projects.map((p) => p.repo).filter(Boolean));
pushes = pushes.filter((p) => known.has(p.name));

/* scripts: a small one that boots, and three that arrive when their section is close */
await rm('assets', { recursive: true, force: true });
const js = await build({ entryPoints: ['src/main.js'], bundle: true, splitting: true, minify: true, format: 'esm', target: ['safari16.4', 'chrome111', 'firefox115'], outdir: 'assets', entryNames: 'app.[hash]', chunkNames: '[name].[hash]', metafile: true,
  plugins: [{ name: 'glsl', setup(b) { b.onLoad({ filter: /track\.js$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/`#version 300 es[\s\S]*?`/g, (m) => { const l = m.replace(/\/\/.*$/gm, '').split('\n').map((x) => x.trim()).filter(Boolean); return l.map((x, i) => x + (/[;{},]$/.test(x) && x[0] !== '#' && l[i + 1]?.[0] !== '#' ? '' : '\n')).join(''); }), loader: 'js' })); } }] });
const entry = Object.entries(js.metafile.outputs).find(([, o]) => o.entryPoint)[0];
const shared = js.metafile.outputs[entry].imports.filter((i) => i.kind === 'import-statement').map((i) => i.path);
const size = Object.values(js.metafile.outputs).reduce((t, o) => t + o.bytes, 0);

const CIRCUIT = 'M5 33V7Q5 3 9 3Q13 3 13 7V13Q13 15.2 14.8 14.4Q16.8 13.5 19 13.5Q28 13.5 28 23V33Q28 37 24 37Q20 37 20 33V24Q20 20.5 16.6 20.5Q13 20.5 13 24.5V33Q13 37 9 37Q5 37 5 33Z';
const mark = (live) => `<svg viewBox="0 0 33 40" aria-hidden="true" fill="none"><path${live ? ' id="circuit"' : ''} d="${CIRCUIT}" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>${live ? '<circle id="you" cx="5" cy="33" r="4.4" fill="#ff3320"/>' : ''}</svg>`;

const chips = (list, on = 0, extra = () => '') => list.map((t, i) => `<button class="chip" type="button" aria-pressed="${i === on}"${extra(t, i)}>${t}</button>`).join('');

/* an open-wheel racing car from above, nose to the right, 100 long */
const CAR = (tyres = true) => `<path d="M40-19h8v38h-8z" fill="#1c4fc4"/><path d="M18-5 46-2.5v5L18 5z" fill="#1c4fc4"/><path d="M-34-6-18-13H4l16 8v10L4 13h-22l-16-7z" fill="#ad1238"/><path d="M-36-4.5h34l10 2.5v4L-2 4.5h-34z" fill="#1c4fc4"/><path d="M-6-5.5H7L12 0 7 5.5H-6z" fill="#12161c"/><circle r="3.6" cx="1" fill="#ffd21f"/><path d="M-3-5.2Q9-5.6 13 0 9 5.6-3 5.2" fill="none" stroke="#dbe2e8" stroke-width="1.5"/><path d="M-49-16h9v32h-9z" fill="#1c4fc4"/><path d="M-50-17.5H-39v3H-50zM-50 14.5H-39v3H-50z" fill="#ad1238"/><path d="M26-16 14-5M26 16 14 5M-28-16-20-7M-28 16-20 7" stroke="#8a94a0" stroke-width="1.4"/>${tyres ? [[26, -17, 14, 8], [26, 17, 14, 8], [-28, -16.5, 17, 10], [-28, 16.5, 17, 10]].map(([x, y, w, h]) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2.4" fill="#0d1014"/>`).join('') : ''}`;

const HOUSE = `<svg viewBox="0 0 400 232" aria-hidden="true"><defs><linearGradient id="hs" x2="0" y2="1"><stop id="hs-a" stop-color="#1b2338"/><stop id="hs-b" offset="1" stop-color="#36405f"/></linearGradient><clipPath id="hc"><rect width="400" height="232" rx="4"/></clipPath></defs><g clip-path="url(#hc)"><rect width="400" height="232" fill="url(#hs)"/>
<g class="moon"><circle r="10" fill="#e9eef5"/><circle r="8.5" cx="5" cy="-3" fill="#2a3450"/></g><g class="sun"><circle r="26" fill="#ffd98a" opacity=".25"/><circle r="13" fill="#ffe2a0"/></g>
<path d="M0 168q60-34 130-14t130-8 140 6v90H0z" fill="#2c4a3c"/><path d="M0 194h400v40H0z" fill="#22362e"/><path d="M262 200h138v34H250z" fill="#3a424d"/>
<path d="M92 104h158v96H92z" fill="#e6ddd0"/><path d="M78 108 171 48l93 60z" fill="#8c3b34"/><path d="M212 62h16v26l-16-10z" fill="#74302b"/><path d="M92 150h158v3H92z" fill="#cbbfae"/>
<g class="heater"><rect x="112" y="112" width="30" height="28" fill="#48566b"/><rect class="glow" x="112" y="112" width="30" height="28" fill="#ffc9b5"/><g class="steam" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M120 134q-4-5 0-9t0-9"/><path d="M127 136q-4-5 0-9t0-9"/><path d="M134 134q-4-5 0-9t0-9"/></g></g>
<g class="lights"><rect x="156" y="112" width="30" height="28" fill="#48566b"/><rect class="glow" x="156" y="112" width="30" height="28" fill="#ffd97a"/><rect x="200" y="162" width="34" height="38" fill="#5a4436"/><circle cx="228" cy="182" r="1.8" fill="#e6ddd0"/><rect class="glow" x="203" y="154.5" width="28" height="5" fill="#ffd97a"/></g>
<g class="fridge"><rect x="108" y="162" width="62" height="28" fill="#48566b"/><rect class="glow" x="108" y="162" width="62" height="28" fill="#dfe9f5" opacity=".55"/><rect x="146" y="165" width="15" height="25" rx="1.5" fill="#f4f7fa"/><path d="M146 174h15M149 168v3M149 177v5" stroke="#8a94a0" stroke-width="1.2"/><path d="M112 190v-8h26v8z" fill="#8c6a4e"/></g>
<g class="ac"><rect x="200" y="112" width="34" height="24" rx="2" fill="#f4f7fa"/><circle cx="212" cy="124" r="8.5" fill="#2a3240"/><g transform="translate(212 124)"><g class="fan"><path d="M0 0C-3-7 3-8 1.500-1zM0 0C7 1 6 6 1 1.500zM0 0C-4 6-8 3-1.500 0z" fill="#9ec3f2"/></g></g><path d="M224 118h7M224 122h7M224 126h7M224 130h7" stroke="#8a94a0" stroke-width="1.4"/><g class="wind" fill="none" stroke="#9ec3f2" stroke-width="2" stroke-linecap="round"><path d="M240 118q6-3 12 0t12 0"/><path d="M240 126q6-3 12 0t12 0"/></g></g>
<g transform="translate(258 164)"><rect width="13" height="24" rx="2" fill="#dbe2e8"/><circle cx="6.500" cy="8" r="4.600" fill="#fff" stroke="#465160"/><circle class="disc" cx="6.500" cy="8" r="2.600" fill="none" stroke="#ad1238" stroke-width="1.800" stroke-dasharray="4 12.300"/></g>
<g class="car"><path class="cable" d="M271 180q16 26 38 14" fill="none" stroke="#12161c" stroke-width="2.600"/><path class="juice" d="M271 180q16 26 38 14" fill="none" stroke="#ffd21f" stroke-width="2.600" stroke-dasharray="4 9"/><path d="M302 206q-2-14 14-16l12-12q4-4 12-4h18q8 0 13 6l9 11q12 2 12 15z" fill="#1c4fc4"/><path d="M332 189l8-9q2-2 6-2h4v11zM354 178h6q5 0 8 4l5 7h-19z" fill="#bcd3f5"/><circle cx="322" cy="207" r="8.500" fill="#12161c"/><circle cx="374" cy="207" r="8.500" fill="#12161c"/><circle cx="322" cy="207" r="3.500" fill="#8a94a0"/><circle cx="374" cy="207" r="3.500" fill="#8a94a0"/></g></g></svg>`;

const WH = [[49, -32, -1], [49, 32, 1], [-53, -31, -1], [-53, 31, 1]];
const crew = (() => { const out = [], on = ['qa', 'qa', 'qa', 'product'], off = ['backend', 'backend', 'backend', 'design'];
  WH.forEach(([x, y, s], i) => { out.push([x, y + s * 46, x, y + s * 19, i, 'gun', 'backend'], [x - 24, y + s * 50, x - 17, y + s * 17, i + 1, 'off', off[i]], [x + 24, y + s * 50, x + 17, y + s * 17, i + 2, 'on', on[i]]); });
  out.push([134, 62, 107, 0, 0, 'jack', 'product'], [-134, -62, -107, 0, 1, 'jack', 'product']); return out; })();
const PIT = `<svg viewBox="-176 -104 352 208" role="img" aria-label="A pit stop from above. Fourteen crew members change four tyres at once."><rect x="-176" y="-104" width="352" height="208" fill="#363c46"/><path d="M-176-94h352M-176 94h352" stroke="#f3f5f4" stroke-width="3"/><path d="M-112-46v-14h34M-112 46v14h34M112-46v-14H78M112 46v14H78" fill="none" stroke="#ffd21f" stroke-width="3"/>
<g class="pitcar"><g transform="scale(1.9)">${CAR(false)}</g></g>${WH.map(([x, y, s]) => ['worn', 'fresh'].map((c) => `<g class="${c}" data-s="${s}"><rect x="${x - 15}" y="${y - 9}" width="30" height="18" rx="4.500" fill="#0d1014"/><path d="M${x - 11} ${y - 5.500 * s}h22" stroke="${c === 'fresh' ? '#25cf74' : '#ffd21f'}" stroke-width="2.200"/></g>`).join('')).join('')}
${crew.map(([x, y, tx, ty, d, job, g]) => `<g class="crew ${g}" data-x="${x}" data-y="${y}" data-tx="${tx}" data-ty="${ty}" data-d="${d}" data-job="${job}" transform="translate(${x} ${y})"><ellipse rx="9.500" ry="6.500" fill="#12161c"/><circle r="5.800"/></g>`).join('')}</svg>`;

const SCENES = {
  bidgely: `<figure class="demo house" data-scene="jobs.house">${HOUSE}
    <div class="gauge"><p><b class="num" id="kw">1.0</b> kW at <span class="num" id="hm">07:00</span></p><p class="what" id="what"></p></div>
    <canvas role="img" aria-label="A day of electricity use in one home, as a single line or split into five appliances."></canvas>
    <input type="range" min="0" max="23.9" step="0.1" value="7" aria-label="Hour of the day">
    <div class="ctl" role="group" aria-label="View">${chips(['What the meter sees', 'What was running'])}</div>
    <figcaption>A made-up house with made-up data. Drag through the day, then split the line. The real thing is <a href="https://www.bidgely.com/disaggregation">explained on Bidgely's site</a>.</figcaption></figure>`,
  zintlr: `<figure class="demo" data-scene="jobs.waits"><div class="waits" role="img" aria-label="The word waiting, set twice. The second is 35 percent narrower."><div class="was">waiting</div><div class="now">waiting</div></div>
    <figcaption>A lead's wait before Bhoomi and after it, to scale. On this page, width is time.</figcaption></figure>
    <figure class="demo pit" data-scene="jobs.pit">${PIT}
    <div class="ctl"><div class="seg" role="group" aria-label="Pit stop speed"><button class="chip" type="button" aria-pressed="false" data-stop="3">Before</button><button class="chip" type="button" aria-pressed="false" data-stop="2">With Claude Code</button></div></div><p class="big"><span class="num" id="pit-t">0.0</span> s</p>
    <div class="ctl" role="group" aria-label="Highlight part of the crew">${[['product', '3 product'], ['backend', '7 backend'], ['design', '1 design'], ['qa', '3 QA']].map(([g, t]) => `<button class="chip dotted ${g}" type="button" aria-pressed="false" data-g="${g}">${t}</button>`).join('')}</div>
    <figcaption>Same 14 people, same four tyres, two-thirds of the time. That's what a 50% faster release pace means.</figcaption></figure>`,
  zigram: `<figure class="demo stream" data-scene="jobs.stream"><canvas role="img" aria-label="Each square is one transaction. It turns yellow when it arrives and green 80 milliseconds later, once it has been checked."></canvas>
    <div class="under"><p class="tally"><b class="num" id="count">0</b>transactions, at Fraud Fighter's average rate, since you opened this page</p>
    <div><div class="ctl"><label for="slow">Slow time down</label><output id="speed" for="slow">Real speed</output></div><input type="range" id="slow" min="0" max="100" value="0" aria-valuetext="Real speed">
    <figcaption>Yellow has just arrived. Green has been checked. At real speed the 80 milliseconds between them are gone before you see them, so slow it down.</figcaption></div></div></figure>
    <figure class="demo review" data-scene="jobs.review"><div class="intro"><h4>Now you be the person in the loop</h4><p>Six made-up alerts. Stop the ones that look wrong.</p></div>
    <div class="deck"><div class="alert end"><p class="risk">Swipe, or use the buttons</p><p class="what" aria-live="polite">Ready when you are.</p><div class="meterbar"><i></i></div></div>
    <div class="pips" aria-hidden="true">${'<i></i>'.repeat(6)}</div><button class="btn start" type="button">Start reviewing</button><div class="acts" hidden><button class="btn stopit" type="button">Stop it</button><button class="btn line letit" type="button">Let it through</button></div></div></figure>`,
  datahash: `<figure class="demo tickets" data-scene="jobs.tickets"><canvas role="img" aria-label="One hundred support tickets. With five onboarding paths, 80 of them drain away and 20 are left."></canvas>
    <div class="ctl"><div class="seg" role="group" aria-label="Onboarding">${chips(['One guide', 'Five paths'])}</div><p><b class="num" id="left">100</b> tickets waiting</p></div><figcaption>For every 100 tickets that used to reach support.</figcaption></figure>
    <figure class="demo flows" data-scene="jobs.flows"><canvas role="img" aria-label="150 connectors sending events along curved lines to Meta, Snap and Google."></canvas><div class="ctl" role="group" aria-label="Follow events to">${chips(['Meta', 'Snap', 'Google'], -1)}</div><figcaption>150 connectors, each sending events as they happen. How they're wired here is made up.</figcaption></figure>`,
  medianet: `<figure class="demo" data-scene="jobs.ads"><div class="pages" aria-hidden="true">${[['was', 'Before', 'Your ad, eventually'], ['now', 'After', 'Your ad, already']].map(([c, t, ad]) => `<div class="page ${c}"><b>${t}</b><i></i><i></i><i></i><div class="slot"><div class="bids">${'<u></u>'.repeat(5)}</div><span>${ad}</span></div><i></i><i></i></div>`).join('')}</div>
    <div class="ctl"><button class="btn" type="button">Race them</button></div><figcaption>While a page loads, bidders fight for the empty space and the highest bid wins it. Slowed down so you can see it. The 25% gap is to scale.</figcaption></figure>`,
};
const claim = (r) => esc(r.claim).replace('{day}', '<span id="day">1</span>');
const drive = (layer, hour, bend = 0, extra = '') => `<div class="drive" data-drive data-layer="${layer}" data-hour="${hour}" data-bend="${bend}"${extra} aria-hidden="true"></div>`;
const roles = D.roles.map((r, i) => `${drive(i + 1, r.hour, r.bend)}
<section class="sec solid" data-bar><article class="role${r.id === 'zigram' ? ' bleed' : ''}" id="${r.id}"><h3 class="squeeze">${claim(r)}</h3>
  <div class="txt"><p class="meta"><b>${esc(r.company)}</b><br>${esc(r.title)}<br>${esc(r.dates)}, ${esc(r.place)}</p><div class="say">${r.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>
  <div class="demos">${SCENES[r.id]}</div></article></section>`).join('\n');
const company = Object.fromEntries(D.roles.map((r) => [r.id, r.company]));
const board = `<div class="board" data-scene="more.board"><div class="ctl" role="group" aria-label="Show">${[['all', 'Everything'], ['time', 'Time taken out'], ['growth', 'Pace gained'], ['scale', 'Scale']].map(([f, t], i) => `<button class="chip" type="button" aria-pressed="${!i}" data-f="${f}">${t}</button>`).join('')}</div>
  <ul class="rows">${D.board.map(([v, t, id, f]) => `<li data-f="${f}"><a href="#${id}"><span class="v num" data-v="${v.replace('-', '−')}">${v.replace('-', '−')}</span><span class="w">${esc(t)}</span><span class="c">${company[id]}</span></a></li>`).join('')}</ul></div>`;
const lap = `<section class="lap" id="method" data-bar data-scene="more.lap" aria-labelledby="lap-h"><div class="stick"><h2 id="lap-h">How I take time out</h2>
  <svg viewBox="-3 -2 39 44" aria-hidden="true"><path class="edge" d="${CIRCUIT}"/><path class="road" d="${CIRCUIT}"/><path class="rubber" d="${CIRCUIT}"/><path class="line" d="M3.200 33h3.600"/>${D.method.map((_, i) => `<g class="corner"><circle r="1.500"/><text y=".62">${i + 1}</text></g>`).join('')}<g class="lapcar">${CAR()}</g></svg>
  <ol>${D.method.map((m, i) => `<li class="step${i ? '' : ' on'}"><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><p class="proof">${esc(m.proof)}</p></li>`).join('')}</ol></div></section>`;
const COL = ['#ffd21f', '#5f8ff0', '#25cf74', '#f3f5f4', '#ff6a5c'], WB = [[150, 104], [138, 170], [490, 104], [502, 170], [168, 232]];
const WHEEL = (id) => `<svg viewBox="0 0 640 400" aria-hidden="true"><defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#20252d" d="M0 0h8v8H0z"/><path fill="#2a313b" d="M0 0h4v4H0zM4 4h4v4H4z"/></pattern></defs>
  ${[1, -1].map((k) => `<g transform="${k < 0 ? 'translate(640 0) scale(-1 1)' : ''}"><path d="M108 58Q44 66 32 150l-8 98q-2 78 46 92 48 10 58-36l2-44q-30-30-24-86l12-62z" fill="#0f1318"/><path d="M98 74q-42 14-50 82l-8 90q0 58 32 72" fill="none" stroke="#2f3742" stroke-width="5" stroke-linecap="round"/><path d="M20 118q-14 8-14 52v40q0 16 14 14z" fill="#8a94a0"/></g>`).join('')}
  <path d="M168 40h304q52 0 70 36l14 40v138q0 48-52 60l-66 16q-46 12-118 12t-118-12l-66-16q-52-12-52-60V116l14-40q18-36 70-36z" fill="url(#${id})" stroke="#0f1318" stroke-width="4"/><rect x="198" y="84" width="244" height="128" rx="9" fill="#0b0e12" stroke="#465160" stroke-width="3"/>
  ${[[246, 276], [394, 276]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#11151a" stroke="#465160" stroke-width="2.500"/>${Array.from({ length: 9 }, (_, i) => { const a = (-210 + i * 30) * Math.PI / 180; return `<path d="M${(x + Math.cos(a) * 25).toFixed(1)} ${(y + Math.sin(a) * 25).toFixed(1)}l${(Math.cos(a) * 5).toFixed(1)} ${(Math.sin(a) * 5).toFixed(1)}" stroke="#b6bec8" stroke-width="2"/>`; }).join('')}<path d="M${x} ${y}V${y - 15}" stroke="#ffd21f" stroke-width="4" stroke-linecap="round"/>`).join('')}
  ${Array.from({ length: 5 }, (_, i) => { const a = (-150 + i * 30) * Math.PI / 180; return `<circle cx="${(320 + Math.cos(a) * 55).toFixed(1)}" cy="${(280 + Math.sin(a) * 55).toFixed(1)}" r="4.500" fill="${COL[i]}"/>`; }).join('')}<path d="M196 356h248" stroke="#11151a" stroke-width="0"/></svg>`;
const count = D.skills.reduce((n, s) => n + s.items.length, 0);
const wheel = `<section class="sec wheelsec" id="skills" data-bar data-scene="more.wheel" aria-labelledby="skills-h"><div class="opener"><h2 class="squeeze" id="skills-h">${count} skills, one wheel</h2><p>Turn the dial. Every skill says where I used it.</p></div>
 <div class="cockpit"><div class="wheel"><div class="rot">${WHEEL('cf')}
  <div class="leds" aria-hidden="true">${'<i></i>'.repeat(15)}</div><div class="scr" aria-hidden="true"><b></b><span></span></div>${WB.map(([x, y], i) => `<button class="wb" type="button" tabindex="-1" aria-hidden="true" style="left:${x / 6.4}%;top:${y / 4}%;--c:${COL[i]}"></button>`).join('')}<button class="dial" type="button" aria-label="Turn the dial to the next group"><span class="knob"></span></button></div></div>
 <div class="sheet"><div class="tabs" role="tablist" aria-label="Skill groups">${D.skills.map((s, i) => `<button class="tab" type="button" role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${!i}" style="--c:${COL[i]}">${s.name}</button>`).join('')}</div>${D.skills.map((s, i) => `<div class="pane" role="tabpanel" id="p${i}" aria-labelledby="t${i}"${i ? ' hidden' : ''}><ul>${s.items.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ul></div>`).join('')}</div></div></section>`;

const upd = (p) => (p.private ? '<p class="stat">Private, needs a sign-in</p>' : p.repo ? `<p class="stat" data-repo="${p.repo}" data-name="${esc(p.name)}">On GitHub</p>` : '');
const item = (id, scene, inner, more = '') => { const p = proj(id); return `<li class="proj ${id}" data-scene="built.${scene}"><div class="info"><h3>${p.url ? `<a href="${p.url}">${esc(p.name)}</a>` : esc(p.name)}</h3><p>${esc(p.text)}</p>${upd(p)}${more}${p.url ? `<a class="btn" href="${p.url}">Open ${esc(p.name)}</a>` : ''}</div><div class="view">${inner}</div></li>`; };
const rest = [
  item('radius', 'radar', `<canvas role="img" aria-label="A radar centred on a city, with every place within reach"></canvas><input type="range" min="10" max="300" step="5" value="150" aria-label="Distance in kilometres"><div class="ctl" role="group" aria-label="Centre on">${chips(['Bengaluru', 'Pune', 'Delhi', 'Kolkata'])}</div><p class="within" id="within"></p><div class="read">Touch a dot<small>to see what's there</small></div>`),
  item('great-atlas', 'globe', '<canvas role="img" aria-label="A globe of dots. Drag to spin it."></canvas><p class="hint">Drag it. The red dots are the 1,451 summits.</p>'),
  item('cinematheque', 'films', '<canvas role="img" aria-label="2,500 film frames lit by a moving projector beam"></canvas><p class="hint">One frame for each film. You hold the projector.</p>'),
  item('csr', 'check', `<div class="paper"><p class="draft" aria-hidden="true"></p><table class="src"><tbody><tr><td>Patients randomised</td><td class="num">600</td></tr><tr><td>Received a dose</td><td class="num">597</td></tr></tbody></table><p class="verdict" aria-live="off">Drafting</p></div><div class="ctl"><button class="chip" type="button">Write it again</button></div>`),
  item('canopy', 'canopy', '<canvas role="img" aria-label="64 treetops seen from above, one for each kind of experience"></canvas><p class="hint">One tree for each kind. Brush through them.</p>'),
].join('');
const THINGS = [['Tested your reactions', '#top', 'the start lights'], ['Played a day in Bengaluru', '#top', 'the clock at the top'], ['Sorted the numbers', '#numbers', 'sorting the numbers'], ['Ran a day in the house', '#bidgely', 'a day in the house'], ['Split a meter reading', '#bidgely', 'splitting the meter'], ['Ran a pit stop', '#zintlr', 'the pit stop'], ['Slowed time to watch fraud checks', '#zigram', 'slowing time down'], ['Reviewed six fraud alerts', '#zigram', 'the fraud alerts'], ['Cleared 80 support tickets', '#datahash', 'clearing the tickets'], ['Followed events to an ad platform', '#datahash', 'following the events'], ['Raced two ad auctions', '#medianet', 'the ad auction'], ['Turned the skills dial', '#skills', 'the skills dial'], ['Explored the map of India', '#built', 'the map of India'], ['Walked the skyline', '#built', 'the skyline'], ['Swept the radar', '#built', 'the radar'], ['Spun the globe', '#built', 'the globe'], ['Aimed the projector', '#built', 'the projector'], ['Fact-checked a draft', '#built', 'the fact checker'], ['Shook the canopy', '#built', 'the treetops'], ['Kept the ball up', '#off', 'keeping the ball up'], ['Waved the flag', '#contact', 'waving the flag']];
/* what the driver sees: front tyres, nose, and the wheel with its screen */
const tyre = (x, k) => `<g class="ft" transform="translate(${x} 0)${k < 0 ? ' scale(-1 1)' : ''}"><path d="M-74 118q2-62 26-66h66q26 4 30 62l12 420h-146z" fill="#0b0d11"/><path d="M-50 58h62q18 6 22 56l12 420h-116l8-420q2-46 12-56z" fill="#1a1e25"/><g class="tread" stroke="#0f1217" stroke-width="7" fill="none"><path d="M-58 96h94M-60 128h98M-62 160h102M-64 192h106M-66 224h110M-68 256h114M-70 288h118M-72 320h122M-72 352h124"/></g><path d="M40 70q8 40 10 90l4 144" stroke="#d9a400" stroke-width="5" fill="none" opacity=".85"/><path d="M-72 118q4-58 24-64" stroke="#39414c" stroke-width="3" fill="none"/></g>`;
const cockpit = `<div class="cockpit-on" aria-hidden="true"><svg class="nose" viewBox="0 0 900 300" preserveAspectRatio="xMidYMin meet"><g stroke="#10141a" stroke-width="9" fill="none"><path d="M196 178 392 128M204 214 396 150M704 178 508 128M696 214 504 150"/></g>${tyre(128, 1)}${tyre(772, -1)}
  <path d="M418 34q32-20 64 0l80 470H338z" fill="#ad1238"/><path d="M436 30q14-8 28 0l30 474h-88z" fill="#1c4fc4"/><path d="M418 34q32-20 64 0l4 22q-36-20-72 0z" fill="#7d0c28"/><path d="M448 6h4v30h-4z" fill="#ffd21f"/><circle cx="450" cy="6" r="4" fill="#ffd21f"/></svg>
  <div class="helm"><div class="rot">${WHEEL('cf2')}<div class="leds">${'<i></i>'.repeat(15)}</div></div></div></div>`;
const names = [['HRISHIKESH', 'SARODE'], ...D.roles.map((r) => r.paint), ['THE', 'FINISH']];

const ld = { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: D.name, jobTitle: D.title, url: D.url, email: `mailto:${D.email}`, sameAs: [D.linkedin, D.github], address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' }, worksFor: { '@type': 'Organization', name: 'Bidgely' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Mumbai University' }, knowsAbout: ['AI product management', 'fraud detection', 'RAG', 'LLM evals', 'B2B SaaS'] } };
const head = (base, title, desc, path, css) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${D.url}${path}"><meta name="theme-color" content="#2b3038"><meta name="color-scheme" content="dark light">
<meta property="og:type" content="profile"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${D.url}${path}"><meta property="og:image" content="${D.url}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="The name Hrishikesh Sarode painted on a wet race track under five red start lights"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preload" href="${base}fonts/anybody.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}fonts/schibsted.woff2" as="font" type="font/woff2" crossorigin>
<style>${css.replaceAll('%BASE%', base)}</style>`;

const css = await min(await readFile('src/style.css', 'utf8'));
const desc = 'Senior product manager in Bengaluru. Six years of finding the slow part and removing it, with demos you can run.';
const html = `${head('./', 'Hrishikesh Sarode, product manager', desc, '', css)}
<script>{const h=(Date.now()/36e5+5.5)%24;document.documentElement.className=h<5.2||h>19.2?'night':h>7.5&&h<16?'day':''}</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${shared.map((f) => `<link rel="modulepreload" href="./${f}">`).join('')}<script type="module" src="./${entry}"></script></head>
<body data-base="./" data-gh="${D.githubUser}">
<a class="skip" href="#work">Skip to work</a>
<div class="sky" aria-hidden="true"></div><canvas id="track" aria-hidden="true"></canvas>
<header class="bar"><a class="mark" href="#top" aria-label="Hrishikesh Sarode, back to top">${mark(true)}<span>Hrishikesh Sarode</span></a>
<button id="clock" type="button"><span class="num" id="now">00:00</span> Bengaluru</button>
<nav aria-label="Main"><a class="nav wide" href="#work">Work</a><a class="nav wide" href="#skills">Skills</a><a class="nav wide" href="#built">Built</a><a class="nav wide" href="#contact">Contact</a><a class="nav" href="./resume/">Résumé</a></nav>
<button id="sound" type="button" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path class="wv" d="M15 9q2 3 0 6M17.500 6.500q4 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="mu" d="M15.500 9.500l5 5M20.500 9.500l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
<nav class="codes" aria-label="Jobs">${D.roles.map((r) => `<a href="#${r.id}" aria-label="${esc(r.company)}">${r.code}</a>`).join('')}</nav>
<main id="top">
<section class="hero" aria-label="Introduction">
  <div class="stage">
    <div id="v-idle"><h1><span>I take time</span> <span>out of things.</span></h1>
      <div class="col"><p class="lead">${esc(D.intro)}</p>
      <div class="acts"><button class="btn" id="start" type="button">Test your reactions</button><a class="btn line" id="see" href="#work">See the work</a></div></div></div>
    <div id="v-wait" class="wait" aria-hidden="true" inert tabindex="-1"></div>
    <div id="v-result" aria-hidden="true" inert><div class="col1"><p class="readout num" id="readout"></p>
      <div class="gap" id="gap" aria-hidden="true"><div class="ff"><svg viewBox="-52 -20 104 40">${CAR().replaceAll('#ad1238', '#1c4fc4')}</svg></div><div class="me"><svg viewBox="-52 -20 104 40">${CAR()}</svg></div></div></div>
      <div class="col"><p class="lead" id="say" role="status"></p>
      <div class="acts"><button class="btn" id="again" type="button">Go again</button><a class="btn line" id="go" href="#work">Drive to the work</a></div>
      <p class="more"><button type="button" id="dare">Challenge a friend</button><button type="button" id="loud">Turn the sound on</button></p></div></div>
  </div><div id="dots" hidden><i></i><i></i><i></i><i></i><i></i></div>
  ${cockpit}
  <div class="dash" id="dash"><h2 id="wait-title" aria-live="assertive">Wait</h2><p id="speed-o" aria-hidden="true"><span class="num">0</span> km/h</p><b id="gear" aria-hidden="true">N</b></div><p class="tap" id="tap">Tap<i>, or press space,</i> the moment all five go out</p><p class="tag" id="tag" aria-hidden="true">Fraud Fighter<br><span class="num">0.080 s</span></p><div class="blink"></div>
</section>
<div class="drive first" data-drive data-layer="0" data-hour="18" aria-hidden="true"></div>
<section class="sec solid" id="work" data-bar aria-labelledby="work-h"><div class="opener"><h2 class="squeeze" id="work-h">Five teams, one habit</h2><p>Here is every number on my résumé. They're easy to type and hard to feel, so further down each one becomes something you can run.</p></div><div id="numbers">${board}</div></section>
<div id="work-zone">${roles}</div>
<div class="kerb" aria-hidden="true"></div>
${lap}
${wheel}
<div class="kerb" aria-hidden="true"></div>
<section class="sec light" id="built" data-bar aria-labelledby="built-h">
  <h2 class="squeeze" id="built-h">Things I've built</h2>
  <p class="sub">In my own time, with Claude Code, mostly because I love maps and lists. <span id="last-push"></span></p>
  <div class="india proj" data-scene="built.india"><div class="info"><h3>${proj('india').name}</h3><p>${esc(proj('india').text)} This map has no borders and no outline: every dot is a place I've listed.</p>${upd(proj('india'))}<a class="btn" href="${proj('india').url}">Open the atlas</a></div>
  <div class="map"><canvas role="img" aria-label="The shape of India, drawn only with 5,383 dots, one for each place in the atlas"></canvas><div class="read">Touch a dot<small>to see what's there</small></div></div></div>
  <div class="peaks proj" data-scene="built.peaks"><div class="info"><h3>${proj('summits').name}</h3><p>${esc(proj('summits').text)} Here is every peak, from west to east, at its true height.</p>${upd(proj('summits'))}<a class="btn" href="${proj('summits').url}">Open Summits</a></div>
  <canvas role="img" aria-label="A skyline of 1,451 mountain peaks in order of longitude. Mount Everest is highlighted."></canvas><div class="read"></div></div>
  <ul class="rest">${rest}</ul>
  <div class="off" id="off" data-scene="more.ball"><div class="info"><h2 class="squeeze">Off the clock</h2><p>${esc(D.interests)} Before all this, a ${esc(D.education[0].degree)} from ${esc(D.education[0].school)}, ${esc(D.education[0].dates)}.</p><p class="tapit">Tap the ball. Don't let it land.</p><p id="keeps"></p></div><canvas role="img" aria-label="A football in blue and garnet stripes. Tap it to keep it in the air."></canvas></div>
</section>
${drive(names.length - 1, 17.7, 0, ' data-finish')}
<section class="finish" id="contact" data-bar aria-labelledby="lap-line" data-scene="more.flag">
  <div class="fl"><h2 id="lap-line">Your lap: <span class="num" id="lap">0:00.0</span></h2><canvas role="img" aria-label="A chequered flag in the wind"></canvas></div>
  <dl class="report"><div><dt>Best reaction</dt><dd class="num" id="r-react"></dd></div><div><dt>Things you tried</dt><dd class="num" id="r-ran"></dd></div><div><dt>Distance scrolled</dt><dd class="num" id="r-dist"></dd></div><div><dt>Fraud checks meanwhile</dt><dd class="num" id="r-tx"></dd></div></dl>
  <p id="r-next"></p>
  <p>Thank you for driving. If something you work on is slower than it should be, I'd like to hear about it: <a class="addr" href="mailto:${D.email}">${D.email}</a></p>
  <div class="acts"><a class="btn" href="mailto:${D.email}">Email me</a><a class="btn line" href="${D.linkedin}">LinkedIn</a><a class="btn line" href="${D.github}">GitHub</a><a class="btn line" href="./resume/">One-page résumé</a></div>
  <footer><p>${esc(D.name)}, ${esc(D.location)}</p><p>Built with Claude Code from one data file. No trackers, no cookies.</p></footer>
</section>
</main>
<script type="application/json" id="pushes">${JSON.stringify(pushes)}</script><script type="application/json" id="names">${JSON.stringify(names)}</script><script type="application/json" id="things">${JSON.stringify(THINGS)}</script>
</body></html>`;
await writeFile('index.html', html);

/* one-page résumé */
const rcss = await min(await readFile('src/resume.css', 'utf8'));
const linkText = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const live = D.projects.filter((p) => p.url);
const r1 = `${head('../', 'Hrishikesh Sarode, one-page résumé', D.summary, 'resume/', rcss)}</head>
<body><nav class="tools"><a href="../">Back to the site</a><span></span><a class="get" href="./Hrishikesh_Sarode_Resume.pdf" download>Download PDF</a></nav>
<main class="sheet"><header><h1>${esc(D.name)}</h1><p class="t">${esc(D.title)}, ${esc(D.location)}</p>
<p class="c"><a href="mailto:${D.email}">${D.email}</a><a href="${D.linkedin}">${linkText(D.linkedin)}</a><a href="${D.github}">${linkText(D.github)}</a><a href="${D.url}">${linkText(D.url)}</a></p></header>
<p class="sum">${esc(D.summary)}</p>
<h2>Experience</h2>
${D.roles.map((r) => `<section class="job"><div class="h"><h3>${esc(r.company)}</h3><p>${esc(r.title)}</p><p class="d">${esc(r.dates)}, ${esc(r.place)}</p></div><ul>${r.resume.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>`).join('')}
<h2>Built with Claude Code</h2>
<ul class="p">${live.map((p) => `<li><a href="${p.url}">${esc(p.name)}</a>. ${esc(p.short || p.text)}</li>`).join('')}</ul>
<div class="two"><section><h2>Skills</h2><dl>${D.skills.map((s) => `<dt>${s.name}</dt><dd>${esc(s.items.slice(0, 5).map((i) => i[0]).join(', '))}</dd>`).join('')}</dl></section>
<section class="ed"><h2>Education</h2>${D.education.map((e) => `<p><b>${esc(e.degree)}</b><br>${esc(e.school)}, ${esc(e.dates)}</p>`).join('')}</section></div>
</main></body></html>`;
await mkdir('resume', { recursive: true });
await writeFile('resume/index.html', r1);

/* 404 */
await writeFile('404.html', `${head('/', 'Off track', 'That page does not exist.', '404.html', css)}<meta name="robots" content="noindex"></head><body><main class="finish" style="min-height:100svh;align-content:center"><h2>Off track</h2><p>There's no page here. It may have moved, or the link may have a typo.</p><div class="acts"><a class="btn" href="/">Back to the start</a></div></main></body></html>`);

/* for machines */
await writeFile('icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#2b3038"/><g transform="translate(7.5 4)" fill="none"><path d="${CIRCUIT}" stroke="#f3f5f4" stroke-width="3.6" stroke-linejoin="round"/><circle cx="24" cy="37" r="4.6" fill="#ff3320"/></g></svg>`);
await writeFile('llms.txt', `# ${D.name}\n\n> ${D.title}, ${D.location}. ${D.summary}\n\n- [Website](${D.url})\n- [One-page résumé](${D.url}resume/)\n- [LinkedIn](${D.linkedin})\n- [GitHub](${D.github})\n- [Email](mailto:${D.email})\n\n## Experience\n\n${D.roles.map((r) => `### ${r.company}, ${r.title} (${r.dates})\n${r.resume.map((b) => `- ${b}`).join('\n')}`).join('\n\n')}\n\n## Projects\n\n${D.projects.map((p) => `- ${p.url ? `[${p.name}](${p.url})` : `${p.name} (private)`}: ${p.text}`).join('\n')}\n\n## Education\n\n${D.education.map((e) => `- ${e.degree}, ${e.school}, ${e.dates}`).join('\n')}\n`);
await writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${D.url}sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${D.url}</loc><lastmod>${today}</lastmod></url><url><loc>${D.url}resume/</loc><lastmod>${today}</lastmod></url></urlset>`);
await writeFile('.nojekyll', '');
console.log(`index.html ${(html.length / 1024).toFixed(1)} KB, script ${(size / 1024).toFixed(1)} KB in ${Object.keys(js.metafile.outputs).length} files, résumé ${(r1.length / 1024).toFixed(1)} KB`);
