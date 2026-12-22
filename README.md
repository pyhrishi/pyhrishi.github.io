# pyhrishi.github.io

My résumé, as a small city you can play with. Live at https://pyhrishi.github.io/

## Changing what it says

Everything on the site comes from one file: [`content/resume.json`](content/resume.json).
Edit it on GitHub and commit. A workflow rebuilds the page, the one-page résumé and its PDF in a couple of minutes.

- **New job:** add an entry at the top of `roles`. It also needs a building (`src/city/world.js`), a camera view (`SHOTS` in `src/city/index.js`) and a control (`ACTS` in `build.mjs`).
- **New number:** add a row to `board`.
- **New skill:** add a pair to a group in `skills`: the skill, then where you used it. The heading counts them for you.
- **New project:** add an entry to `projects`, then a `shop()` line in `build.mjs`. Give it a `repo` and it shows when that repo was last updated.

## What is live

- The light in the city and the clock tower, which follow the time in Bengaluru
- When each project was last updated, read from the GitHub API in your browser
- Transactions counted at Fraud Fighter's average daily rate (20 lakh a day)

## How it's made

No framework, no 3D library and no trackers.

- `src/city/world.js` builds every building, tree and lamp from numbers.
- `src/city/life.js` moves the traffic, the metro, the people and the five job scenes.
- `src/city/draw.js` is the WebGL2 renderer: one sun with real shadows, and a sky for every hour.
- `src/scenes/` holds the lift, the flap board, the street and the shop windows, loaded just before you reach them.

If a phone struggles, the city draws fewer pixels. With no graphics chip or with reduced motion on, it shows still views instead.

    npm install
    npm run build            # writes index.html, resume/, llms.txt, sitemap
    python3 tools/render.py  # redraws the stills, share image, icon and PDF (needs Playwright, Pillow and CHROME set)

Fonts: Baloo Tamma 2 and Schibsted Grotesk, both under the SIL Open Font License.
