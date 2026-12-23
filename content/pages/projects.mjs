// One page for each project, and the page that lists them.
// Facts come from each project's own code, data and history. "Went wrong" stories link to the change that fixed them.
import { esc, md, p, ul, h, ch, flow, table, nums, links, tools, code, cards, bars, note } from '../kit.mjs';

/* ---------- pieces only these pages use ---------- */
const GH = 'https://github.com/pyhrishi/';
const scene = (kind, inner) => `<div class="stage-c" data-scene="built.${kind}">${inner}</div>`;
const brief = (rows) => `<dl class="brief">${rows.map(([a, b]) => `<div><dt>${md(a)}</dt><dd>${md(b)}</dd></div>`).join('')}</dl>`;
const screens = (id, rows, foot = '') => `<div class="screens" tabindex="0" role="region" aria-label="Screens from the app">${rows.map(([n, t, x, alt]) => `<figure class="phone"><img src="%B%shots/${id}-${n}.webp" width="390" height="844" loading="lazy" decoding="async" alt="${esc(alt)}"><figcaption><b>${md(t)}<span class="vh">. </span></b>${md(x)}</figcaption></figure>`).join('')}</div>${foot ? `<p class="small">${md(foot)}</p>` : ''}`;
const wide = (f, t, x, alt, w = 1440, hh = 900) => `<figure class="shot"><img src="%B%shots/${f}.webp" width="${w}" height="${hh}" loading="lazy" decoding="async" alt="${esc(alt)}"><figcaption><b>${md(t)}</b> ${md(x)}</figcaption></figure>`;
// what went wrong: [title, what happened, what changed, when, repo/commit]
const slips = (rows) => `<ol class="slips">${rows.map(([t, a, b, d, u]) => `<li><details><summary>${md(t)}</summary><p>${md(a)}</p><p class="fix"><b>Now:</b> ${md(b)}</p>${d ? `<p class="when">${d}${u ? `. <a href="${GH}${u.replace(' ', '/commit/')}" target="_blank" rel="noopener">See the change<span class="vh">: ${esc(t)}</span></a>` : ''}</p>` : ''}</details></li>`).join('')}</ol>`;
const PHOTOS = 'Photos inside the screens come from Wikimedia Commons and are credited in the app.';

/* the shop each project has on the street: awning, wall, text on the awning */
export const LOOK = { india: ['#b23a24', '#f6e3c2', '#fff'], summits: ['#1f5c86', '#8fd0b5', '#fff'], radius: ['#ffd15c', '#f0906a', '#14262e'], library: ['#8a4a14', '#a9dcee', '#fff'], 'great-atlas': ['#14715a', '#f6e3c2', '#fff'], cinematheque: ['#7d3fa0', '#f8a184', '#fff'], csr: ['#1f5c86', '#ffd15c', '#fff'], canopy: ['#2f7a4d', '#f6e3c2', '#fff'] };
// the order people walk through them, with what each one is about in a few words
export const WALK = [['csr', 'AI that can\'t write a number'], ['radius', 'A day out, planned'], ['india', '5,383 places and their months'], ['library', 'Learning that sticks'], ['canopy', 'One city, 64 kinds of day'], ['summits', 'Mountains in 3D'], ['cinematheque', 'Films by idea'], ['great-atlas', 'Knowing when to stop']];

export const PROJECTS = {
  /* ------------------------------------------------------------------ */
  csr: {
    title: 'An AI that isn\'t allowed to write a number', lead: 'A working prototype for people who write clinical trial reports. The model writes the words, code puts in every number, and a person signs.',
    desc: 'CSR Copilot, by Hrishikesh Sarode: an AI prototype for clinical study reports where code inserts every number, every sentence links to its source, and a person approves.',
    facts: [['Kind', 'Prototype, on invented data'], ['Built', '17 and 18 November 2026'], ['Size', '11 screens, 267 tests'], ['Behind it', 'A 16,000-word PRD and technical design']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'After a clinical trial, somebody writes a report that can run to hundreds of pages. A language model can draft it in minutes. It can also write "598" where the table says "597", in a perfectly confident sentence. In this job, one wrong number is serious.'],
        ['What I made', 'A tool where the model never types a number. It leaves a gap, and code fills the gap from the study\'s own table. Every sentence links to its source, and nothing moves forward until a person accepts it.'],
        ['My part', 'The spec, the rules, the screens and the review. Claude Code built it from my PRD, with checks I set that stop it when it breaks a rule.'],
        ['Where it is now', 'Live, with the code public. It began as a product case study. The trial, the drug and the patients are all invented.'],
      ])),
      ch('One sentence, caught', p('This is the screen a medical writer works in. The app has drafted five sentences about side effects. Four are fine. One is marked in red.'),
        wide('csr-1', 'The section workspace.', 'Every number with a dotted line under it was put there by code. The small tags after a sentence are the tables it came from.', 'CSR Copilot showing a drafted section called Adverse events. One sentence is outlined in red and a panel on the right explains the problem.'),
        `<div class="pair">${wide('csr-1a', 'What the model wrote.', 'The numbers are right. The word is wrong.', 'Close-up: The most frequently reported TEAE was hypotension, which was significantly more common with velorantib, 27 (9.1%), than with placebo, 14 (4.7%). The sentence has a red STAT-001 mark.', 1088, 284)}${wide('csr-1b', 'What the app said.', 'It names the rule, gives the reason and offers a fix.', 'Close-up of the finding: Significant implies a statistical test. Cite a p-value below alpha, or say more frequent. A button says Apply suggestion.', 700, 500)}</div>`,
        p('"Significantly" sounds like ordinary English. In a trial report it means a statistical test was run and passed, and here none was. A tired reader would miss it. The section can\'t be sent for review while that mark is open.')),
      ch('Try the number check', scene('check', '<div class="paper"><p class="draft" aria-hidden="true"></p><table class="src"><tbody><tr><td>Patients randomised</td><td class="num">600</td></tr><tr><td>Received a dose</td><td class="num">597</td></tr></tbody></table><p class="verdict" aria-live="off">Drafting</p></div><div class="ctl row"><button class="chip" type="button">Write it again</button></div>'),
        flow('How a sentence earns its place', [['Draft', 'The model writes words and leaves gaps', '', '#7d3fa0'], ['Fill', 'Code puts each number in from its table', '', '#1f5c86'], ['Check', 'Rules read every sentence', '', '#d99100'], ['Flag', 'A serious finding blocks the section', '', '#d9472f'], ['Sign', 'A person accepts, edits or rejects', '', '#2f9a5f']]),
        table(['Rule', 'What it stops'], [['NUM-001', 'Any number that didn\'t come from a table, in any script. Roman numerals and "a dozen" count too'], ['CITE-001', 'A number whose source isn\'t listed beside the sentence'], ['STAT-001', '"Significant" without a test result behind it'], ['STAT-002', '"Caused" and "due to". A results section can\'t claim that'], ['STAT-003', '"Trend", unless the study planned to look for one']])),
      ch('When the data changes', p('Real trial tables get re-run after the report is half written. Then somebody has to find every sentence that is now wrong.'),
        wide('csr-3', 'One patient more.', 'Table 14.3.1.2 was re-run. One fact changed and 49 didn\'t, so one sentence needs a new version. The app shows the old and the new side by side and waits for a yes.', 'CSR Copilot comparing two versions of a table. Dizziness goes from 22 patients to 23, and one sentence of the report is rewritten to match.'),
        wide('csr-2', 'The reconciliation report.', 'Each number in the text beside the cell it came from. This is what a checker would otherwise do by hand.', 'A table listing each number in section 10.1 with its fact id, source table, source cell and a Matched label.')),
      ch('How much to trust it, section by section', p('"Should AI write this?" has no single answer for a report with sixteen kinds of section. So each one is placed on two questions: how well does AI suit it, and how bad is a mistake?'),
        wide('csr-4', 'The risk matrix.', 'Lists of patients and side effects come first: lots of structure, easy to check. Conclusions stay with people.', 'A chart with report sections plotted by how suitable they are for AI and how costly an error would be.'),
        table(['Level', 'What the AI may do'], [['L0', 'Find things'], ['L1', 'Suggest'], ['L2', 'Draft, and a person reviews every sentence'], ['L3', 'Assemble, and a person reviews the exceptions']], 'Every section starts at L1 or L2. Moving up needs three studies in a row at the required quality, and a written reason.')),
      ch('What went wrong', slips([
        ['A number got past the rule', 'I had a reviewer agent attack the number rule. It wrote "In Section 201 patients", and the check read "Section 201" as a reference to a section. Superscripts and Roman numerals got through as well.', 'every trick it found is a test that runs on each change.', '17 November 2026', 'csr-copilot 15b89c2'],
        ['The first fix was still guessing', 'I had made the pattern cleverer. "Section 12.5 patients" beat it the same day, because no pattern can tell a count from a label.', 'it stopped guessing. A number after "Table" or "Section" is allowed only if that table or section really exists in the study.', '17 November 2026', 'csr-copilot de7af79'],
      ]), note('A rule that has to guess will be beaten. A rule that looks something up is much harder to beat.')),
      ch('What isn\'t done', ul('**The time savings on its dashboard are made up**, and the screen says so. Real ones need a pilot with real writers.', '**The model is simulated** in the public version, so the demo behaves the same way every time. A live mode exists and is switched off.', '**Nobody has used it for a real report**, and it isn\'t ready for that.')),
      ch('Look inside', links([
        ['Open the prototype', 'https://csr-copilot-kit.vercel.app/', 'Best on a laptop. Press Demo for a guided tour'],
        ['The PRD and technical design', GH + 'csr-copilot/blob/main/docs/PRD-TRD.md', 'Users, risks, rules, metrics and rollout'],
        ['The prototype brief', GH + 'csr-copilot/blob/main/docs/prototype-brief.md', 'Eleven screens, five roles, and what done means'],
        ['The code', GH + 'csr-copilot', 'With the 267 tests'],
      ]), tools(['Next.js', 'Next.js'], ['TypeScript', 'TypeScript'], ['Claude Code', 'Claude'], ['Vercel', 'Vercel'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  radius: {
    title: 'Where can I go today, and be home by evening?', lead: 'Radius looks at everything within 300 km of you, checks the weather there, and turns the good ones into a route.',
    desc: 'Radius, by Hrishikesh Sarode: finds things worth doing within 300 km of anywhere, using free open data, and orders them into a trip.',
    facts: [['Reach', '0 to 300 km, from any point on Earth'], ['Built', '30 November to 22 December 2026'], ['Changes', '144 commits'], ['Cost to use', 'Free, with no account']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'It is Saturday, you have a car and one day. A list of "best places near Bengaluru" doesn\'t know where you\'re starting, what the sky is doing there, or that two of its places are on the same road.'],
        ['What I made', 'An app that scans open maps around you, ranks what it finds, and builds a day you can really drive.'],
        ['My part', 'I decide what it does and what counts as right, and I test it on my phone. Claude Code writes the code.'],
        ['Where it is now', 'Live, and it works anywhere in the world. Explore has about 21,800 cities you can start from.'],
      ])),
      ch('What it looks like', screens('radius', [
        ['2', 'One good idea first', 'A pick for Saturday with its weather. Under it, something for this evening: leave at 4, back by 6:20.', 'The Discover screen for Bengaluru: Sri Gangamma Devi Temple is the top pick for Saturday, then Bellandur Lake after work.'],
        ['3', 'Everything in reach', '3,104 places around Bengaluru. The rings are 50, 100, 200 and 300 km.', 'A map of south India covered in numbered clusters of places, with distance rings around Bengaluru.'],
        ['4', 'A day that works', 'Five stops, 4 hours 10 minutes of driving, home by 5:40 in the evening.', 'A route map with five numbered stops north of Bengaluru joined into a loop, and a card called Greatest hits.'],
        ['1', 'Start anywhere', 'Where you are, or a city you plan to visit.', 'Radius asking Where from, with a search box, a Use my location button and a list of popular cities.'],
      ], PHOTOS + ' Maps are from OpenStreetMap.')),
      ch('Why distance alone is the wrong answer', scene('radar', '<canvas role="img" aria-label="A radar centred on a city, with every place within reach"></canvas><input type="range" min="10" max="300" step="5" value="150" aria-label="Distance in kilometres"><div class="ctl row" role="group" aria-label="Centre on"><button class="chip" type="button" aria-pressed="true">Bengaluru</button><button class="chip" type="button" aria-pressed="false">Pune</button><button class="chip" type="button" aria-pressed="false">Delhi</button><button class="chip" type="button" aria-pressed="false">Kolkata</button></div><p class="within" id="within"></p><div class="read">Touch a dot</div>'),
        p('Two places 10 km and 15 km away sound close. If they are in opposite directions, that isn\'t a trip, it is a lot of driving. So Radius groups places by how near they are to **each other**, then puts them in order.'),
        flow('From a point on a map to a day out', [['Scan', 'Ask Wikidata and OpenStreetMap what\'s in the circle', '', '#1f5c86'], ['Merge', 'The same fort under two names becomes one', '', '#7d3fa0'], ['Rank', 'By season, weather, distance and how well known it is', '', '#d99100'], ['Group', 'Places that are near each other', '', '#d9472f'], ['Order', 'The shortest loop that gets you home', '', '#2f9a5f']]),
        h('Finding the shortest loop'), p('With a few stops, you can try every possible order. The number of orders grows very fast, so there\'s a point where trying them all stops being sensible.'),
        table(['Stops', 'Possible orders'], [['3', '6'], ['5', '120'], ['7', '5,040'], ['10', '36,28,800']], 'Up to seven stops, Radius finds the best order for certain. After that it starts with a good route and keeps swapping stops while the swaps help.')),
      ch('Choices', table(['I chose', 'Because', 'And the price is'], [
        ['Free, open data and no keys', 'Anyone can open it, and there\'s no bill to pass on', 'No star ratings and no reliable opening hours'],
        ['Show the first places at once and keep scanning', 'Waiting is the easiest moment to leave', 'The list can still move while you read it'],
        ['Say how sure it is', 'Each place is marked "Two sources agree", "Likely" or "One source only, check before going"', 'It looks less confident than other apps, and that\'s fair'],
        ['One orange button on each screen', 'You should know what to do next without reading', 'Useful things are sometimes one tap further away'],
      ])),
      ch('What went wrong', slips([
        ['Paris broke it', 'Big cities have so many places that the map server gave up on some areas. Worse, the app didn\'t mention it, so you\'d see a map with a hole and think nothing was there.', 'busy areas are split into smaller boxes and tried again. If a gap is left, it says so and offers another scan.', '4 December 2026', 'radius 950d1f9b'],
        ['The scan that never finished', 'I changed the progress bar, took the change back, and put it in again, all on 5 December. The real cause turned up two weeks later: the timer stopped when a server started to answer, not when it finished.', 'the time limit covers the whole answer, so a scan always ends.', '19 December 2026', 'radius 3f8aff99'],
        ['Notre-Dame was listed under lakes', 'The search for dams looked for the letters "dam".', 'it looks for the whole word.', '19 December 2026', 'radius 970e91b8'],
        ['It sent people out after dark', '"Go now" was happy to suggest a lake at eight in the evening.', 'it stops suggesting places after 7 pm.', '20 December 2026', 'radius 5ba0b37d'],
      ])),
      ch('What isn\'t done', ul('**Drive times are estimates.** Live traffic needs a paid service, so I left it out.', '**Quiet places have thin data.** If only one source knows about a place, treat it as a tip.', '**I don\'t know how many people use it.** It has no visitor counter.')),
      ch('Look inside', links([['Open Radius', 'https://pyhrishi.github.io/radius/', 'Works on a phone. You can add it to the home screen'], ['The code', GH + 'radius', '144 commits, and what each one was for'], ['How the route is found', GH + 'radius/commit/430cac90', 'The change that added the route finder']]), tools(['JavaScript', 'JavaScript'], ['OpenStreetMap', 'OpenStreetMap'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  india: {
    title: '5,383 places in India, and the right month for each', lead: 'A travel map of all 36 states and union territories. It works on a phone, and it works where there\'s no signal.',
    desc: 'India Travel Atlas, by Hrishikesh Sarode: 5,383 places across every state and union territory of India, each with its best months, on a map that works offline.',
    facts: [['Covers', 'All 36 states and union territories'], ['Built', '23 November to 21 December 2026'], ['Changes', '220 commits'], ['Cost to use', 'Free. Signing in is optional']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'Most lists of India repeat the same famous places, and few of them tell you which month to go.'],
        ['What I made', 'One map with 5,383 places. Each has its best months, the time it needs and what\'s close by. 235 trails join them into trips.'],
        ['My part', 'The idea, the rules for what gets in, the design and the testing. Claude Code writes the code and does the bulk checking.'],
        ['Where it is now', 'Live and public. 3,583 places are matched to a Wikipedia source. The other 1,800 still need one.'],
      ])),
      ch('What it looks like', screens('india', [
        ['1', 'The country', 'Each number is how many places that state has. 4,603 are in season in late December.', 'A map of India with the number of places in each state, and a panel to search from.'],
        ['2', 'The list', 'Sorted by what\'s good right now. That isn\'t always what\'s famous.', 'A grid of place cards: Araku Valley, Lambasingi, Horsley Hills and Gandikota, each marked In season.'],
        ['3', 'One place', 'Best months, time needed, today\'s sunrise and sunset, then the story with its source linked.', 'The page for Hampi: UNESCO ruins of the Vijayanagara capital, best from October to February, two to three days.'],
        ['4', 'A trail', 'Nine stops around Hampi in a sensible order. One tap adds all of them to a trip.', 'A trail called Hampi in depth, with nine stops, about 47 km, and a button to add all to a trip.'],
      ], PHOTOS)),
      ch('When, before where', scene('india', '<canvas role="img" aria-label="The shape of India, drawn only with 5,383 dots"></canvas><div class="read">Touch a dot<small>to see what\'s there</small></div>'),
        p('I started with "where". Then I counted how many places are at their best in each month, and the count explained the whole app.'),
        bars('Places at their best, by month', [['January', 4587], ['February', 4579], ['March', 4433], ['April', 1573, '#d99100'], ['May', 870, '#d99100'], ['June', 725, '#d9472f'], ['July', 821, '#d99100'], ['August', 866, '#d99100'], ['September', 936, '#d99100'], ['October', 4419], ['November', 4758], ['December', 4603]], '', 'Counted from the atlas\'s own list. A place can be good in several months.'),
        p('So the app opens on today\'s date. In November it has plenty to offer. In June, the hardest month, it sends you to Himachal, Uttarakhand and Ladakh.')),
      ch('How a place gets in', flow('The life of an entry', [['Find', 'District by district, so quiet ones aren\'t skipped', '', '#1f5c86'], ['Write', 'One plain line on why it\'s worth it', '', '#7d3fa0'], ['Match', 'A job on GitHub looks for its source and its spot on the map', '', '#d99100'], ['Photo', 'A free-to-use one, with credit', '', '#d9472f'], ['Rank', '371 icons, 1,432 top places, and the rest', '', '#2f9a5f']]),
        p('The writing rule is short: a fact has to be checkable. Three phrases are banned outright: "must-visit", "breathtaking" and "hidden gem".')),
      ch('Choices', table(['I chose', 'Because', 'And the price is'], [
        ['A list that sits under the map', 'Nobody can tap one pin out of five thousand with a thumb', 'The map shows counts until you zoom in'],
        ['Everything saved on the phone', 'The best places have the worst signal', 'Old versions can linger, so each change has to push them out'],
        ['Keep the 1,800 unmatched places', 'Many are small and real, and Wikipedia has no page on them', 'I can\'t call the whole list checked'],
      ])),
      ch('What went wrong', slips([
        ['I called 60% of them hidden gems', 'If more than half of a list is a hidden gem, none of it is.', 'the lowest level is "Lesser-known" or "Worth a stop", and the phrase is banned.', '25 November 2026', 'india-travel-atlas a5aaa92'],
        ['The checking job ran out of time', 'Looking up five thousand places takes hours, and the job has a time limit.', 'it saves every 150 places and carries on from there next time.', '24 November 2026', 'india-travel-atlas 487a39a'],
        ['Mysuru wasn\'t Mysore', 'Cities that changed their names failed the match, because the page and the place were spelt differently.', 'if the place\'s own name leads to the page, that counts.', '26 November 2026', 'india-travel-atlas b92c212'],
        ['A hill on a beach', 'A beach in Andhra Pradesh had a photo of a hillock with the same name.', 'that match is refused, and so is any other that shares only a name.', '26 November 2026', 'india-travel-atlas 50a2c84'],
      ])),
      ch('What isn\'t done', ul('**1,800 places have no matched source yet.** That is one in three.', '**Prices and opening hours change** faster than I can follow, so check before a long drive.', '**I don\'t know how many people use it.** It has no visitor counter.')),
      ch('Look inside', links([['Open the atlas', 'https://pyhrishi.github.io/india-travel-atlas/', 'Works on a phone. You can add it to the home screen'], ['The code and the data', GH + 'india-travel-atlas', '220 commits'], ['The rules for entries', GH + 'india-travel-atlas/blob/main/AGENTS.md', 'What gets in, and how it has to be written']]), tools(['JavaScript', 'JavaScript'], ['D3', 'D3'], ['GitHub Actions', 'GitHub Actions'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  library: {
    title: 'Everything an AI product leader should know, on one shelf', lead: 'I couldn\'t find one map of the subject, so I made one. Then I made it come back and test me.',
    desc: 'AI Product Leader Library, by Hrishikesh Sarode: a study app with 954 topics, spaced review, timed mock interviews and a study plan.',
    facts: [['Main volume', '17 parts, 159 modules, 954 topics'], ['Built', '24 November to 4 December 2026'], ['Changes', '35 commits'], ['Works', 'Offline, from the home screen']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'Advice about AI for product people comes in threads and courses, one corner at a time. It\'s hard to see what you don\'t know, and easy to forget what you read.'],
        ['What I made', 'A study app. One volume covers leading AI products, from the maths under a model to the law around it. A second covers Claude Code, with 777 topics.'],
        ['My part', 'The curriculum, how deep each part should go, and the way it teaches. Claude helped write the guides and wrote the code.'],
        ['Where it is now', 'Live. Most of the product volume is still an outline.'],
      ])),
      ch('What it looks like', screens('library', [
        ['1', 'Two doors', 'One for the product mind, one for the builder. Each shows how far you are.', 'The home screen: Two disciplines, one unfair advantage. A card for the AI Product Leader volume with 954 topics in 17 parts.'],
        ['2', 'A module', 'It says how good to get before you start. For evaluations, very good.', 'Module 4.8, Evaluations: aim for level 4 to 5, a 35-minute master guide, and ten topics to tick.'],
        ['3', 'Answer out loud', 'Two minutes on the clock. Then you tick what you really covered: a claim, a reason, an example, a trade-off.', 'A mock interview question: How would you define success for an AI assistant in a bank? With a timer and four boxes to tick.'],
        ['4', 'The toolkit', 'Review, mock interview, a study plan with dates, and a list of your weakest modules.', 'The toolkit screen listing Review, Mock interview, Study plan and Gap finder.'],
      ])),
      ch('954 books', scene('shelf', '<canvas role="img" aria-label="Bookshelves holding 954 books in 17 colours, one book for each topic"></canvas><div class="read">Touch a book<small>There are 954, one for each topic</small></div>'), p('You can also search all of them on the [skills page](%B%skills/#what-i-m-studying-the-ai-product-leader-curriculum).')),
      ch('Making it stick', p('Reading something once feels like learning. A week later most of it has gone. The app does three things about that.'),
        flow('What happens to a topic you tick', [['1 day', 'First check', '', '#1f5c86'], ['3 days', 'Still there?', '', '#1f6fa8'], ['7 days', 'A week on', '', '#7d3fa0'], ['21 days', 'Three weeks', '', '#d9472f'], ['60 days', 'Two months', '', '#d99100'], ['120 days', 'It\'s yours', '', '#2f9a5f']], 'Each topic comes back six times, with a longer gap every time.'),
        ul('**Speaking beats reading.** The mock interview scores the shape of your answer, because that\'s what falls apart under pressure.', '**Building beats both.** There\'s a board of 73 projects to make.')),
      ch('Choices', table(['I chose', 'Because', 'And the price is'], [
        ['A target level for every module', 'A product leader has to be excellent at evaluations and only decent at linear algebra', '159 judgement calls, and some of them will be wrong'],
        ['You score yourself', 'Judging your own answer is half of the practice', 'You can cheat, but only yourself'],
        ['It works offline', 'Study time turns up in places with no signal', 'Every update has to reach the saved copy'],
      ])),
      ch('What went wrong', slips([
        ['Filling an iPhone screen took three tries', 'Added to the home screen, the app left strips of empty space at the top and bottom.', 'it fills the screen, on the third version in one day.', '24 November 2026', 'ai-product-leader-library 7797484'],
        ['Everybody edited the same page', 'Several Claude helpers were writing guides at once, and all of them updated one index file.', 'each writes a small file of its own, and the index is built from those.', '24 November 2026', 'ai-product-leader-library 98b9f5a'],
      ])),
      ch('What isn\'t done', ul('**The guides are lopsided.** The Claude Code volume has 188. The product volume has one, on evaluations. The other modules have topics and a target, and no guide.', '**It was made for one student**, and that\'s me.')),
      ch('Look inside', links([['Open the library', 'https://pyhrishi.github.io/ai-product-leader-library/', 'Start with module 4.8, Evaluations'], ['The code and the guides', GH + 'ai-product-leader-library', '35 commits']]), tools(['JavaScript', 'JavaScript'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  canopy: {
    title: 'One city, sorted into 64 kinds of day', lead: 'My private guide to Bengaluru. Its assistant can only suggest places that are really on the list.',
    desc: 'Canopy, by Hrishikesh Sarode: a private guide to Bengaluru with 3,189 places in 64 kinds of experience and an AI assistant that can only pick from the list.',
    facts: [['Places', '3,189'], ['Sorted into', '64 kinds, 1,159 small categories'], ['Started', '29 September 2026'], ['Access', 'Private, with a sign-in']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'Ask "what should I do on Sunday?" and every app answers with restaurants. A city has more in it than that.'],
        ['What I made', 'A map of what there is to **do** in Bengaluru, in 64 kinds, and an app that picks from it for the time, the weather and the budget I have.'],
        ['My part', 'The list of 64, the rules for the data, and most of the arguments. Claude Code builds it, and the reason for every big decision is written in a log.'],
        ['Where it is now', 'In use, by me. It holds my own visits and notes, so there\'s no public link. The screens here use an empty account with a made-up home.'],
      ])),
      ch('What it looks like', screens('canopy', [
        ['1', 'Ask for a mood', '"Quiet places for Sunday morning" is a fair question here.', 'Canopy\'s home screen in dark colours: a greeting in Kannada and English, and a box that asks where you would like to go.'],
        ['2', 'When you can\'t decide', 'A surprise, a roulette, or two places head to head.', 'The Discover screen with moods to start from and buttons called Surprise me, Roulette and This or That.'],
        ['3', 'Distance, not streets', 'The rings are kilometres from home. Direction and distance matter more than roads when you\'re only choosing.', 'A round radar-like map with thousands of dots around the centre and rings at 150 and 400 km.'],
        ['4', 'The whole city, in dots', 'One dot for each small category. Blue means there\'s at least one place in it.', 'The taxonomy screen: 1,053 of 1,159 categories have a place, 106 are empty, shown as a grid of dots.'],
      ])),
      ch('Sixty-four treetops', scene('canopy', '<canvas role="img" aria-label="64 treetops seen from above, one for each kind of experience"></canvas>'), p('Each treetop is one kind of day: forts, birds, filter coffee, night skies, craft, live music. The list of kinds came first, before a single place. So an empty category shows me exactly what\'s missing.')),
      ch('An assistant that can\'t invent a café', p('Ask a language model for a quiet café and it may describe a lovely one that doesn\'t exist. Canopy\'s assistant isn\'t given the chance.'),
        flow('What happens to a question', [['Ask', '"Somewhere green, two hours, not crowded"', '', '#1f5c86'], ['Shortlist', 'Ordinary code picks places that fit', '', '#7d3fa0'], ['Choose', 'The model gets that list and must answer with ids from it', '', '#d99100'], ['Check', 'Any id that isn\'t in the atlas is thrown away', '', '#d9472f'], ['Show', 'Real places, with a line on why', '', '#2f9a5f']], 'If nothing fits, it says so.')),
      ch('Decisions, from the log', table(['Decision', 'Why'], [
        ['Include closed places, marked as closed', 'The atlas should be complete. The app decides what to suggest, the data doesn\'t'],
        ['An open model, chosen side by side', 'I compared gpt-oss-120b, Llama 3.3 70B and Mistral Small on the same questions. gpt-oss won, and it\'s free up to a daily limit'],
        ['Shared places and personal notes are kept apart', 'If a friend joins one day, nothing has to be rewritten and nobody sees anyone\'s notes'],
        ['Save on the phone first, send later', 'There\'s no signal at a lot of the good places'],
        ['Traffic only on one place at a time', 'Checking hundreds at once would use up the free allowance in one search'],
      ])),
      ch('What went wrong', slips([
        ['The quick start couldn\'t last', 'The first version was one web page with a small database that stops at 5,000 records. That was the fastest way to begin, and the wrong place to stay.', 'it has its own database, a nightly backup and an app that works offline.', '30 September 2026'],
        ['The list-maker made mistakes', 'I use one Claude to draft lists and another to add them. The first repeats old entries and sometimes gets distances wrong.', 'the second is told to expect that, look things up and report what it corrected.', 'Ongoing'],
      ])),
      ch('What isn\'t done', ul('**106 of the 1,159 categories are still empty.**', '**The gaps are in the fun parts.** Food and the arts are full. Adventure and lifestyle are where most of the empty ones are.')),
      ch('Built with', tools(['JavaScript', 'JavaScript'], ['Supabase', 'Supabase'], ['Cloudflare', 'Cloudflare'], ['OpenStreetMap', 'OpenStreetMap'], ['Claude Code', 'Claude']), note('This one is private, so there\'s no link. I\'m happy to show it on a call.')),
    ],
  },
  /* ------------------------------------------------------------------ */
  summits: {
    title: '1,451 mountains you can turn with a finger', lead: 'An atlas of peaks and treks in 154 countries, on a 3D model of the land they stand on.',
    desc: 'Summits, by Hrishikesh Sarode: an atlas of 1,451 peaks and 187 treks on a 3D relief model, with a path from a first trek to a hard one.',
    facts: [['In it', '1,451 peaks and 187 treks'], ['Built', '28 November to 22 December 2026'], ['Changes', '151 commits'], ['Cost to use', 'Free, with no account']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'A flat map leaves out the one thing that matters about a mountain, which is its height. And a list of treks doesn\'t tell you what to do **after** your first one.'],
        ['What I made', 'A relief model you can turn, with every peak standing where it should, and a ladder of treks where each step is a little harder than the last.'],
        ['My part', 'What counts as worth including, how it looks and how it moves under a thumb. Claude Code writes the code and gathers the data in batches.'],
        ['Where it is now', 'Live, with 1,638 entries. The plan is 5,000.'],
      ])),
      ch('What it looks like', screens('summits', [
        ['1', 'The Himalaya, standing up', 'Turn it, zoom it, tap a peak. Numbers are groups that open as you get closer.', 'A 3D model of the Himalaya and Karakoram with peaks labelled, under the title Summits of the world.'],
        ['2', 'One peak', 'Height, story, how far it is from Bengaluru, and what the climb involves.', 'The page for Mount Everest with a photo, 8,849 metres, and a paragraph from Wikipedia.'],
        ['3', 'Your next steps', 'Mark what you\'ve done, and it suggests what comes next. Each step says what\'s new about it.', 'A ladder of treks: step 1 Annapurna Base Camp at 4,130 metres, step 2 Gaumukh-Tapovan at 4,463 metres.'],
        ['4', 'Classic treks', 'From one-day walks to the 150-day Great Himalaya Trail.', 'A list of classic treks with photos, days, distance and difficulty.'],
      ], PHOTOS)),
      ch('Every peak in a row', scene('peaks', '<canvas role="img" aria-label="A skyline of 1,451 mountain peaks in order of longitude"></canvas><div class="read"></div>'), p('All 1,451, from west to east. The wall in the middle is Asia. Four hundred and four of them are higher than 6,000 metres.'),
        bars('Peaks and treks, by region', [['Himalaya', 404], ['Rest of Asia', 331], ['Alps and Dolomites', 222], ['Karakoram, Central Asia', 197], ['Caucasus, Middle East', 140], ['North America', 110], ['Africa', 80], ['Rest of Europe', 49], ['South America', 43], ['Oceania', 38], ['Polar and islands', 24]], '', 'It leans towards Asia because that\'s where I started. South America is the obvious gap.')),
      ch('How it grew', flow('One region at a time', [['Gather', 'A job collects candidates from Wikipedia', '', '#1f5c86'], ['Choose', 'What belongs, and at which level', '', '#7d3fa0'], ['Shrink', 'Photos down to 10 KB in lists, 40 KB on a page', '', '#d99100'], ['Trace', 'Trek routes checked against real heights', '', '#d9472f'], ['Publish', 'The model grows to cover the region', '', '#2f9a5f']]),
        p('It opened with 756 entries on the first day. The Indian Himalaya came next, then the Karakoram, Central Asia, the Caucasus, Japan and the Alps.')),
      ch('Choices', table(['I chose', 'Because', 'And the price is'], [
        ['Relief instead of a flat map', 'Height is the point', 'It\'s heavier, so it loads after the words'],
        ['Volcanoes and great single rocks are in', 'People climb them for the same reasons', 'It isn\'t a strict list of mountains'],
        ['A long trail is one entry, plus its famous parts', 'Otherwise one trail would fill the list', 'Some good sections are easy to miss'],
        ['The ladder changes one thing at a time', '"Your first time above 4,000 m" is a real step. "Hard" isn\'t', 'It can feel slow if you\'re very fit'],
      ])),
      ch('What went wrong', slips([
        ['The mountain ate the page', 'The 3D model took every swipe. If your thumb landed on it, you couldn\'t scroll past.', 'one finger up or down scrolls the page, sideways turns the model, and two fingers zoom.', '28 November 2026', 'summit-atlas 90a92c3'],
        ['Photos came in 2 MB parcels', 'To show one peak, the app had to download a whole pack of pictures.', 'each photo is its own small file.', '28 November 2026', 'summit-atlas 72282b3'],
        ['Treks looked harder than they are', 'Height data is bumpy. Add up every tiny bump and a gentle valley becomes a huge climb.', 'small wobbles are ignored, so the climb you see is closer to the one you walk.', '28 November 2026', 'summit-atlas 9fcd758'],
        ['The old version wouldn\'t leave', 'After an update, the app on the home screen could keep opening an old copy.', 'it checks every time it opens and swaps itself once.', '28 November 2026', 'summit-atlas 11bf2ca'],
      ])),
      ch('What isn\'t done', ul('**It isn\'t a safety tool.** Routes and seasons are a starting point. Ask a local guide.', '**South America has 43 entries.** It should have many more.', '**I don\'t know how many people use it.** It has no visitor counter.')),
      ch('Look inside', links([['Open Summits', 'https://pyhrishi.github.io/summit-atlas/', 'Turn the model with one finger'], ['The code and the data', GH + 'summit-atlas', '151 commits']]), tools(['JavaScript', 'JavaScript'], ['Three.js', 'Three.js'], ['GitHub Actions', 'GitHub Actions'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  cinematheque: {
    title: '2,500 films, sorted by what they\'re about', lead: '250 small genres with ten films in each. No film is allowed to appear twice.',
    desc: 'Cinematheque, by Hrishikesh Sarode: 2,500 films in 250 genres sorted by idea, where no film appears twice.',
    facts: [['Films', '2,500'], ['Genres', '250, in ten territories'], ['Rule', 'No film appears twice'], ['Cost to use', 'Free, with no account']],
    chapters: [
      ch('In short', brief([
        ['The problem', '"Drama" says nothing about a film. So the evening starts with forty minutes of scrolling.'],
        ['What I made', 'A map of films by **idea**. "Siege of the Incumbent" is one of the genres: ten films about challengers grinding down someone who already won.'],
        ['My part', 'The territories, the rule and the taste. Claude helped me fill 250 lists and wrote the code.'],
        ['Where it is now', 'Live, and open to anyone. What you mark as watched stays yours.'],
      ])),
      ch('What it looks like', screens('cinematheque', [
        ['1', 'Tonight', 'One film, and a question to hold while you watch it.', 'The Tonight screen: Air, 2023, by Ben Affleck. Watch it through Siege of the Incumbent. Who held the real leverage, and when did you first notice?'],
        ['2', 'A genre', 'Ten films, each with one line on why it belongs here.', 'Genre 17, Siege of the Incumbent, listing Pirates of Silicon Valley, Ford v Ferrari, Air and Erin Brockovich.'],
        ['3', 'The constellation', 'Every film is a star. Watching one lights it.', 'A ring of small shapes on a dark field, grouped into ten territories from Power to Influence.'],
        ['4', 'The lab', 'Paths, double features, and a page of your blind spots.', 'The Lab screen with cards for Paths, Collide, Constellation, Blind spots and Year in review.'],
      ])),
      ch('One frame for every film', scene('films', '<canvas role="img" aria-label="2,500 film frames lit by a moving projector beam"></canvas>')),
      ch('What one strict rule does', p('A famous film fits everywhere. Without the rule, the same forty titles would fill every list. With it, each film has one place, so every choice becomes a question: is this really the best example of **that** idea?'),
        table(['Siege of the Incumbent', 'Why it\'s there'], [['Pirates of Silicon Valley', 'Two upstarts get past IBM, then turn on each other'], ['Ford v Ferrari', 'A company attacks a racing family, using its engineers'], ['Air', 'A brand that\'s behind bets everything on one player'], ['Erin Brockovich', 'One person wears down a utility with paperwork'], ['Downloaded', 'Napster against the music business. It loses, and also wins']], 'Five of the ten.'),
        p('There\'s a second layer. When two films in different territories share a director, a hidden thread joins them, and it shows up only after you\'ve seen both. There are 471.')),
      ch('Choices', table(['I chose', 'Because', 'And the price is'], [
        ['Posters drawn by code', 'No studio artwork to borrow, and nothing to download', 'You won\'t recognise a film by its poster'],
        ['Keep the first design', 'I tried a complete redesign and it was worse, so I went back and only deepened the colours', 'The redesign went in the bin'],
        ['A web app, not an iPhone app', 'The native version was a lot of work for one icon', 'It has to be added to the home screen by hand'],
      ])),
      ch('What isn\'t done', ul('**The sorting is an opinion.** Plenty of films could sit in three places.', '**It doesn\'t know where a film is streaming.** That changes every month, and I\'d rather say nothing than be wrong.')),
      ch('Look inside', links([['Open Cinematheque', 'https://cinematheque-fawn.vercel.app/', 'Start with Tonight, then the Lab']]), tools(['JavaScript', 'JavaScript'], ['Claude Code', 'Claude'], ['Vercel', 'Vercel'])),
    ],
  },
  /* ------------------------------------------------------------------ */
  'great-atlas': {
    title: 'About 18,000 places on Earth, and where I stopped', lead: 'My world list, on one globe. Making it bigger was easy. Knowing when to stop took longer.',
    desc: 'The Great Atlas, by Hrishikesh Sarode: about 18,000 places on one globe, how the list grew, and why it stopped growing.',
    facts: [['Places', 'About 18,000'], ['Started', '26 November 2026'], ['Changes', '110 commits'], ['Access', 'Private, with a sign-in']],
    chapters: [
      ch('In short', brief([
        ['The problem', 'I wanted one honest list of what\'s worth seeing in the world, on all my devices, with a way to ask "where next?"'],
        ['What I made', 'A globe you can spin, with the list under it. It keeps trips and a journal, shows flying time, and carries government travel advice.'],
        ['My part', 'What it should do and when it\'s right. Claude Code writes the code.'],
        ['Where it is now', 'In use, by me. The list sits behind a sign-in. The screens below are from its first week, when it had 10,000 places.'],
      ])),
      ch('What it looks like', screens('great-atlas', [
        ['1', 'The globe', 'Brighter places have more to see. Tap a country to go in.', 'A dark globe covered in glowing dots, titled 10,000 places to see on Earth.'],
        ['2', 'The list', 'Best first. The bars show the good months.', 'A list for India: Taj Mahal, Varanasi Ghats and Golden Temple, each marked Legendary.'],
        ['3', 'One place', 'When to go, what kind of place it is, and more like it.', 'A card for Hampi: boulder-strewn ruins of the Vijayanagara empire, best from October to February.'],
        ['4', 'Every country', '227 countries and territories, with how many places each has.', 'A list of Asian countries with their number of places. India has 735 and China 392.'],
      ], 'From the version of 26 November 2026.')),
      ch('Spin it', scene('globe', '<canvas role="img" aria-label="A globe of dots. Drag to spin it."></canvas><p class="hint">Drag it. The red dots are 1,451 summits.</p>')),
      ch('Knowing when to stop', bars('Places in the list', [['The first idea', 5000], ['26 November', 10000], ['Then', 15000], ['Now', 18000, '#d9472f']], '', 'Rounded.'),
        p('The plan was a lakh, which is 100,000. I stopped at about 18,000. Past a point, more places make a list worse, because each new one pushes a good one further down the screen.'),
        p('So the work changed. It stopped being about adding and became about choosing: a daily pick, a stack of cards to swipe, comparing two places side by side, and asking a question in plain words.')),
      ch('What went wrong', slips([
        ['Scroll for long enough and it crashed', 'The page kept every card it had ever shown. After a few thousand, the phone gave up.', 'it keeps about 450 cards and quietly forgets the rest.', '11 December 2026'],
        ['The fix made it stutter', 'Removing cards from the top made the list jump under your thumb.', 'an invisible spacer holds the place of the cards that are gone.', '11 December 2026'],
        ['The same waterfall, twice', 'In a list this long, some places were in it twice under different spellings.', 'names, sources and locations are compared together before two entries become one.', '22 December 2026'],
      ])),
      ch('What isn\'t done', ul('**Travel advice changes daily.** It shows what governments have published, and you should still check before booking.', '**It was made for one traveller**, and that\'s me.')),
      ch('Built with', tools(['JavaScript', 'JavaScript'], ['D3', 'D3'], ['Firebase', 'Firebase'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages']), note('This one is private, so there\'s no link. I\'m happy to show it on a call.')),
    ],
  },
};

/* ---------- the page that lists them ---------- */
const card = (D, id, line) => { const q = D.projects.find((x) => x.id === id), [c, w, on] = LOOK[id], s = PROJECTS[id]; return `<li class="pj" id="${id}" style="--c:${c};--w:${w};--on:${on}"><a href="%B%projects/${id}/"><span class="win${id === 'csr' ? ' lap' : ''}"><img src="%B%shots/${id === 'csr' ? 'csr-1' : `${id}-${id === 'radius' ? 4 : 1}`}.webp" width="${id === 'csr' ? 1440 : 390}" height="${id === 'csr' ? 900 : 844}" alt="" loading="lazy" decoding="async"></span><span class="tx"><b>${esc(q.name)}</b><em>${esc(s.title)}</em><i>${esc(line)}</i></span></a></li>`; };
const list = (D, rows) => `<ul class="pjs">${rows.map(([id, line]) => card(D, id, line)).join('')}</ul>`;
export const projects = (D) => ({
  title: 'Eight things I\'ve built', lead: 'Each has its own page: the problem, real screens, the choices, what went wrong and what still isn\'t done.',
  desc: 'Eight projects by Hrishikesh Sarode, each on its own page with real screens, choices, mistakes and links: an AI report writer, a day-trip planner, an atlas of India and more.', c: '#b23a24', sign: 'The street',
  chapters: [
    ch('If you have five minutes', p('Start with these three. The first is closest to my work.'), list(D, [['csr', 'For how I think about trusting AI'], ['radius', 'For turning messy data into one clear answer'], ['india', 'For quality at a large size']])),
    ch('The other five', list(D, [['library', 'What I study, and how I make it stick'], ['canopy', 'An assistant that can\'t make things up'], ['summits', '3D that behaves under a thumb'], ['cinematheque', 'What one strict rule can do'], ['great-atlas', 'A lesson in stopping']])),
    ch('Who does what', p('I make these in my own time. I decide what each one is for, write the rules, choose the design and test it on my phone. Claude Code writes the code.'), p('The history of the public ones is open, so you can check any story on these pages against the change that fixed it.')),
    ch('This website', p('A small city drawn live with code: no 3D models, no pictures of buildings, no libraries for the 3D. The five buildings are my five jobs, and the clock shows the real time in Bengaluru.'), table(['Part', 'How'], [['The city', 'WebGL 2, written by hand. One sun, one shadow map, and every person and coin drawn as a simple shape'], ['Old phones', 'If a phone can\'t keep up, it draws fewer pixels. If it can\'t draw at all, you get a photograph of the city'], ['No motion, please', 'If your phone asks for less movement, the city holds still and still answers your taps'], ['Speed', 'Everything you read is plain HTML. The city arrives after the words'], ['Privacy', 'No trackers and no cookies']]), tools(['WebGL', 'WebGL'], ['esbuild', 'esbuild'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
  ],
});
