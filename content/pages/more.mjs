// The pages behind the numbers, the way of working, the skills and the projects.
import { p, ul, h, ch, fig, flow, table, nums, terms, links, tools, code, cards, bars, note, lab, icon, md, esc, slug, picture, rest } from '../kit.mjs';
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
  ['150+', 'datahash', 'live integrations', 'Connections in daily use between a shop\'s systems and an ad platform.', 'Each one signs in, translates, checks consent, scrambles personal details, removes doubles and keeps watch. A shared platform did those jobs once, for all of them.', 'dots:150'],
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
const one = ([v, at, t, what, how, pic]) => `<article class="big" id="${slug(at + '-' + t)}" style="--c:${INK[at]}"><h3><b class="num">${v.replace('-', '−')}</b>${esc(t)}</h3><div><p>${md(what)}</p>${Array.isArray(pic) ? bars(t, [[pic[0], pic[1], '#9fb6ba'], [pic[2], pic[3], INK[at]]]) : pic === 'blink' ? lab('blink', '<p>Tap to flash the light for exactly 80 ms, then compare it with a blink.</p>') : pic === 'rate' ? lab('rate', '<p>Payments since you opened this page, at that rate:</p>') : pic === 'people' ? '' : `<canvas class="dots-c" data-n="${pic.split(':')[1]}" data-c="${INK[at]}" role="img" aria-label="${pic.split(':')[1]} dots"></canvas>`}${rest(`<p><b>${/^[-+]/.test(v) ? 'How it moved' : 'Why it matters'}.</b> ${md(how)}</p><p><b>The catch to look for.</b> ${md(CATCH[EX.findIndex((e) => e[1] === at && e[2] === t)])}</p>`, /^[-+]/.test(v) ? 'How, and the catch' : 'Why, and the catch')}<a class="from" href="%B%work/${at}/"><img src="%B%logos/${at}.webp" width="32" height="32" alt="" loading="lazy">The ${PLACE[at]} story</a></div></article>`;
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
      note('At Datahash, a GPT-based workflow did the first draft and cut spec time by 40%. People still did the thinking.')),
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
const where = (t) => { const k = Object.keys(WORK).find((n) => t.includes(n)); return k ? `<a href="%B%work/${WORK[k]}/">${k}</a>` : t.includes('Canopy') ? '<a href="%B%projects/canopy/">Canopy</a>' : ''; };
export const skills = (D, PIC = Object.fromEntries(D.topSkills.map(([n, k]) => [n, k]))) => ({
  title: 'Skills, where I used them, and what I\'m studying', lead: 'Forty skills: what each one means, where it was put to work, and the usual way to get it wrong. After that, the tools, and the 17-part curriculum I study from.',
  desc: 'Forty product, AI, data, business and systems skills with proof, plus a searchable 954-topic AI product leader curriculum.', c: '#1f5c86', sign: 'The tower',
  chapters: [
    ...D.skills.filter((s) => !s.study).map((s) => ch(s.name, `<ul class="skills">${s.items.map(([n, t]) => `<li id="${slug(n)}">${PIC[n] ? picture(PIC[n]) : ''}<b>${esc(n)}</b><p>${esc(MORE[n] || '')}</p><p class="at">${esc(t)}${where(t) ? `. See ${where(t)}` : ''}</p>${rest(`<p class="trap">${esc(TRAP[n])}</p>`, 'Easy to get wrong')}</li>`).join('')}</ul>`)),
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
        ['Evaluations and guardrails', '[Alert triage at Zigram](%B%work/zigram/#ai-that-sorts-people-who-decide), [CSR Copilot\'s number checks](%B%projects/csr/)'],
        ['Retrieval and knowledge systems', '[Canopy](%B%projects/canopy/)'],
        ['APIs, identity and data', '[150+ integrations at Datahash](%B%work/datahash/#what-a-connector-really-does)'],
        ['Observability and performance', '[Tracing at Media.net](%B%work/medianet/#finding-the-missing-25)'],
        ['Pricing and go-to-market', '[Bhoomi at Zintlr](%B%work/zintlr/#bhoomi-a-crm-for-people-who-sell-property)'],
        ['Regulation and governance', '[Reporting and audit logs at Zigram](%B%work/zigram/#proof-for-the-auditor)'],
      ])),
    ch('Education', `<div class="edu"><img src="%B%logos/mumbai.webp" width="96" height="96" alt="Mumbai University crest" loading="lazy"><div><h3>${esc(D.education[0].degree)}</h3><p>${esc(D.education[0].school)}<br>${esc(D.education[0].dates)}</p></div></div>`),
  ],
});
