// Builds the whole site from content/resume.json. Run: npm run build
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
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

/* script */
const js = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: ['safari16', 'chrome111', 'firefox115'], write: false,
  plugins: [{ name: 'glsl', setup(b) { b.onLoad({ filter: /track\.js$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/`#version 300 es[\s\S]*?`/g, (m) => m.replace(/\/\/.*$/gm, '').replace(/\n\s+/g, '\n').replace(/([;{},])\n/g, '$1')), loader: 'js' })); } }] });
const code = js.outputFiles[0].text;
const hash = createHash('sha256').update(code).digest('hex').slice(0, 8);
await rm('assets', { recursive: true, force: true }); await mkdir('assets', { recursive: true });
await writeFile(`assets/app.${hash}.js`, code);

const CIRCUIT = 'M5 33V7Q5 3 9 3Q13 3 13 7V13Q13 15.2 14.8 14.4Q16.8 13.5 19 13.5Q28 13.5 28 23V33Q28 37 24 37Q20 37 20 33V24Q20 20.5 16.6 20.5Q13 20.5 13 24.5V33Q13 37 9 37Q5 37 5 33Z';
const mark = (live) => `<svg viewBox="0 0 33 40" aria-hidden="true" fill="none"><path${live ? ' id="circuit"' : ''} d="${CIRCUIT}" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>${live ? '<circle id="you" cx="5" cy="33" r="4.4" fill="#ff3320"/>' : ''}</svg>`;

const DEMOS = {
  bidgely: `<figure class="demo meter" data-demo="meter">
    <canvas role="img" aria-label="A day of electricity use in one home. The slider splits the single line into five appliances: fridge, electric car, air conditioning, water heater, and lights and kitchen."></canvas>
    <input type="range" min="0" max="100" value="0" aria-label="Split the meter reading into appliances">
    <div class="ends" aria-hidden="true"><span>What the meter sees</span><span>What was running</span></div>
    <figcaption>A sketch with made-up data. The real thing is <a href="https://www.bidgely.com/disaggregation">explained on Bidgely's site</a>.</figcaption>
  </figure>`,
  zintlr: `<figure class="demo" data-demo="waits">
    <div class="waits" role="img" aria-label="The word waiting, set twice. The second is 35 percent narrower."><div class="was">waiting</div><div class="now">waiting</div></div>
    <figcaption>A lead's wait before Bhoomi and after it, to scale. On this page, width is time.</figcaption>
    <div class="crew" role="group" aria-label="Highlight part of the team">${[['product', '3 product'], ['backend', '7 backend'], ['design', '1 design'], ['qa', '3 QA']].map(([g, t]) => `<button class="chip" type="button" aria-pressed="false" data-g="${g}">${t}</button>`).join('')}</div>
    <ul class="gridded" style="margin-top:24px" aria-label="The team of 14">${['product', 'product', 'product', 'design', ...Array(7).fill('backend'), 'qa', 'qa', 'qa'].map((g) => `<li class="${g}">${{ product: 'Product', design: 'Design', backend: 'Backend', qa: 'QA' }[g]}</li>`).join('')}</ul>
  </figure>`,
  zigram: `<figure class="demo stream" data-demo="stream">
    <canvas role="img" aria-label="Each square is one transaction. It turns yellow when it arrives and green 80 milliseconds later, once it has been checked."></canvas>
    <div class="under">
      <p class="tally"><b class="num" id="count">0</b>transactions, at Fraud Fighter's average rate, since you opened this page</p>
      <div><div class="ctl"><label for="slow">Slow time down</label><output id="speed" for="slow">Real speed</output></div>
      <input type="range" id="slow" min="0" max="100" value="0" aria-valuetext="Real speed">
      <figcaption>Yellow has just arrived. Green has been checked. At real speed the 80 milliseconds between them are gone before you see them, so slow it down.</figcaption></div>
    </div>
  </figure>`,
  datahash: `<figure class="demo tickets" data-demo="tickets">
    <canvas role="img" aria-label="One hundred support tickets. With five onboarding paths, 80 of them drain away and 20 are left."></canvas>
    <div class="ctl"><div class="seg" role="group" aria-label="Onboarding"><button class="chip" type="button" aria-pressed="true">One guide</button><button class="chip" type="button" aria-pressed="false">Five paths</button></div>
    <p><b class="num" id="left">100</b> tickets waiting</p></div>
    <figcaption>For every 100 tickets that used to reach support.</figcaption>
  </figure>`,
  medianet: `<figure class="demo" data-demo="ads">
    <div class="pages" aria-hidden="true">
      <div class="page was"><b>Before</b><i></i><i></i><i></i><div class="slot"><span>Your ad, eventually</span></div><i></i><i></i></div>
      <div class="page now"><b>After</b><i></i><i></i><i></i><div class="slot"><span>Your ad, already</span></div><i></i><i></i></div>
    </div>
    <div class="ctl"><button class="btn" type="button">Load both pages</button></div>
    <figcaption>Slowed down so you can see it. The 25% gap is to scale.</figcaption>
  </figure>`,
};
const claim = (r) => esc(r.claim).replace('{day}', '<span id="day">1</span>');
const roles = D.roles.map((r) => `<article class="role${r.id === 'zigram' ? ' bleed' : ''}" id="${r.id}">
  <h3>${claim(r)}</h3>
  <div class="txt"><p class="meta"><b>${esc(r.company)}</b><br>${esc(r.title)}<br>${esc(r.dates)}, ${esc(r.place)}</p>
  <div class="say">${r.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>
  ${DEMOS[r.id]}
</article>`).join('\n');

const upd = (p) => (p.private ? '<p class="stat">Private, needs a sign-in</p>' : p.repo ? `<p class="stat" data-repo="${p.repo}" data-name="${esc(p.name)}">On GitHub</p>` : '');
const rest = D.projects.filter((p) => !['india', 'summits'].includes(p.id)).map((p) => `<li class="proj"><div><h3>${p.url ? `<a href="${p.url}">${esc(p.name)}</a>` : esc(p.name)}</h3></div><div><p>${esc(p.text)}</p>${upd(p)}</div></li>`).join('');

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
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="module" src="./assets/app.${hash}.js"></script></head>
<body data-base="./" data-gh="${D.githubUser}">
<a class="skip" href="#work">Skip to work</a>
<header class="bar"><a class="mark" href="#top" aria-label="Hrishikesh Sarode, back to top">${mark(true)}<span>Hrishikesh Sarode</span></a>
<a class="nav wide" href="#work">Work</a><a class="nav wide" href="#built">Things I've built</a><a class="nav wide" href="#contact">Contact</a><a class="nav" href="./resume/">Résumé</a></header>
<main id="top">
<section class="hero" aria-label="Introduction">
  <canvas id="track" aria-hidden="true"></canvas>
  <div class="stage">
    <div id="v-idle"><h1><span>I take time</span> <span>out of things.</span></h1>
      <div class="col"><p class="lead">${esc(D.intro)}</p>
      <div class="acts"><button class="btn" id="start" type="button">Test your reactions</button><a class="btn line" href="#work">See the work</a></div></div></div>
    <div id="v-wait" class="wait" aria-hidden="true" inert tabindex="-1"><h2 id="wait-title" aria-live="assertive">Wait for it.</h2><div class="col"><p>When all five lights go out, tap anywhere or press space.</p></div></div>
    <div id="v-result" aria-hidden="true" inert><p class="readout num" id="readout"></p>
      <div class="col"><p class="lead" id="say" role="status"></p>
      <div class="acts"><button class="btn" id="again" type="button">Go again</button><a class="btn line" href="#zigram">See the fraud engine</a></div></div></div>
  </div><div id="dots" hidden><i></i><i></i><i></i><i></i><i></i></div>
</section>
<div class="kerb" aria-hidden="true"></div>
<section class="sec" id="work" aria-labelledby="work-h">
  <div class="opener"><h2 id="work-h">Five teams, one habit</h2><p>Numbers on a résumé are easy to type and hard to feel. So each of mine is something you can run.</p></div>
  ${roles}
</section>
<div class="kerb" aria-hidden="true"></div>
<section class="sec light" id="built" aria-labelledby="built-h">
  <h2 id="built-h">Things I've built</h2>
  <p class="sub">In my own time, with Claude Code, mostly because I love maps and lists. <span id="last-push"></span></p>
  <div class="india proj" data-demo="india"><div class="info"><h3>${proj('india').name}</h3><p>${esc(proj('india').text)} This map has no borders and no outline: every dot is a place I've listed.</p>${upd(proj('india'))}<a class="btn" href="${proj('india').url}">Open the atlas</a></div>
  <div class="map"><canvas role="img" aria-label="The shape of India, drawn only with 5,383 dots, one for each place in the atlas"></canvas><div class="read">Touch a dot<small>to see what's there</small></div></div></div>
  <div class="peaks proj" data-demo="peaks"><div class="info"><h3>${proj('summits').name}</h3><p>${esc(proj('summits').text)} Here is every peak, from west to east, at its true height.</p>${upd(proj('summits'))}<a class="btn" href="${proj('summits').url}">Open Summits</a></div>
  <canvas role="img" aria-label="A skyline of 1,451 mountain peaks in order of longitude. Mount Everest is highlighted."></canvas><div class="read"></div></div>
  <ul class="rest">${rest}</ul>
  <div class="setup"><h2>What I work with</h2><dl>${D.skills.map((s) => `<div class="row"><dt>${s.name}</dt><dd>${esc(s.items)}</dd></div>`).join('')}<div class="row"><dt>Degree</dt><dd>${D.education.map((e) => `${esc(e.degree)}, ${esc(e.school)}, ${esc(e.dates)}`).join('')}</dd></div><div class="row"><dt>Off work</dt><dd>${esc(D.interests)}</dd></div></dl></div>
</section>
<div class="chequer" aria-hidden="true"></div>
<section class="finish" id="contact" aria-labelledby="lap-line">
  <h2 id="lap-line">Your lap: <span class="num" id="lap">0:00.0</span></h2>
  <p>That's how long you spent here. Thank you. If something you work on is slower than it should be, I'd like to hear about it: <a class="addr" href="mailto:${D.email}">${D.email}</a></p>
  <div class="acts"><a class="btn" href="mailto:${D.email}">Email me</a><a class="btn line" href="${D.linkedin}">LinkedIn</a><a class="btn line" href="${D.github}">GitHub</a><a class="btn line" href="./resume/">One-page résumé</a></div>
  <footer><p>${esc(D.name)}, ${esc(D.location)}</p><p>Built with Claude Code from one data file. No trackers, no cookies.</p></footer>
</section>
</main>
<script type="application/json" id="pushes">${JSON.stringify(pushes)}</script>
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
<div class="two"><section><h2>Skills</h2><dl>${D.skills.map((s) => `<dt>${s.name}</dt><dd>${esc(s.items)}</dd>`).join('')}</dl></section>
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
console.log(`index.html ${(html.length / 1024).toFixed(1)} KB, script ${(code.length / 1024).toFixed(1)} KB, résumé ${(r1.length / 1024).toFixed(1)} KB`);
