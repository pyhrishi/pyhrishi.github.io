# pyhrishi.github.io

My résumé, as something you can run. Live at https://pyhrishi.github.io/

## Changing what it says

Everything on the site comes from one file: [`content/resume.json`](content/resume.json).
Edit it on GitHub and commit. A workflow rebuilds the page, the one-page résumé and its PDF in a couple of minutes.

- **New job:** add an entry at the top of `roles`. `paint` is what goes on the road, `hour` sets the light (0 to 24, or `"storm"`), and each role needs a matching scene in `SCENES` in `build.mjs`.
- **New number:** add a row to `board`.
- **New skill:** add a pair to a group in `skills`: the skill, then where you used it. The heading counts them for you.
- **New project:** add an entry to `projects`. Give it a `repo` and it shows when that repo was last updated.

## What is live

- The sky, which follows the time of day in Bengaluru
- The day counter at my current job
- When each project was last updated, read from the GitHub API in your browser
- Transactions counted at Fraud Fighter's average daily rate (20 lakh a day)
- Your lap time

## The start

The blue car is Fraud Fighter. It always leaves 0.080 s after the lights go out, which is how long that engine takes to check a transaction. You leave when you tap. Both cars follow the same acceleration curve, so the gap you see is your reaction time.

## How it's made

No framework and no trackers. The road is one WebGL2 shader (`src/track.js`) and scrolling moves its camera. Everything else is canvas, SVG and CSS in `src/scenes/`, loaded just before you reach it, and the map and skyline draw from the data in my India Travel Atlas and Summits apps.

    npm install
    npm run build            # writes index.html, resume/, llms.txt, sitemap
    python3 tools/render.py  # redraws the stills, share image, icon and PDF (needs Playwright, Pillow and CHROME set)

Fonts: Anybody and Schibsted Grotesk, both under the SIL Open Font License.
