// The pages behind the numbers, the way of working, the skills and the projects.
import { p, ul, h, ch, fig, flow, table, nums, terms, links, tools, code, cards, bars, note, lab, icon, md, esc, slug } from '../kit.mjs';
import { clinic } from './trails.mjs';

/* ---------- every number, explained ---------- */
const EX = [
  ['-85%', 'zintlr', 'time to onboard a client', 'How long it took a new client to go from signed to working.', 'Records used to be typed in and chased by email. On Zinbit they arrived already matched, filled with up to 400 facts and checked, so most of the typing disappeared.', ['Before', 100, 'After', 15]],
  ['-80%', 'datahash', 'support tickets', 'How many questions developers and marketers had to ask us.', 'One set of instructions was wrong for almost everybody. I split onboarding into five paths, one for each role, and rebuilt the documentation to match. Eight in ten questions stopped needing to be asked.', ['Before', 100, 'After', 20]],
  ['-60%', 'medianet', 'wait for reports', 'The time between "can you pull this for me?" and having the answer.', 'Manual pulls became automated queries and pages with filters. People looked things up themselves, so the queue went away.', ['Before', 100, 'After', 40]],
  ['-40%', 'datahash', 'time writing specs', 'From a rough idea to a spec an engineer can build from.', 'A GPT-based workflow wrote the first structured draft for front end, back end and API. People spent their time on the decisions and the edge cases.', ['Before', 100, 'After', 60]],
  ['-35%', 'zintlr', 'time to answer a sales lead', 'From "I\'m interested" to a person replying.', 'In property, the first builder to call back usually gets the visit. Bhoomi gave each enquiry an owner straight away.', ['Before', 100, 'After', 65]],
  ['-30%', 'zigram', 'fraud review work', 'Hours a client\'s team spent reading alerts.', 'AI did the first read: gathered the evidence, summarised it and put the urgent ones first. A person still decided every case.', ['Before', 100, 'After', 70]],
  ['-25%', 'medianet', 'loading time', 'How long a page and its ad took to appear.', 'Tracing showed which steps were holding everything up, and the fixes went into the code.', ['Before', 100, 'After', 75]],
  ['+50%', 'zintlr', 'release pace', 'How quickly finished work reached customers.', 'We built with Claude Code, and prototypes answered questions that used to wait for meetings.', ['Before', 100, 'After', 150]],
  ['+50%', 'datahash', 'speed at which developers got going', 'From signing up to sending the first real event.', 'Each role got its own short path instead of the whole manual.', ['Before', 100, 'After', 150]],
  ['+25%', 'datahash', 'onboarding completion', 'How many people who started setting up got to the end.', 'Fewer steps that didn\'t apply to them, so fewer reasons to give up.', ['Before', 100, 'After', 125]],
  ['80 ms', 'zigram', 'to check a payment', 'The time to decide pass, review or block.', 'Everything has to happen before the money moves. A blink takes roughly 300 ms, so this is over well before you could notice it.', 'blink'],
  ['20 lakh', 'zigram', 'payments a day', 'That is 2 million.', 'Spread evenly it is about 23 every second, day and night, with no lunch break. Real traffic isn\'t even, so the busy hour is much worse than that.', 'rate'],
  ['20,000+', 'datahash', 'clients on one platform', 'Businesses whose data the platform looked after.', 'At that size nobody can watch each one. It is the reason for the detector that spots when a single client\'s match rate slips.', 'dots:20000'],
  ['90+', 'datahash', 'live integrations', 'Connections in daily use between a shop\'s systems and an ad platform.', 'Each one signs in, translates, checks consent, scrambles personal details, removes doubles and keeps watch. A shared platform did those jobs once, for all of them.', 'dots:90'],
  ['500+', 'zintlr', 'corporate accounts in one view', 'Companies a bank\'s relationship managers look after.', 'The point wasn\'t to show 500 things. It was to show the five worth calling today, with the reason.', 'dots:500'],
  ['400', 'zintlr', 'dimensions per record', 'Facts the platform could add to a company\'s name.', 'Matched on the company\'s registration number, then filled and checked.', 'dots:400'],
  ['14', 'zintlr', 'people on the team', 'Three in product, seven engineers, one designer and three in QA.', 'I led the three product people directly and worked alongside the rest.', 'people'],
];
// what would make each number less good than it looks
const CATCH = [
  'Quick is no use if people leave afterwards. Of those onboarded, 60% stayed.',
  'Fewer tickets can mean people gave up quietly. Onboarding completion rose by 25% with the same rebuild, so they hadn\'t.',
  'When everyone can run a report, two people can run it differently. Shared definitions have to come first.',
  'A quick draft can hide a shallow one. The time saved belongs in the edge cases.',
  'A fast reply that says nothing doesn\'t count. The visit booked afterwards is the better test.',
  'Less reading can mean more misses. So you also check a sample of what was ranked low.',
  'An average can improve while the oldest phones stay slow. Look at the slow end as well as the middle.',
  'Shipping more often can just mean breaking more often. Count the releases that had to be undone.',
  'A test message isn\'t a customer. What counts is the first real one.',
  'Cutting questions from a form moves this too, if you don\'t mind missing the answers later.',
  'One number hides the queue. The slowest payment in a hundred matters more than the typical one.',
  'A daily total says nothing about the worst minute, and the worst minute is when systems fail.',
  'Clients aren\'t all one size. A few big ones can carry most of the data.',
  'A long list can include ones nobody uses. This counts only the live ones.',
  'A longer list isn\'t the win. If it doesn\'t change who gets called, it is only a list.',
  'Nobody needs 400 facts at once. The skill is in which five to show first.',
  'Headcount isn\'t output. It is here so you can judge the size of the job.',
];
export const ANCHOR = (at, v) => { const e = EX.find((x) => x[1] === at && x[0] === v); if (!e) throw new Error(`No explanation for ${v} at ${at}`); return slug(at + '-' + e[2]); };
const PLACE = { zintlr: 'Zintlr', zigram: 'Zigram', datahash: 'Datahash', medianet: 'Media.net' }, INK = { zintlr: '#14715a', zigram: '#1f5c86', datahash: '#8a4a14', medianet: '#b23a24' };
const one = ([v, at, t, what, how, pic]) => `<article class="big" id="${slug(at + '-' + t)}" style="--c:${INK[at]}"><h3><b class="num">${v.replace('-', '−')}</b>${esc(t)}</h3><div><p><b>What it is.</b> ${md(what)}</p><p><b>${/^[-+]/.test(v) ? 'How it moved' : 'Why it matters'}.</b> ${md(how)}</p><p><b>The catch to look for.</b> ${md(CATCH[EX.findIndex((e) => e[1] === at && e[2] === t)])}</p>${Array.isArray(pic) ? bars(t, [[pic[0], pic[1], '#9fb6ba'], [pic[2], pic[3], INK[at]]]) : pic === 'blink' ? lab('blink', '<p>Tap to flash the light for exactly 80 ms, then compare it with a blink.</p>') : pic === 'rate' ? lab('rate', '<p>Payments since you opened this page, at that rate:</p>') : pic === 'people' ? '' : `<canvas class="dots-c" data-n="${pic.split(':')[1]}" data-c="${INK[at]}" role="img" aria-label="${pic.split(':')[1]} dots"></canvas>`}<a class="from" href="%B%work/${at}/"><img src="%B%logos/${at}.webp" width="32" height="32" alt="" loading="lazy">The ${PLACE[at]} story</a></div></article>`;
export const numbers = () => ({
  title: 'Seventeen numbers, explained', lead: 'What each one measures, how it moved, what it looks like, and the catch. Percentages are drawn with "before" set to 100, because the change is the honest part to compare.',
  desc: 'Every number on Hrishikesh Sarode\'s résumé, with what it measures, how it moved and a picture of it.', c: '#10303a', sign: 'The numbers',
  chapters: [
    ch('Time taken out', EX.slice(0, 7).map(one).join('')), ch('Speed gained', EX.slice(7, 10).map(one).join('')), ch('Scale', EX.slice(10).map(one).join('')),
    ch('How to read them', p('A percentage without a starting point can hide a lot. These are the questions I\'d ask about anybody\'s numbers, including mine.'), ul('**Compared with what?** Before and after the same change, for the same kind of customer.', '**Who did it?** All of these were team results. I say what my part was on each company\'s page.', '**What got worse?** Going faster can mean breaking more. I like to see the number that would have moved if we\'d cheated.', '**Is it still true?** They were true when I left. I can\'t see the dashboards any more.')),
  ],
});

/* ---------- how I work ---------- */
export const method = () => ({
  title: 'How I work, with examples you can steal', lead: 'Five stops, always in this order, usually more than once round. Each has what I do, what comes out of it, and an example.',
  desc: 'Hrishikesh Sarode\'s way of building products in five steps, with example queries, failure tables, prototypes, evals and metric trees.', c: '#7d3fa0', sign: 'The line',
  chapters: [
    ch('Find where the time goes', p('Before I ask people what they want, I look at what they do and where it stops. Somewhere a person or a packet is waiting.'),
      flow('First week on anything new', [['Sit with someone', 'Watch the real task, start to finish', '', '#1f5c86'], ['Read the funnel', 'Where do people leave?', '', '#d99100'], ['Read the logs', 'Where does the system stand still?', '', '#d9472f'], ['Name one wait', 'The one worth removing first', '', '#2f9a5f']]),
      code('SQL', `-- Where do people give up?
select step,
       count(distinct user_id)                                   as reached,
       round(100.0 * count(distinct user_id)
             / first_value(count(distinct user_id))
               over (order by min(step_order)), 1)               as pct_of_start,
       percentile_cont(0.5) within group (order by seconds_here) as typical_wait
from   onboarding_events
group  by step
order  by min(step_order)`, 'An example. The last column is the one people forget. A step nobody leaves can still be the one that wastes their afternoon.'),
      note('At Media.net, this is how a quarter of the loading time came out.')),
    ch('Write down what can break', p('Then the spec. Mine are short on the happy path, because everyone agrees about that, and long on everything else.'),
      table(['Always in the spec', 'The question it answers'], [['The problem, in one sentence', 'Would the customer nod?'], ['Not doing', 'What will people assume we are building?'], ['States', 'What do you see when it is empty, loading, half done, failed, or not yours to open?'], ['Races', 'What if two people do this at once?'], ['Timeouts', 'How long do we wait, and what do we show meanwhile?'], ['Access', 'Who must never see this?'], ['The number', 'What moves if it works, and what might move if we fool ourselves?'], ['The way back', 'How do we switch it off at 2 am?']]),
      note('At Datahash, a GPT-based workflow did the first draft and cut spec time by 40%. The table above is what people still had to think about.')),
    ch('Build one you can click', p('A spec describes a product. A prototype lets someone be annoyed by it, which is much more useful. I build mine in Claude Code, with real words and realistic data, and put them in front of people before a sprint is spent.'),
      flow('A prototype in an afternoon', [['One screen', 'The moment that has to work', '', '#7d3fa0'], ['Real words', 'Their terms, their data shape', '', '#d99100'], ['Break it', 'Empty, slow and wrong, on purpose', '', '#d9472f'], ['Hand it over', 'And stay quiet', '', '#1f5c86'], ['Throw most away', 'Keep what survived', '', '#2f9a5f']]),
      p('This website was made that way, and so were the [projects](%B%projects/).'), note('At Zintlr, working out what a client needed went from weeks to days.')),
    ch('Keep a person in the loop', p('AI sorts and drafts. People decide. How close the person sits depends on what a mistake costs and whether you can undo it.'),
      table(['If a mistake is', 'Then the AI', 'And the person'], [['Cheap and easy to undo', 'Does it', 'Can see what it did'], ['Annoying', 'Does it, and says so', 'Can undo it in one tap'], ['Costly', 'Prepares it', 'Approves it'], ['Somebody\'s money, health or job', 'Brings the evidence', 'Decides, and it is logged']]),
      h('How I check an AI feature before it ships'), flow('Evals, in order', [['Collect', 'Real cases, plus nasty ones', '50 to start', '#1f5c86'], ['Read them', 'By hand, and name the ways it fails', 'The step people skip', '#d9472f'], ['Write graders', 'Exact checks first, a judging model last', '', '#d99100'], ['Set the bar', 'What must never happen, and what may sometimes', '', '#7d3fa0'], ['Run it on every change', 'Like any other test', '', '#2f9a5f']]),
      note('At Zigram, this split cut review work by 30% with people still making every call.')),
    ch('Measure, then go again', p('Shipping is the middle. I pick the number before we build, along with the one that tells on us if we cheat.'),
      table(['If the goal is', 'I watch', 'And the one that catches cheating'], [['Get people started', 'Time to the first useful result', 'How many are still here in week four'], ['Fewer support tickets', 'Tickets per active customer', 'People leaving without asking'], ['Faster answers', 'p95, not the average', 'Mistakes per thousand'], ['Better AI', 'Share of drafts accepted unchanged', 'Drafts corrected later']]),
      note('At Datahash, onboarding completion rose by 25%. If the number hasn\'t moved, it isn\'t finished.')),
    ch('All five stops, once', p('It is easier to see on a small problem. This one is about a waiting room.'), clinic),
    ch('What I need from a team', cards([['Engineers early', 'In the first conversation, not the handover. They know which half is cheap.', '#1f5c86'], ['Design with real data', 'The longest name in the database, not "John Smith"', '#d9472f'], ['One place for decisions', 'What we chose, and what we turned down', '#d99100'], ['Disagreement', 'In the room, before it ships, with evidence', '#2f9a5f']])),
  ],
});

/* ---------- skills ---------- */
const WORK = { Zintlr: 'zintlr', Zigram: 'zigram', Datahash: 'datahash', 'Media.net': 'medianet' };
const MORE = {
  Roadmaps: 'Deciding the order of things, and defending what comes last.', PRDs: 'The document everyone builds from. Mine spend most of their words on what can go wrong.', 'Onboarding and activation': 'The road from signing up to the first moment it was worth it.', Prioritisation: 'Choosing with evidence: what waits, what hurts, what it costs.', 'Forward-deployed work': 'Building beside the client, at their desk, with their data.', 'User research': 'Watching before asking. People are better at showing than telling.', Prototyping: 'A working thing people can click, before a sprint is spent on it.', 'Competitive analysis': 'What rivals do well, and why their customers stay.',
  'Fraud detection': 'Rules for what is always wrong, models for what adds up, people for what is unclear.', 'Human in the loop': 'Putting the person where a mistake costs the most.', RAG: 'Letting a model look things up in sources you trust before it answers.', 'LLM evals': 'Tests for software that never answers the same way twice.', 'AI voice calling': 'Hearing, thinking, acting and speaking, inside a second.', 'Scoring models': 'Turning many signals into one order, with the reasons shown.', 'Agents and MCP': 'Models that use tools, and the standard plug they use.', 'Vector databases': 'Finding things by meaning instead of by matching words.',
  SQL: 'Asking the data yourself, so you can ask the second question.', 'Funnel metrics': 'Seeing where people leave, step by step.', 'Distributed tracing': 'Following one request through every system it touches.', 'Runtime telemetry': 'What the live system says about itself.', 'Anomaly detection': 'Noticing when something stops behaving like itself.', Dashboards: 'Answers people can get without asking you.', 'Root cause analysis': 'Not stopping at the first explanation.', 'Data enrichment': 'Filling in what is already known, so nobody has to type it.',
  'Go-to-market': 'Who it is for, how they hear about it, and why they\'d switch.', B2B2B: 'Two customers in a row, and both have to win.', 'Pricing and packaging': 'Charging along whatever grows when the customer does.', 'Customer segmentation': 'Choosing who to disappoint.', Positioning: 'One sentence a buyer can repeat to their boss.', 'P&L forecasting': 'What it earns, what it costs, and when those cross.', 'Sales enablement': 'The story, the demo and the honest answer to "why not them?"', Compliance: 'Turning a rulebook into something a system can do.',
  'APIs and connectors': 'How systems shake hands, and what happens when one lets go.', 'Event pipelines': 'Moving millions of small facts without losing or doubling any.', 'Real-time bidding': 'An auction for one view of one page, over in about a second.', 'Server-side tracking': 'Telling ad platforms about a sale from the server, with consent.', 'Config-driven UI': 'Describing screens instead of drawing them.', 'Access and audit logs': 'Who may see what, and proof of who did.', 'Reading code': 'Enough to ask engineers better questions and to prototype for real.', 'QA and releases': 'Making shipping boring.',
};
// the usual mistake with each one
const TRAP = {
  'Roadmaps': 'A list of features with dates isn\'t one. It should say what changes, and for whom.',
  'PRDs': 'Leaving out what you are not building. People will assume it.',
  'Onboarding and activation': 'Counting sign-ups. Nobody ever got value from signing up.',
  'Prioritisation': 'Letting the loudest customer stand in for the typical one.',
  'Forward-deployed work': 'Building something only that one client could ever use.',
  'User research': 'Asking "would you use this?" People are kind, so they say yes.',
  'Prototyping': 'Falling in love with it. It is there to be thrown away.',
  'Competitive analysis': 'Comparing lists of features instead of asking why people switched.',
  'Fraud detection': 'Celebrating the fraud you caught without counting the honest people you stopped.',
  'Human in the loop': 'Someone who approves four hundred things a day isn\'t really checking any of them.',
  'RAG': 'Blaming the model when the search brought back the wrong page.',
  'LLM evals': 'Scoring answers before anyone has read a hundred of them.',
  'AI voice calling': 'Making it clever before making it quick.',
  'Scoring models': 'A score with no reason beside it. Nobody acts on one.',
  'Agents and MCP': 'Giving an agent every tool you have. Fewer, clearer ones work better.',
  'Vector databases': 'Expecting one to find an exact code or name. Plain search is better at that.',
  'SQL': 'A join that quietly counts some rows twice.',
  'Funnel metrics': 'Fixing the step with the biggest drop, when it was the one before that confused them.',
  'Distributed tracing': 'Shortening the longest bar when nothing was waiting for it.',
  'Runtime telemetry': 'Watching the average. The pain is in the slowest one in a hundred.',
  'Anomaly detection': 'One threshold for everybody, when each customer has their own normal.',
  'Dashboards': 'Twenty charts and no answer. Start from the question.',
  'Root cause analysis': '"Human error" is where to start asking, not where to stop.',
  'Data enrichment': 'Filling a gap with a confident wrong fact. Blank is better.',
  'Go-to-market': 'Launching to everyone at once, so it is for nobody in particular.',
  'B2B2B': 'Pleasing the company that pays and forgetting the people who use it.',
  'Pricing and packaging': 'Naming plans after what you built, not the job they do.',
  'Customer segmentation': 'Grouping by size when the real difference is how they work.',
  'Positioning': 'Claiming to be better at everything. Pick one thing.',
  'P&L forecasting': 'Forgetting that an AI feature costs money every time it is used.',
  'Sales enablement': 'A forty-slide deck. A good demo and three honest answers go further.',
  'Compliance': 'Leaving it to the end, when it means rebuilding.',
  'APIs and connectors': 'Assuming the other side will answer. Plan for the day it doesn\'t.',
  'Event pipelines': 'Trying again without a way to spot the same event twice.',
  'Real-time bidding': 'Waiting for one more bid while the reader leaves.',
  'Server-side tracking': 'Treating it as a way round consent. It isn\'t one.',
  'Config-driven UI': 'A file so flexible that it turns into a programming language.',
  'Access and audit logs': 'Hiding a button and calling it security. Check on the server.',
  'Reading code': 'Thinking it makes you the engineer.',
  'QA and releases': 'A release nobody can undo at 2 am.',
};
const where = (t) => { const k = Object.keys(WORK).find((n) => t.includes(n)); return k ? `<a href="%B%work/${WORK[k]}/">${k}</a>` : t.includes('Canopy') ? '<a href="%B%projects/#canopy">Canopy</a>' : ''; };
export const skills = (D) => ({
  title: 'Skills, where I used them, and what I\'m studying', lead: 'Forty skills: what each one means, where it was put to work, and the usual way to get it wrong. After that, the tools, and the 17-part curriculum I study from.',
  desc: 'Forty product, AI, data, business and systems skills with proof, plus a searchable 954-topic AI product leader curriculum.', c: '#1f5c86', sign: 'The tower',
  chapters: [
    ...D.skills.filter((s) => !s.study).map((s) => ch(s.name, `<ul class="skills">${s.items.map(([n, t]) => `<li id="${slug(n)}"><b>${esc(n)}</b><p>${esc(MORE[n] || '')}</p><p class="at">${esc(t)}${where(t) ? `. See ${where(t)}` : ''}</p><p class="trap"><b>Easy to get wrong.</b> ${esc(TRAP[n])}</p></li>`).join('')}</ul>`)),
    ch('The tools', p('What I\'ve used at work or on my own projects.'),
      h('AI'), tools(['Claude Code', 'Claude'], ['MCP', 'Model Context Protocol'], ['LangGraph', 'LangGraph'], ['PydanticAI', 'Pydantic'], 'Pinecone', ['Milvus', 'Milvus'], 'Antigravity'),
      h('Data'), tools(['SQL', 'PostgreSQL'], ['Apache Hive', 'Apache Hive'], ['Google Cloud', 'Google Cloud'], ['Tag Manager, server side', 'Google Tag Manager'], ['Firebase', 'Firebase']),
      h('Advertising'), tools('Prebid', ['Meta Conversions API', 'Meta'], ['Snap Conversions API', 'Snapchat'], ['Google Ads', 'Google Ads']),
      h('Making things'), tools(['Python', 'Python'], ['TypeScript', 'TypeScript'], ['React', 'React'], ['Node.js', 'Node.js'], ['Go', 'Go'], ['GitHub', 'GitHub'], ['Vercel', 'Vercel'], ['Figma', 'Figma'], ['Zapier', 'Zapier'], ['Notion', 'Notion']),
      note('To be clear about code: I read it, and I build prototypes with AI. I don\'t pretend to be your next engineer.')),
    ch('What I\'m studying: the AI product leader curriculum', p('I built this for myself: **17 parts, 159 modules and 954 topics**, from the maths under a model to the law around it. It isn\'t a list of things I\'ve mastered. It is the map I\'m working through outside work, and I read it in [a study app I built for it](https://pyhrishi.github.io/ai-product-leader-library/).'),
      table(['Level', 'What it means'], [['1. Aware', 'I recognise the word'], ['2. Conversant', 'I can explain it simply to an executive'], ['3. Decision-capable', 'I can make the trade-off and defend it in front of engineers'], ['4. Authoritative', 'I could teach it'], ['5. Frontier', 'I\'d be adding something new']], 'The aim is level 3 almost everywhere and level 4 in a few chosen places.'),
      lab('atlas', '<h3>The study map</h3><p>Pick a part, or search all 954 topics.</p>'),
      h('Where work and study already meet'), table(['Part of the curriculum', 'Where I\'ve done it for real'], [
        ['Applied AI engineering: agents, tool use, voice', '[AI voice calling at Zintlr](%B%work/zintlr/#ai-that-makes-the-phone-call), [agent orchestration at Zigram](%B%work/zigram/#building-with-agents)'],
        ['Evaluations and guardrails', '[Alert triage at Zigram](%B%work/zigram/#ai-that-sorts-people-who-decide), [CSR Copilot\'s number checks](%B%projects/#csr)'],
        ['Retrieval and knowledge systems', '[Canopy](%B%projects/#canopy)'],
        ['APIs, identity and data', '[90+ integrations at Datahash](%B%work/datahash/#what-a-connector-really-does)'],
        ['Observability and performance', '[Tracing at Media.net](%B%work/medianet/#finding-the-missing-25)'],
        ['Pricing and go-to-market', '[Bhoomi at Zintlr](%B%work/zintlr/#bhoomi-a-crm-for-people-who-sell-property)'],
        ['Regulation and governance', '[Reporting and audit logs at Zigram](%B%work/zigram/#proof-for-the-auditor)'],
      ])),
    ch('Education', `<div class="edu"><img src="%B%logos/mumbai.webp" width="96" height="96" alt="Mumbai University crest" loading="lazy"><div><h3>${esc(D.education[0].degree)}</h3><p>${esc(D.education[0].school)}<br>${esc(D.education[0].dates)}</p></div></div>`),
  ],
});

/* ---------- projects ---------- */
const proj = (D, id) => D.projects.find((x) => x.id === id);
const item = (D, id, facts, view, ...body) => { const q = proj(D, id); return { title: q.name, id, html: `<p class="big-lead">${esc(q.text)}</p>${view}<dl class="facts pf">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${md(b)}</dd></div>`).join('')}</dl>${body.join('')}<div class="acts">${q.url ? `<a class="btn" href="${q.url}" target="_blank" rel="noopener">Open ${esc(q.name)}</a>` : ''}${q.repo && !q.private ? `<a class="btn line" href="https://github.com/${D.githubUser}/${q.repo}" target="_blank" rel="noopener">See the code</a>` : ''}</div>${q.private ? note('This one is private and needs a sign-in, so there is no link.') : ''}` }; };
const scene = (kind, inner) => `<div class="stage-c" data-scene="built.${kind}">${inner}</div>`;
export const projects = (D) => ({
  title: 'Things I\'ve built, and how they work', lead: 'Made in my own time with Claude Code, mostly because I love maps and lists. The pictures are live, so touch them.',
  desc: 'Eight projects by Hrishikesh Sarode, from an atlas of India to an AI writer that checks its own numbers, each explained.', c: '#b23a24', sign: 'The street',
  chapters: [
    item(D, 'india', [['Places', '5,383'], ['Covers', 'All 36 states and union territories'], ['Works on', 'Any phone, from the home screen like an app']], scene('india', '<canvas role="img" aria-label="The shape of India, drawn only with 5,383 dots"></canvas><div class="read">Touch a dot<small>to see what\'s there</small></div>'),
      p('I wanted one honest answer to "where next?" for every state in India, including the ones guidebooks give two pages. It began as a hundred places per state, then two hundred, then as many as deserved to be there.'), h('What was hard'), ul('**Being right.** A list this long is only useful if you can trust it, so the entries were reworked from real sources that can be checked.', '**Being useful on a phone.** A map with five thousand pins is unusable in one hand. Lists, filters and search do most of the work, and the map answers the last question.', '**The names.** One place can have three spellings, so search had to forgive people.')),
    item(D, 'summits', [['Peaks', '1,451'], ['Treks', '187'], ['Shown on', 'A 3D relief model you can turn']], scene('peaks', '<canvas role="img" aria-label="A skyline of 1,451 mountain peaks in order of longitude"></canvas><div class="read"></div>'),
      p('An atlas for people who look at a mountain and want to know its name. The first version used a flat map, and it felt wrong: mountains are about height. So the centre of it became a relief model you can turn with a finger.'), h('What was hard'), ul('**Drawing the whole world\'s mountains quickly** on an ordinary phone.', '**Deciding what counts.** Volcanoes and great single rocks are in. A long trail is one entry, plus its famous stretches.')),
    item(D, 'radius', [['Reach', '0 to 300 km from wherever you are'], ['Account', 'None needed'], ['Data', '[OpenStreetMap](https://www.openstreetmap.org/) and other open sources']], scene('radar', '<canvas role="img" aria-label="A radar centred on a city, with every place within reach"></canvas><input type="range" min="10" max="300" step="5" value="150" aria-label="Distance in kilometres"><div class="ctl row" role="group" aria-label="Centre on"><button class="chip" type="button" aria-pressed="true">Bengaluru</button><button class="chip" type="button" aria-pressed="false">Pune</button><button class="chip" type="button" aria-pressed="false">Delhi</button><button class="chip" type="button" aria-pressed="false">Kolkata</button></div><p class="within" id="within"></p><div class="read">Touch a dot</div>'),
      p('It is Saturday, you have a car and one day. Radius looks at everything within reach and doesn\'t stop at a list. It works out which places belong **together**.'), h('Why distance alone is the wrong answer'), p('Two places 10 km and 15 km away sound close. If they are in opposite directions, that isn\'t a trip, it is a lot of driving. So Radius groups places by how near they are to **each other**, then chains them: after this one, what is next?'), flow('From a point on a map to a day out', [['Scan', 'Everything worth doing in the circle', '', '#1f5c86'], ['Group', 'Pockets of places near each other', '', '#d99100'], ['Chain', 'An order that doesn\'t double back', '', '#d9472f'], ['Fit', 'To the hours you really have', '', '#2f9a5f']])),
    item(D, 'cinematheque', [['Films', '2,500'], ['Genres', '250'], ['Rule', 'No film appears twice']], scene('films', '<canvas role="img" aria-label="2,500 film frames lit by a moving projector beam"></canvas>'),
      p('Streaming services have about fifteen genres, which is why every evening starts with forty minutes of scrolling. This has 250 small ones, in ten territories, with ten films in each.'), p('The rule that no film may appear twice is what makes it good. It forces a choice: is this film really the best example of **that** idea, or just a famous one?')),
    item(D, 'csr', [['Kind', 'A working prototype'], ['Users', 'People who write clinical trial reports'], ['Data', 'Entirely fictional']], scene('check', '<div class="paper"><p class="draft" aria-hidden="true"></p><table class="src"><tbody><tr><td>Patients randomised</td><td class="num">600</td></tr><tr><td>Received a dose</td><td class="num">597</td></tr></tbody></table><p class="verdict" aria-live="off">Drafting</p></div><div class="ctl row"><button class="chip" type="button">Write it again</button></div>'),
      p('After a clinical trial, somebody writes a report that can run to hundreds of pages. A language model can draft it in minutes. It can also write "598" where the table says "597", in a perfectly confident sentence.'), p('So this one never trusts itself. Every number it drafts is traced back to the cell it came from, and if the two disagree it stops and shows you both.'), flow('How a sentence earns its place', [['Draft', 'From the study\'s own tables', '', '#7d3fa0'], ['Trace', 'Tie each number to its source cell', '', '#1f5c86'], ['Compare', 'Do they match exactly?', '', '#d99100'], ['Flag', 'If not, show both and stop', '', '#d9472f'], ['A person signs', 'With the evidence one tap away', '', '#2f9a5f']]), p('It began as a product case study, so there is also a full PRD and technical design behind it.')),
    item(D, 'canopy', [['Covers', 'Bengaluru'], ['Sorted into', '64 kinds of experience'], ['Under it', 'A language model, checked by retrieval']], scene('canopy', '<canvas role="img" aria-label="64 treetops seen from above, one for each kind of experience"></canvas>'),
      p('My guide to the city I live in. Not only where to eat, but 64 different kinds of thing to do. A model helps write it, and **retrieval** checks each place against real sources before it is allowed in.')),
    item(D, 'great-atlas', [['Places', 'About 18,000'], ['Shown on', 'One globe'], ['Synced', 'Across my phone and tablet']], scene('globe', '<canvas role="img" aria-label="A globe of dots. Drag to spin it."></canvas><p class="hint">Drag it. The red dots are 1,451 summits.</p>'),
      p('The world version. It grew from 5,000 places to 10,000 to about 18,000. I had planned to go to a lakh, and then stopped, because past a point more places make a list worse. It keeps trips, a journal, and flying time from Bengaluru.')),
    item(D, 'library', [['Parts', '17'], ['Modules', '159'], ['Topics', '954'], ['Works on', 'A phone, from the home screen']], scene('shelf', '<canvas role="img" aria-label="Bookshelves holding 954 books in 17 colours, one book for each topic"></canvas><div class="read">Touch a book<small>There are 954, one for each topic</small></div>'),
      p('I couldn\'t find one map of everything an AI product leader should understand, so I made one. It runs from the maths under a model to the law around it, with product craft in the middle.'), h('What was hard'), ul('**Deciding what to leave out.** Every module has an honest target level. Most only need to be good enough to make a decision with.', '**Making it stick.** Reading once isn\'t learning, so it brings topics back for review and asks questions.'), p('You can search all 954 topics on the [skills page](%B%skills/#what-i-m-studying-the-ai-product-leader-curriculum).')),
    ch('This website', p('A small city drawn live with code: no 3D models, no pictures of buildings, no libraries for the 3D. The five buildings are my five jobs, and the clock shows the real time in Bengaluru.'), table(['Part', 'How'], [['The city', 'WebGL 2, written by hand. One sun, one shadow map, and every person and coin drawn as a simple shape'], ['Old phones', 'If a phone can\'t keep up, it draws fewer pixels. If it can\'t draw at all, you get a photograph of the city'], ['No motion, please', 'If your phone asks for less movement, the city holds still and still answers your taps'], ['Speed', 'Everything you read is plain HTML. The city arrives after the words'], ['Privacy', 'No trackers and no cookies']]), tools(['WebGL', 'WebGL'], ['esbuild', 'esbuild'], ['Claude Code', 'Claude'], ['GitHub Pages', 'GitHub Pages'])),
  ],
});
