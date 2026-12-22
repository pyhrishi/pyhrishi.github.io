// Builds the whole site from content/resume.json. Run: npm run build
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { build, transform } from 'esbuild';
import { skyAt } from './src/city/draw.js';
import { SIGNALS } from './src/city/payments.js';
import { PLACES } from './src/city/signals.js';
import { STEPS, SLOW } from './src/city/auction.js';
import { createHash } from 'node:crypto';
import { buildPages, PAGES } from './pages.mjs';
import { slug } from './content/kit.mjs';
import { ANCHOR } from './content/pages/more.mjs';
// a made-up shopper, and the real SHA-256 of their details
const HASH = Object.fromEntries([['email', 'asha@example.com'], ['phone', '910000000000']].map(([k, v]) => [k, [k === 'phone' ? '+91 00000 00000' : v, createHash('sha256').update(v).digest('hex').slice(0, 18) + '…']]));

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

/* scripts: a small one that boots, then the city, then each section when it is close */
await rm('assets', { recursive: true, force: true });
const js = await build({ entryPoints: { app: 'src/main.js', pages: 'src/pages.js' }, bundle: true, splitting: true, minify: true, format: 'esm', target: ['safari16.4', 'chrome111', 'firefox115'], outdir: 'assets', entryNames: '[name].[hash]', chunkNames: '[name].[hash]', metafile: true,
  plugins: [{ name: 'glsl', setup(b) { b.onLoad({ filter: /city\/draw\.js$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/`#version 300 es[\s\S]*?`/g, (m) => { const l = m.replace(/\/\/.*$/gm, '').split('\n').map((x) => x.trim()).filter(Boolean); return l.map((x, i) => x + (/[;{},]$/.test(x) && x[0] !== '#' && l[i + 1]?.[0] !== '#' ? '' : '\n')).join(''); }), loader: 'js' })); } }] });
const out = (f) => Object.entries(js.metafile.outputs).find(([, o]) => o.entryPoint === f)[0], entry = out('src/main.js');
const shared = js.metafile.outputs[entry].imports.filter((i) => i.kind === 'import-statement').map((i) => i.path);
const size = Object.values(js.metafile.outputs).reduce((t, o) => t + o.bytes, 0);

/* the logo: an h made of two buildings, one of them with a light on */
const mark = `<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M2 2h9v10h11q6 0 6 6v14h-9V21h-8v11H2z" fill="currentColor"/><path d="M5 6h3v4H5zM22 17h3v4h-3z" fill="#ffd15c"/><path d="M5 14h3v4H5z" fill="#7fa3ab"/></svg>`;
const chips = (list, on = 0, attr = () => '') => list.map((t, i) => `<button class="chip" type="button" aria-pressed="${i === on}"${attr(t, i)}>${t}</button>`).join('');

/* each job: a control that changes the city behind it */
const ACTS = {
  bidgely: `<div class="act" hidden><p class="reads"><button class="play" type="button" aria-pressed="true" aria-label="Pause the day"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path class="pa" d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z"/><path class="pl" d="M7 3.500 20 12 7 20.500z"/></svg></button><span class="when num">6:00 am</span><b class="kw num">0.2 kW</b></p>
    <div class="scrub"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="23.99" step="0.05" value="6" aria-label="Time of day in the house"></div>
    <div class="day"><p class="legend" aria-label="What each colour is" hidden></p><p class="tell"></p><p class="score" hidden>You got <b>4 of 4</b> from one line. Bidgely's models do it for <a href="https://www.bidgely.com/disaggregation">12 kinds of appliance</a>, in homes they've never been inside.</p><div class="ctl"><button class="chip split" type="button" aria-pressed="false">Colour in the line</button><button class="chip hot begin" type="button">Roof on, let me guess</button></div></div>
    <div class="quiz" hidden><p class="q" role="status"></p><div class="opts" role="group" aria-label="Your guess"><button class="chip" type="button"></button><button class="chip" type="button"></button><button class="chip" type="button"></button></div><button class="btn next wait" type="button">Next</button></div>
    <p class="fine">A made-up house with made-up numbers. The four boxes by the door came from the buildings you'll see next.</p></div>`,
  zintlr: `<div class="act" hidden><p class="ask">Forward deployed, in job-title terms. Pick a stop and ride along.</p><div class="where" role="group" aria-label="Where to">${[['fund', 'Asset manager'], ['site', 'Property developer'], ['bank', 'Bank'], ['hq', 'Head office']].map(([k, t]) => `<button class="chip" type="button" data-to="${k}" aria-pressed="${k === 'hq'}">${t}</button>`).join('')}</div>
    <p class="road-note" role="status" hidden>On the way, over the traffic.</p>
    <div class="leg" data-leg="fund" hidden><h4>My customer had customers</h4><p>That's B2B2B. Their records came with a few fields each, and the portal I owned filled in up to 400, on their own servers. Every window is one.</p><p class="tally"><b class="num en">8</b> of 400 dimensions known</p><button class="btn line enrich" type="button">Enrich another record</button><p class="pair"><b>−85%</b> time to get a client onboarded</p></div>
    <div class="leg" data-leg="site" hidden><h4>Bhoomi, a CRM for property sales</h4><p>Built from first sketch to market. It takes in a lead, fills the gaps, scores it and sends it to the right person.</p><div class="seg" role="group" aria-label="How leads are answered">${chips(['Before Bhoomi', 'With Bhoomi'], 1)}</div><div class="wait" role="img" aria-label="Time to answer a lead. With Bhoomi it is 35 percent shorter."><div class="dim">Before<i></i></div><div>With<i></i></div></div><p class="pair"><b>−35%</b> wait for a reply. The yellow bars are people waiting.</p></div>
    <div class="leg" data-leg="bank" hidden><h4>Who should I call today?</h4><p>I led product for an AI layer that gives a bank's relationship managers each client's context, risks and next best step. Every block is an account.</p><button class="btn line rescore" type="button">Score all 500 again</button><p class="pair"><b>500+</b> corporate accounts, and a catalogue of 40+ use cases. Gold is worth a call, red is at risk.</p></div>
    <div class="leg" data-leg="hq"><h4>Back at base</h4><p>I led the product division: 3 in product, 7 engineers, 1 designer and 3 in QA. For the sales dashboard we launched AI calling and an AI coach.</p><button class="btn line team" type="button">Wave to the team of 14</button><p class="pair"><b>+50%</b> release pace, with Claude Code workflows</p></div></div>`,
  zigram: `<div class="act" hidden><div class="seg modes" role="group" aria-label="Look at">${[['speed', 'The speed'], ['rules', 'The rules'], ['judge', 'The judge']].map(([k, t], i) => `<button class="chip" type="button" data-m="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <div class="leg" data-leg="speed"><button class="btn slow" type="button">Slow the city down</button><div><input type="range" id="slow" min="0" max="100" value="0" aria-label="Slow time down" aria-valuetext="Real speed"><output for="slow">Real speed</output></div>
    <p>Each coin is a payment. It turns green 80 milliseconds after the gate, too fast to see until you slow everything, rain included.</p><p class="tally"><b class="num w" id="count">0</b> checked since you got here, at Fraud Fighter's average rate</p></div>
    <div class="leg" data-leg="rules" hidden><p class="verdict-r" role="status"></p><div class="ctl signals" role="group" aria-label="Stop a payment if it is">${SIGNALS.map(([t, c]) => `<button class="chip dot" type="button" aria-pressed="false" style="--c:${c}">${t}</button>`).join('')}</div>
    <div class="scale"><div><span>Fraud caught</span><b class="num">0 of 20</b><u><i></i></u></div><div class="hurt"><span>Wrongly stopped</span><b class="num">0 of 180</b><u><i></i></u></div></div><button class="btn model" type="button" aria-pressed="false">Let a model weigh them</button><p class="fine">200 made-up payments, 20 of them fraud.</p></div>
    <div class="leg" data-leg="judge" hidden><p class="log"></p><p class="case" role="status"></p><p class="ai"></p><div class="swap"><div class="seg rule-on"><button class="btn halt" type="button">Stop it</button><button class="btn pass" type="button">Let it through</button></div><button class="btn next-case gone" type="button">Next alert</button></div><p class="fine">Made-up alerts. In real life, letting AI sort them first cut our clients' review work by 30%, and a person still made the call.</p></div></div>`,
  datahash: `<div class="act" hidden><div class="seg modes" role="group" aria-label="Look at">${[['build', 'The builder'], ['signals', 'The signals'], ['doors', 'The doors']].map(([k, t], i) => `<button class="chip" type="button" data-m="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <div class="leg" data-leg="build"><p class="mad">Take sales from <button type="button">tap to choose</button> and send them to <button type="button">tap to choose</button> with <button type="button">tap to choose</button></p><div class="mini" data-hash='${JSON.stringify(HASH)}'><p><b>Your connector</b><em hidden>Live</em></p><dl></dl></div><button class="btn plug" type="button" disabled>Fill the three blanks</button><p class="fine built" role="status"></p></div>
    <div class="leg" data-leg="signals" hidden><p class="said" role="status"></p><div class="sigs" role="group" aria-label="Share of sales recognised">${PLACES.map(([n, c]) => `<button class="sig" type="button" style="--c:${c}"><span>${n}</span><canvas aria-hidden="true"></canvas><b class="num">0%</b></button>`).join('')}</div><canvas class="field" hidden role="img" aria-label="20,000 dots, one for each client"></canvas><button class="btn onward" type="button" disabled>Keep watching</button><p class="fine">Made-up numbers. The real detector watched about 20,000 clients.</p></div>
    <div class="leg" data-leg="doors" hidden><div class="seg paths" role="group" aria-label="Onboarding">${chips(['One door', 'Five doors'])}</div><p class="tally"><b class="num" id="left">100</b> support tickets in the pile</p><p class="fine">For every 100 tickets there used to be. The queue is for show, the 80% is real.</p></div></div>`,
  medianet: `<div class="act" hidden><div class="seg modes" role="group" aria-label="Look at">${[['auction', 'The auction'], ['trace', 'The trace'], ['race', 'The race']].map(([k, t], i) => `<button class="chip" type="button" data-m="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <div class="leg" data-leg="auction"><p class="bids-r" role="status"></p><div class="gauge"><p><span>Top bid</span><b class="num" id="bid">₹0</b></p><p><span>Readers still here</span><b class="num" id="here">1,000</b></p></div><canvas class="curve" role="img" aria-label="The top bid climbing while readers leave"></canvas><div class="calls"><button class="btn sell" type="button">Let me sell one</button><button class="btn hold" type="button" hidden>Wait for the next bid</button></div><p class="fine">Made-up bids, for 1,000 readers. Slowed down ${SLOW} times: a real auction like this is over in about a second.</p></div>
    <div class="leg" data-leg="trace" hidden><p class="trace-r" role="status"></p><div class="spans" role="group" aria-label="Steps in milliseconds">${STEPS.map(([n, ms, , c]) => `<button class="span" type="button" aria-pressed="false" style="--c:${c}"><span>${n}</span><i><u></u></i><b class="num">${ms}</b></button>`).join('')}</div><button class="btn again" type="button" disabled>Start over</button><p class="fine">A made-up ad with made-up steps. The 25% was real, and worldwide.</p></div>
    <div class="leg" data-leg="race" hidden><button class="btn race" type="button">Race the two hoardings</button><p class="tell" role="status">Both hoardings load the same ad. The 25% gap is to scale.</p></div></div>`,
};
const PAINT = { bidgely: ['#ffd15c', '#14262e'], zintlr: ['#14715a'], zigram: ['#1f5c86'], datahash: ['#8a4a14'], medianet: ['#b23a24'] };
const claim = (r) => esc(r.claim).replace('Day {day}.', 'I\'ve just moved in.');
const roles = D.roles.map((r) => `<article class="stop" id="${r.id}" data-shot="${r.id}" aria-labelledby="${r.id}-h"><div class="board-card" style="--c:${PAINT[r.id][0]}${PAINT[r.id][1] ? `;--on:${PAINT[r.id][1]}` : ''}"><p class="sign"><b><img src="./logos/${r.id}.webp" width="40" height="40" alt="">${esc(r.company)}</b><span>${esc(r.when)}</span></p><div class="in"><h3 id="${r.id}-h">${claim(r)}</h3>${ACTS[r.id]}<p class="meta">${esc(r.title)}<br>${esc(r.dates)}, ${esc(r.place)}</p>${r.body.map((p) => `<p class="t">${esc(p)}</p>`).join('')}<a class="btn line full" href="./work/${r.id}/">Open the full ${esc(r.company)} story</a></div></div></article>`).join('\n');

const company = Object.fromEntries(D.roles.map((r) => [r.id, r.company]));
const flaps = (v) => { const t = v.replace('-', '−'); return `<span class="v num${t.length > 5 ? ' long' : ''}" aria-hidden="true">${[...t].map((c) => `<i data-c="${c}"${c === ' ' ? ' class="s"' : ''}>${c}</i>`).join('')}</span><span class="vh">${v.replace('-', 'minus ').replace('+', v[0] === '+' ? 'plus ' : ' plus')} </span>`; };
const board = `<div class="flap" data-scene="more.board"><div class="ctl" role="group" aria-label="Show">${[['time', 'Time taken out'], ['growth', 'Speed gained'], ['scale', 'Scale'], ['all', `All ${D.board.length}`]].map(([f, t], i) => `<button class="chip" type="button" aria-pressed="${!i}" data-f="${f}">${t}</button>`).join('')}</div>
  <ul>${D.board.map(([v, t, id, f]) => `<li data-f="${f}"${f === 'time' ? '' : ' hidden'}><a href="./numbers/#${ANCHOR(id, v)}">${flaps(v)}<span class="w">${esc(t)}</span><span class="c">${company[id]}</span></a></li>`).join('')}</ul></div>`;
const TRAIN = `<svg class="train" viewBox="0 0 36 52" aria-hidden="true"><rect x="3" y="1" width="30" height="50" rx="8" fill="#fbfaf5" stroke="#14262e" stroke-width="2"/><rect x="7" y="33" width="22" height="11" rx="3" fill="#35566a"/><path d="M4 24h28v5H4z" fill="#7d3fa0"/><rect x="9" y="7" width="18" height="12" rx="2" fill="#cfd8dc"/><circle cx="10" cy="47" r="1.8" fill="#ffd15c"/><circle cx="26" cy="47" r="1.8" fill="#ffd15c"/></svg>`;
const real = D.skills.filter((s) => !s.study), count = real.reduce((n, s) => n + s.items.length, 0);
const skills = `<div class="tower" data-scene="more.lift"><div class="block"><div role="tablist" aria-label="Floors" aria-orientation="vertical">${D.skills.map((s, i) => `<button class="floor" type="button" role="tab" id="f${i}" aria-controls="p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><span>${s.name}</span><span class="win" aria-hidden="true">${s.items.map(() => '<i></i>').join('')}</span></button>`).join('')}</div><div class="shaft" aria-hidden="true"><div class="car open"><b></b></div></div></div>
 <div>${D.skills.map((s, i) => `<div class="pane" role="tabpanel" id="p${i}" aria-labelledby="f${i}"${i ? ' hidden' : ''}><ul>${s.items.map(([n, t]) => `<li><a href="./skills/#${s.study ? 'what-i-m-studying-the-ai-product-leader-curriculum' : slug(n)}"><b>${esc(n)}</b><span>${esc(t)}</span></a></li>`).join('')}</ul></div>`).join('')}</div></div>`;

const upd = (p) => (p.private ? '<p class="stat">Private, needs a sign-in</p>' : p.repo ? `<p class="stat" data-repo="${p.repo}">On GitHub</p>` : '');
const shop = (id, scene, col, wall, inner, full = 0, on = '#fff', note = '') => { const p = proj(id); return `<li class="shop ${id}" data-scene="built.${scene}" style="--c:${col};--w:${wall};--on:${on}"><h3>${esc(p.name)}</h3><div class="awn" aria-hidden="true"></div><div class="view${full ? ' full' : ''}">${inner}</div><div class="info"><p>${esc(p.text)}${note}</p>${upd(p)}<a class="btn line" href="./projects/#${id}">How it works</a>${p.url ? `<a class="btn" href="${p.url}">Open ${esc(p.name)}</a>` : ''}</div></li>`; };
const street = [
  shop('india', 'india', '#b23a24', '#f6e3c2', '<canvas role="img" aria-label="The shape of India, drawn only with 5,383 dots, one for each place in the atlas"></canvas><div class="read">Touch a dot<small>to see what\'s there</small></div>'),
  shop('summits', 'peaks', '#1f5c86', '#8fd0b5', '<canvas role="img" aria-label="A skyline of 1,451 mountain peaks in order of longitude. Mount Everest is highlighted."></canvas><div class="read"></div>'),
  shop('radius', 'radar', '#ffd15c', '#f0906a', `<canvas role="img" aria-label="A radar centred on a city, with every place within reach"></canvas><input type="range" min="10" max="300" step="5" value="150" aria-label="Distance in kilometres"><div class="ctl" role="group" aria-label="Centre on">${chips(['Bengaluru', 'Pune', 'Delhi', 'Kolkata'])}</div><p class="within" id="within"></p><div class="read">Touch a dot</div>`, 0, '#14262e'),
  shop('library', 'shelf', '#8a4a14', '#a9dcee', '<canvas role="img" aria-label="Bookshelves holding 954 books in 17 colours, one book for each topic in the curriculum"></canvas><div class="read">Touch a book<small>There are 954, one for each topic</small></div>'),
  shop('great-atlas', 'globe', '#14715a', '#f6e3c2', '<canvas role="img" aria-label="A globe of dots. Drag to spin it."></canvas><p class="hint">Drag it. The red dots are 1,451 summits.</p>'),
  shop('cinematheque', 'films', '#7d3fa0', '#f8a184', '<canvas role="img" aria-label="2,500 film frames lit by a moving projector beam"></canvas>', 1, '#fff', ' One frame here for each.'),
  shop('csr', 'check', '#1f5c86', '#ffd15c', '<div class="paper"><p class="draft" aria-hidden="true"></p><table class="src"><tbody><tr><td>Patients randomised</td><td class="num">600</td></tr><tr><td>Received a dose</td><td class="num">597</td></tr></tbody></table><p class="verdict" aria-live="off">Drafting</p></div><div class="ctl"><button class="chip" type="button">Write it again</button></div>'),
  shop('canopy', 'canopy', '#2f7a4d', '#f6e3c2', '<canvas role="img" aria-label="64 treetops seen from above, one for each kind of experience"></canvas>', 1),
  `<li class="shop park" id="off" data-scene="more.ball"><h3>Off the clock</h3><div class="awn" aria-hidden="true"></div><div class="view"><canvas role="img" aria-label="A football with blue and garnet patches. Tap it to keep it in the air."></canvas><p id="keeps"></p></div><div class="info"><p>${esc(D.interests)} Tap the ball and don't let it land.</p><p class="stat">Before all this: ${esc(D.education[0].degree)}, ${esc(D.education[0].school)}, ${esc(D.education[0].dates)}.</p></div></li>`,
].join('');
const AUTO = `<svg viewBox="0 0 104 74" aria-hidden="true"><path d="M8 18q2-12 16-12h46q10 0 15 12l6 16H8z" fill="#ffd15c"/><path d="M14 20h28v18H14zM48 20h26l7 18H48z" fill="#1b2629"/><path d="M52 23h20l5 13H52z" fill="#cfe6ee"/><path d="M6 36h80q12 2 13 14v6q0 3-3 3H9q-5 0-5-5V40q0-4 2-4z" fill="#2f9a5f"/><path d="M6 44h92" stroke="#ffd15c" stroke-width="3"/><circle cx="95" cy="50" r="3.5" fill="#fff3c4"/><g class="wheels"><circle cx="24" cy="60" r="11" fill="#1b2629"/><circle cx="24" cy="60" r="6" fill="none" stroke="#cfd8dc" stroke-width="3" stroke-dasharray="6 3.4"/><circle cx="84" cy="60" r="11" fill="#1b2629"/><circle cx="84" cy="60" r="6" fill="none" stroke="#cfd8dc" stroke-width="3" stroke-dasharray="6 3.4"/></g></svg>`;
const THINGS = [['Tapped a building', '#top', 'the pins on the city'], ['Turned the city', '#top', 'turning the city with your finger'], ['Played a whole day', '#top', 'the clock, which plays a whole day'], ['Honked at traffic', '#top', 'honking at an auto'], ['Read a smart meter', '#bidgely', 'the smart meter'], ['Guessed from the line', '#bidgely', 'guessing with the roof on'], ['Rode along to a client', '#zintlr', 'riding along to a client'], ['Enriched a record', '#zintlr', 'the building with 400 windows'], ['Answered some leads', '#zintlr', 'the building site'], ['Scored 500 accounts', '#zintlr', 'the 500 accounts'], ['Met the team', '#zintlr', 'the team of 14'], ['Slowed the city down', '#zigram', 'slowing the city down'], ['Wrote a fraud rule', '#zigram', 'writing a fraud rule'], ['Switched on the model', '#zigram', 'the fraud model'], ['Judged a fraud alert', '#zigram', 'judging a fraud alert'], ['Built a connector', '#datahash', 'building a connector'], ['Plugged in a connector', '#datahash', 'plugging a connector in'], ['Caught a dropped signal', '#datahash', 'catching a dropped signal'], ['Asked the data why', '#datahash', 'asking the data why'], ['Ran the detector', '#datahash', 'the detector that checks 20,000 clients'], ['Opened five doors', '#datahash', 'the five doors'], ['Ran an ad auction', '#medianet', 'running an ad auction'], ['Fixed a slow ad', '#medianet', 'fixing a slow ad'], ['Raced two ads', '#medianet', 'the hoardings'], ['Read the flap board', '#numbers', 'the flap board'], ['Took the lift', '#skills', 'the lift'], ['Explored the map of India', '#built', 'the map of India'], ['Walked the skyline', '#built', 'the skyline'], ['Swept the radar', '#built', 'the radar'], ['Spun the globe', '#built', 'the globe'], ['Took a book down', '#built', 'the bookshelf'], ['Aimed the projector', '#built', 'the projector'], ['Fact-checked a draft', '#built', 'the fact checker'], ['Shook the canopy', '#built', 'the treetops'], ['Kept the ball up', '#off', 'keeping the ball up'], ['Lit the fireworks', '#contact', 'the fireworks']];

/* a skyline cut out of the next section, so the city runs into it */
const edge = (col, seed) => { let x = 0, d = 'M0 150', r = seed; const n = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; }; while (x < 1440) { const w = 34 + n() * 74, h = 30 + n() * 96, y = 150 - h; d += `V${y.toFixed(0)}`; if (n() > .62) d += `H${(x + w * .4).toFixed(0)}v-14h${(w * .2).toFixed(0)}v14`; x += w; d += `H${Math.min(1440, x).toFixed(0)}`; if (n() > .5) { d += 'V138'; x += 10; d += `H${Math.min(1440, x).toFixed(0)}`; } } return `<svg class="edge" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V150z" fill="${col}"/></svg>`; };

/* the sky for every half hour, so the first paint already matches the time in Bengaluru */
const hx = (c) => c.map((v) => Math.round(Math.min(1, v) * 255).toString(16).padStart(2, '0')).join(''), lum = (c) => c[0] * .30 + c[1] * .59 + c[2] * .11;
const SKIES = Array.from({ length: 48 }, (_, i) => { const s = skyAt(i / 2 + .25); return hx(s.top) + hx(s.mid) + hx(s.bot) + (lum(s.top) > .50 ? 1 : 0) + (lum(s.bot) > .42 ? 1 : 0) + (lum(s.mid) > .45 ? 1 : 0) + (s.night > .85 ? 'n' : s.night > .2 ? 'e' : 'd'); }).join(' ');

const ld = { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: D.name, jobTitle: D.title, url: D.url, email: `mailto:${D.email}`, sameAs: [D.linkedin, D.github], address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' }, worksFor: { '@type': 'Organization', name: 'Bidgely' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Mumbai University' }, knowsAbout: ['AI product management', 'fraud detection', 'RAG', 'LLM evals', 'B2B SaaS'] } };
const head = (base, title, desc, path, css) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${D.url}${path}"><meta name="theme-color" content="#10303a"><meta name="color-scheme" content="dark light">
<meta property="og:type" content="profile"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${D.url}${path}"><meta property="og:image" content="${D.url}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A small isometric Bengaluru at dusk, with five labelled buildings"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preload" href="${base}fonts/baloo.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}fonts/schibsted.woff2" as="font" type="font/woff2" crossorigin>
<style>${css.replaceAll('%BASE%', base)}</style>`;

const css = await min(await readFile('src/style.css', 'utf8'));
const desc = 'Senior product manager in Bengaluru. Five jobs are five buildings in a small city you can play with.';
const html = `${head('./', 'Hrishikesh Sarode, product manager', desc, '', css)}
<script>{const h=(Date.now()/36e5+5.5)%24,s='${SKIES}'.split(' ')[h*2|0],e=document.documentElement,o=innerWidth<innerHeight?'tall':'wide';['--s0','--s1','--s2'].forEach((k,i)=>e.style.setProperty(k,'#'+s.substr(i*6,6)));e.className=(s[18]>0?'sky-top ':'')+(s[19]>0?'sky-bot ':'')+(s[20]>0?'sky-mid':'');e.style.setProperty('--still','url(./still/'+{n:'night',e:'dusk',d:'day'}[s[21]]+'-'+o+'.webp)')}</script>
<noscript><style>.flap li[hidden],.pane[hidden]{display:block!important}</style></noscript><script type="application/ld+json">${JSON.stringify(ld)}</script>
${shared.map((f) => `<link rel="modulepreload" href="./${f}">`).join('')}<script type="module" src="./${entry}"></script></head>
<body data-base="./" data-gh="${D.githubUser}">
<a class="skip" href="#work">Skip to work</a>
<div class="sky" aria-hidden="true"></div><canvas id="city" aria-hidden="true"></canvas><div class="tags" aria-hidden="true"></div>
<header class="bar"><a class="mark" href="#top" aria-label="Hrishikesh Sarode, back to top">${mark}<span>Hrishikesh Sarode</span></a>
<button id="clock" type="button"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.500 2"/></svg><span class="num" id="now">00:00</span><span class="vh"> in Bengaluru. Play a whole day.</span></button>
<nav aria-label="Main"><a class="nav wide" href="#work">Work</a><a class="nav wide" href="#skills">Skills</a><a class="nav wide" href="#built">Built</a><a class="nav wide" href="#contact">Contact</a><a class="nav" href="./resume/">Résumé</a></nav>
<button id="sound" type="button" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path class="wv" d="M15 9q2 3 0 6M17.500 6.500q4 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="mu" d="M15.500 9.500l5 5M20.500 9.500l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
<main id="top">
<section class="hero" aria-label="Introduction">${D.roles.map((r) => `<a class="pin" href="#${r.id}" data-id="${r.id}"><img src="./logos/${r.id}.webp" width="24" height="24" alt="">${esc(r.company)}</a>`).join('')}
  <div class="say"><h1>${esc(D.headline)}</h1><p class="lead">${esc(D.intro)}</p><div class="acts"><a class="btn" href="#work">See the work</a><a class="btn line" href="./resume/">One-page résumé</a></div></div></section>
<section id="work" aria-labelledby="work-h"><h2 class="vh" id="work-h">Work</h2>
${roles}</section>
<section id="numbers" data-bar data-dark aria-labelledby="num-h">${edge('#10303a', 7)}<h2 id="num-h">The numbers, all in one place</h2><p class="sub">Tap a row to see what it measures and how it moved.</p>${board}<div class="acts more"><a class="btn sun" href="./numbers/">All 17 numbers, explained</a></div></section>
<section id="method" data-bar data-scene="more.line" aria-labelledby="how-h"><h2 id="how-h">How I work, in five stops</h2><div class="metro">${TRAIN}<ol>${D.method.map((m) => `<li><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><p class="proof">${esc(m.proof)}</p><a class="go" href="./method/#${slug(m.title)}">See an example</a></li>`).join('')}</ol></div><div class="acts more"><a class="btn" href="./method/">The whole method, with templates</a></div></section>
<section id="skills" data-bar data-dark aria-labelledby="skills-h"><h2 id="skills-h">${count} skills on five floors, and one I'm still building</h2><p class="sub">Take the lift. Every skill says where I used it. The ground floor is my AI product leader curriculum: 17 parts and 954 topics.</p>${skills}<div class="acts more"><a class="btn sun" href="./skills/">All the skills, tools and the study map</a></div></section>
<section id="built" data-bar aria-labelledby="built-h" data-scene="more.street"><div class="head"><div><h2 id="built-h">Things I've built</h2><p class="sub">In my own time, with Claude Code, mostly because I love maps and lists.</p></div><div class="walk"><button type="button" aria-label="Previous shop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" aria-label="Next shop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
<ul class="street" tabindex="0" aria-label="Projects">${street}</ul><div class="road"><button class="ride" type="button" aria-label="Honk" tabindex="-1">${AUTO}</button></div><div class="acts more"><a class="btn" href="./projects/">Every project, explained</a></div></section>
<section class="stop tea" id="contact" data-shot="tea" aria-labelledby="tea-h"><div class="board-card" style="--c:#b23a24;--on:#ffe6a8"><p class="sign"><span lang="kn" style="font:700 1.5rem/1 BalooKn">ಚಹಾ</span><span>The tea stall</span></p><div class="in"><h2 id="tea-h">Shall we have chai?</h2><p>If something you work on is slower than it should be, I'd like to hear about it.</p><p><a class="addr" href="mailto:${D.email}">${D.email}</a></p>
<div class="acts"><a class="btn" href="mailto:${D.email}">Email me</a><a class="btn line" href="${D.linkedin}">LinkedIn</a><a class="btn line" href="${D.github}">GitHub</a><a class="btn line" href="./resume/">Résumé</a></div>
<div class="act" hidden><button class="btn sun" id="fire" type="button">Set off the fireworks</button></div><p id="did"></p>
<footer><p>${esc(D.name)}, ${esc(D.location)}. The city is drawn live with code. No trackers, no cookies.</p></footer></div></div></section>
</main>
<script type="application/json" id="pushes">${JSON.stringify(pushes)}</script><script type="application/json" id="things">${JSON.stringify(THINGS)}</script>
</body></html>`;
await writeFile('index.html', html);

/* one-page résumé */
const rcss = await min(await readFile('src/resume.css', 'utf8'));
const linkText = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const live = D.projects.filter((p) => p.url && !p.web);
const r1 = `${head('../', 'Hrishikesh Sarode, one-page résumé', D.summary, 'resume/', rcss)}</head>
<body><nav class="tools"><a href="../">Back to the site</a><span></span><a class="get" href="./Hrishikesh_Sarode_Resume.pdf" download>Download PDF</a></nav>
<main class="sheet"><header><h1>${esc(D.name)}</h1><p class="t">${esc(D.title)}, ${esc(D.location)}</p>
<p class="c"><a href="mailto:${D.email}">${D.email}</a><a href="${D.linkedin}">${linkText(D.linkedin)}</a><a href="${D.github}">${linkText(D.github)}</a><a href="${D.url}">${linkText(D.url)}</a></p></header>
<p class="sum">${esc(D.summary)}</p>
<h2>Experience</h2>
${D.roles.map((r) => `<section class="job"><div class="h"><h3>${esc(r.company)}</h3><p>${esc(r.title)}</p><p class="d">${esc(r.dates)}, ${esc(r.place)}</p></div><ul>${r.resume.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>`).join('')}
<h2>Built with Claude Code</h2>
<ul class="p">${live.map((p) => `<li><a href="${p.url}">${esc(p.name)}</a>. ${esc(p.short || p.text)}</li>`).join('')}</ul>
<div class="two"><section><h2>Skills</h2><dl>${real.map((s) => `<dt>${s.name}</dt><dd>${esc(s.items.slice(0, 5).map((i) => i[0]).join(', '))}</dd>`).join('')}</dl></section>
<section class="ed"><h2>Education</h2>${D.education.map((e) => `<p><b>${esc(e.degree)}</b><br>${esc(e.school)}, ${esc(e.dates)}</p>`).join('')}</section></div>
</main></body></html>`;
await mkdir('resume', { recursive: true });
await writeFile('resume/index.html', r1);

/* the detail pages */
const pcss = await min(await readFile('src/pages.css', 'utf8'));
const pageBytes = await buildPages({ D, head, css: pcss, mark, script: out('src/pages.js'), paint: PAINT });

/* 404 */
await writeFile('404.html', `${head('/', 'Wrong turn', 'That page does not exist.', '404.html', css)}<meta name="robots" content="noindex"></head><body style="background:#10303a;color:#fff"><main style="min-height:100svh;display:grid;align-content:center;padding:24px;gap:14px;justify-items:start"><h2>Wrong turn</h2><p>There's no page here. The link may have a typo.</p><a class="btn sun" href="/">Back to the city</a></main></body></html>`);

/* for machines */
await writeFile('icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#10303a"/><g transform="translate(9 7)"><path d="M2 2h9v10h11q6 0 6 6v14h-9V21h-8v11H2z" fill="#fff"/><path d="M5 6h3v4H5zM22 17h3v4h-3z" fill="#ffd15c"/><path d="M5 14h3v4H5z" fill="#7fa3ab"/></g></svg>`);
await writeFile('llms.txt', `# ${D.name}\n\n> ${D.title}, ${D.location}. ${D.summary}\n\n- [Website](${D.url})\n- [One-page résumé](${D.url}resume/)\n- [The numbers, explained](${D.url}numbers/)\n- [How I work](${D.url}method/)\n- [Skills and study map](${D.url}skills/)\n- [Projects](${D.url}projects/)\n- [LinkedIn](${D.linkedin})\n- [GitHub](${D.github})\n- [Email](mailto:${D.email})\n\n## Experience\n\n${D.roles.map((r) => `### ${r.company}, ${r.title} (${r.dates})\n\nFull story: ${D.url}work/${r.id}/\n\n${r.resume.map((b) => `- ${b}`).join('\n')}`).join('\n\n')}\n\n## Projects\n\n${D.projects.map((p) => `- ${p.url ? `[${p.name}](${p.url})` : `${p.name} (private)`}: ${p.text}`).join('\n')}\n\n## Education\n\n${D.education.map((e) => `- ${e.degree}, ${e.school}, ${e.dates}`).join('\n')}\n`);
await writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${D.url}sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${D.url}</loc><lastmod>${today}</lastmod></url>${[...PAGES, 'resume/'].map((p) => `<url><loc>${D.url}${p}</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>`);
await writeFile('.nojekyll', '');
console.log(`index.html ${(html.length / 1024).toFixed(1)} KB, script ${(size / 1024).toFixed(1)} KB in ${Object.keys(js.metafile.outputs).length} files, résumé ${(r1.length / 1024).toFixed(1)} KB, 9 detail pages ${(pageBytes / 1024).toFixed(0)} KB`);
