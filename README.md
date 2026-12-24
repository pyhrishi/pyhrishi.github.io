# pyhrishi.github.io

My résumé, as a small city you can play with. Live at https://pyhrishi.github.io/

## Changing what it says

The short version of everything comes from one file: [`content/resume.json`](content/resume.json).
The long version, the pages that open from it, is in [`content/pages/`](content/pages/).
Edit either on GitHub and commit. A workflow rebuilds the pages, the one-page résumé and its PDF in a couple of minutes.

- **New job:** add an entry at the top of `roles`. It also needs a building (`src/city/world.js`), a camera view (`SHOTS` in `src/city/index.js`) and a control (`ACTS` in `build.mjs`).
- **New number:** add a row to `board`, then its explanation to `EX` and `CATCH` in `content/pages/more.mjs`. The build stops and tells you if you forget.
- **New skill:** add a pair to a group in `skills`: the skill, then where you used it. The heading counts them for you. Add its meaning to `MORE` and its usual mistake to `TRAP` in `content/pages/more.mjs`. A group marked `"study": true` is shown as something I'm learning and is left out of the count and the résumé.
- **New project:** add an entry to `projects`, a `shop()` line in `build.mjs`, and its page in `content/pages/projects.mjs` (`PROJECTS`, `LOOK` and `WALK`), with screenshots in `shots/`. Give it a `repo` and it shows when that repo was last updated.

### The detail pages

| Page | Where its words are |
| --- | --- |
| `work/bidgely/`, `work/zintlr/` | `content/pages/work-a.mjs` |
| `work/zigram/`, `work/datahash/`, `work/medianet/` | `content/pages/work-b.mjs` |
| "Follow one payment" and the other walk-throughs | `content/pages/trails.mjs` |
| `numbers/`, `method/`, `skills/` | `content/pages/more.mjs` |
| `projects/` and one page for each project | `content/pages/projects.mjs`, screenshots in `shots/` |
| The 50 ways to use the site | `content/pages/ways.mjs` (the build stops if there aren't fifty) |
| The 954-topic study map | `data/atlas.json` |

The pages show pictures first. The one line on show above each picture is in `content/leads.mjs`, the drawings are in `content/scenes.mjs`, and which chapter gets which drawing is `PICS` in `content/kit.mjs`. Every other paragraph goes under "Read the rest" by itself.
The icons in the step-by-step lists, and the few words beside each, are in `content/steps.mjs`, under the list's own title. The build stops if a list has more steps than icons.
The "Follow one…" stories are in `content/pages/trails.mjs`: `s` is the line on show and `x` the full step. Their drawings are in `content/stories.mjs`, one for each step, in the same order.
The page that joins the platforms is `content/pages/platforms.mjs`: `FOUR` is the four cards and `FLOORS` the building whose floors open. The two cards after the tea stall on the home page are in `build.mjs`, under `id="start"`.
The ten skills in the lit windows are `topSkills` in `content/resume.json`: the skill, its drawing, and a proof of a few words.

`content/kit.mjs` has the building blocks: flows, tables, bars, cards, tool lists, walk-throughs. `**bold**`, `[links](https://…)` and `` `code` `` work inside any text.

## What is live

- The light in the city and the clock tower, which follow the time in Bengaluru
- When each project was last updated, read from the GitHub API in your browser
- Transactions counted at Fraud Fighter's average daily rate (20 lakh a day)

## How it's made

No framework, no 3D library and no trackers.

- `src/city/world.js` builds every building, tree and lamp from numbers.
- `src/city/life.js` moves the traffic, the metro, the people and the five job scenes.
- `src/city/draw.js` is the WebGL2 renderer: one sun with real shadows, and a sky for every hour.
- `src/city/zintlr.js`, `zigram.js`, `datahash.js` and `medianet.js` are the playable buildings. The sums behind them are in `payments.js`, `signals.js` and `auction.js`.
- `src/pages.js` runs the walk-throughs and the small experiments on the detail pages.
- `src/scenes/` holds the lift, the flap board, the street and the shop windows, loaded just before you reach them.

- `src/comfort/` is everything that makes the site easier to use. `core.js` has the gestures, shortcuts and captions, `prefs.js` keeps each visitor's choices on their own device, `read.js` helps on long pages, and `sheets.js` and `listen.js` load only when asked for.

Rules the site keeps to: every gesture also has a button, single-key shortcuts can be switched off, swipes step aside when the page is zoomed in, and it works at 175% text on a 320-pixel phone.

If a phone struggles, the city draws fewer pixels. With no graphics chip or with reduced motion on, it shows still views instead.

    npm install
    npm run build            # writes index.html, resume/, llms.txt, sitemap
    python3 tools/scenes.py  # photographs each building for the detail pages (add names to redo only those)
    python3 tools/render.py  # redraws the stills, share image, icon and PDF (needs Playwright, Pillow and CHROME set)

Fonts: Baloo Tamma 2, Schibsted Grotesk and Atkinson Hyperlegible for the clearer letters, all under the SIL Open Font License.
Tool logos: [Simple Icons](https://simpleicons.org). Company and university logos belong to their owners and are here only to say where I worked and studied.
