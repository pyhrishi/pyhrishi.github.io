// The four platforms, on one page: what they share, how the AI in them is kept in check, and what changes when a customer runs one.
import { p, ch, flow, table, nums, links, cards, md, esc, picture, lead } from '../kit.mjs';
import { scene, pen } from '../scenes.mjs';
import { stepIcon } from '../steps.mjs';
const NAME = { datahash: 'Datahash', zigram: 'Zigram', zintlr: 'Zintlr', bidgely: 'Bidgely' };
const logo = (id, n, alt = '') => `<img src="%B%logos/${id}.webp" width="${n}" height="${n}" alt="${alt}" loading="lazy">`;

// id, drawing, the platform, who depends on it, what I owned, its size
const FOUR = [
  ['datahash', 'plugs', 'Connectors', 'Shops, agencies and their developers', 'The platform end to end, from the connectors to the docs.', '150+ live integrations'],
  ['zigram', 'fraud', 'Fraud Fighter', 'Banks, and the people who review their alerts', 'Roadmap and architecture, from a blank page to the first enterprise release.', '20 lakh payments a day'],
  ['zintlr', 'b2b2b', 'Zinbit', 'Financial firms such as Jio BlackRock, and their own customers', 'The platform, its launch and its onboarding.', '400 facts on a record'],
  ['bidgely', 'meter', 'UtilityAI Pro', 'Power utilities', 'Product manager since 21 December 2026.', 'No results of mine yet'],
];
const fours = `<ul class="fours">${FOUR.map(([id, pic, n, who, own, size]) => `<li><a href="%B%work/${id}/">${scene(pic)}<span class="co">${logo(id, 30)}${NAME[id]}</span><b>${esc(n)}</b><span>${esc(who)}</span><em>${esc(size)}</em><small>${esc(own)}</small></a></li>`).join('')}</ul>`;

// the floors, from the roof down: icon, colour, name, one line, and where I built it
const FLOORS = [
  ['hammer', '#7d3fa0', 'Room to build', 'So people get going without asking', [['datahash', 'I rebuilt the docs, the SDKs and the API references into five paths, one for each role. Developers got going 50% faster, and support tickets fell by 80%.']]],
  ['dashboard', '#d99100', 'A health check', 'Is it well, and who isn\'t?', [['zigram', 'The slowest payments, the traffic and the error budget went straight into the engineering backlog.'], ['datahash', 'A detector compared each of about 20,000 clients with its own past, and said which field had gone missing.']]],
  ['padlock', '#14715a', 'Locks and records', 'Who may, and who did', [['zigram', 'Access by role, an audit log nobody can edit, and a reason beside every score.'], ['datahash', 'Consent was checked and personal details were scrambled before anything left.']]],
  ['prompt', '#1f5c86', 'Rules and models', 'Each kept to what it\'s good at', [['zigram', 'Rules and a model decide inside 80 milliseconds. A language model comes afterwards, to help the person reviewing.'], ['zintlr', 'More than 500 corporate accounts were scored for a bank\'s relationship managers, with the reason beside each score.']]],
  ['merge', '#d9472f', 'One clean record', 'The same thing, counted once', [['zintlr', 'Zinbit matched each company, added up to 400 facts, and kept the fresher source when two disagreed.'], ['datahash', 'A sale reported twice was counted once.']]],
  ['plug', '#8a4a14', 'A way in', 'Everyone\'s data, whatever its shape', [['datahash', 'More than 150 live integrations. A short file describes a new connector, so building one went from days to hours.']]],
];
const { C, r, l, person } = pen;
const roof = `<svg class="roof" viewBox="0 0 640 96" aria-hidden="true">${person(92, 96, C.red, C.skin, .96)}${person(136, 96, C.blue, C.skin2, .96)}${person(330, 96, C.violet, C.skin, .96)}${r(180, 62, 66, 34, C.green, 4)}${r(252, 62, 66, 34, C.coral, 4)}${r(216, 26, 66, 34, C.sun, 4)}${[[190, 72], [214, 72], [262, 72], [286, 72], [226, 36], [250, 36]].map(([x, y]) => r(x, y, 14, 12, '#ffe9a8', 2)).join('')}${r(560, 0, 14, 96, C.ink, 2)}${r(384, 8, 214, 10, C.ink, 4)}${r(578, 16, 26, 24, C.gold, 3)}${l('M420 18v18', C.ink, 4)}${r(388, 36, 66, 34, C.violet, 4)}${r(398, 46, 14, 12, '#ffe9a8', 2)}${r(424, 46, 14, 12, '#ffe9a8', 2)}</svg>`;
const tower = `<div class="plat">${roof}<ol aria-label="Six floors, from the roof down">${FLOORS.map(([ic, col, n, t, who]) => `<li style="--c:${col}"><details><summary>${stepIcon(ic, col)}<span class="n"><b>${esc(n)}</b><small>${esc(t)}</small></span><span class="who">${who.map(([id]) => logo(id, 32, NAME[id])).join('')}</span></summary><div>${who.map(([id, x]) => `<p><b>${NAME[id]}</b>${md(x)}</p>`).join('')}</div></details></li>`).join('')}</ol></div>`;

export const platforms = () => ({
  title: 'I build the part other people build on.', lead: 'Connectors for ad data, fraud checks for banks, company records for other firms\' customers, and now AI models for power utilities. My last four jobs were four platforms, and they have a lot in common.',
  desc: 'Four platforms in four jobs: connectors, real-time fraud checks, company data and AI for utilities. What Hrishikesh Sarode built in each, and what they share.', c: '#3d4a9a', sign: 'The platforms', when: '2024 to now',
  chapters: [
    ch('Four platforms, side by side', p('Each one does a job once, so that many others don\'t have to do it themselves.'), fours),
    ch('Six floors they share', lead('Take the roof off any of them and you find the same floors. Tap one to see where I built it.'), tower, p('Bidgely isn\'t on the tower yet. I joined on 21 December 2026, and I\'ll add it when I\'ve built something there.')),
    ch('How much freedom the AI gets', lead('AI starts low and earns each step up. A person stays above it.'), picture('ladder'),
      flow('How much the AI may do', [['Find', 'It looks things up', '', '#1f5c86'], ['Suggest', 'It offers, and a person chooses', '', '#7d3fa0'], ['Draft', 'It writes, and a person reviews every sentence', '', '#d99100'], ['Assemble', 'It puts the whole thing together, and a person reviews the exceptions', '', '#d9472f']], 'The four levels from [CSR Copilot](%B%projects/csr/), a prototype with invented data.'),
      p('In CSR Copilot, every section of a report starts at Suggest or Draft. To move up, it needs three studies in a row at the required quality, and a written reason.', 'I also set a second AI to attack the rules. Every trick it found is now a test that runs on each change.', 'At Zigram, AI gathered, summarised and ranked each alert, and never decided one. A wrong ranking costs someone a minute. A wrong decision costs someone their account.')),
    ch('When it runs in someone else\'s building', lead('At Zintlr the platform ran on the client\'s own servers. UtilityAI Pro runs in the utility\'s own cloud. Either way, I can\'t walk in and look.'), picture('away'),
      table(['', 'In our cloud', 'In theirs'], [['A fix is live', 'When we ship it', 'When they install it'], ['Something breaks', 'We open the logs', 'They read us the error message, so it has to be a good one'], ['Versions out there', 'One', 'As many as there are customers'], ['Their data', 'Comes to us', 'Stays with them']], 'How this kind of software works in general.')),
    ch('Three choices that shaped them', p('Tap one for the reason.'),
      cards([['Describe the screen, don\'t draw it', '**Datahash.** Every connector needed a setup screen, and each one was built by hand. We described them in a short file instead, and one piece of code drew them all. A new screen went from days to hours, and fixing one confusing message fixed it everywhere.', '#8a4a14'], ['AI sorts, a person decides', '**Zigram.** The AI does the first read of every alert and puts the urgent ones first. It stops there on purpose. Client review work fell by 30%, and a person still made every call.', '#1f5c86'], ['Compare each client with its own past', '**Datahash.** A fixed alarm misses the client that slips from 95% to 80%, and goes off for the one that always sits at 55%. So the detector learns what is normal for each client.', '#7d3fa0']])),
    ch('How I know it\'s working', p('A platform is working when people get going without asking you.'),
      nums([['+50%', 'speed at which developers got going', 'Datahash. From signing up to the first real event.'], ['-80%', 'support tickets', 'Datahash. Most questions stopped needing to be asked.'], ['-85%', 'time to onboard a client', 'Zintlr. Records arrived filled in and checked.'], ['150+', 'live integrations', 'Datahash. Connections in daily use, not just listed.'], ['80 ms', 'to check a payment', 'Zigram. Decided before the money moves.']])),
    ch('Read the full stories', links([['Datahash', '%B%work/datahash/', 'The connectors, one sale followed end to end'], ['Zigram', '%B%work/zigram/', 'Fraud Fighter, one payment followed end to end'], ['Zintlr', '%B%work/zintlr/', 'Zinbit, and running on the client\'s servers'], ['Bidgely', '%B%work/bidgely/', 'What UtilityAI Pro is, and what makes it hard'], ['CSR Copilot', '%B%projects/csr/', 'An AI that isn\'t allowed to write a number']])),
  ],
});
