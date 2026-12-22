# pyhrishi.github.io

My résumé, as something you can run. Live at https://pyhrishi.github.io/

## Changing what it says

Everything on the site comes from one file: [`content/resume.json`](content/resume.json).
Edit it on GitHub and commit. A workflow rebuilds the page, the one-page résumé and its PDF in a couple of minutes.

- **New job:** add an entry at the top of `roles`. Each role needs a matching demo in `DEMOS` in `build.mjs`.
- **New project:** add an entry to `projects`. Give it a `repo` and it shows when that repo was last updated.

## What is live

- The day counter at my current job
- When each project was last updated, read from the GitHub API in your browser
- Transactions counted at Fraud Fighter's average daily rate (20 lakh a day)
- Your lap time

## How it's made

No framework and no trackers. The hero is a single WebGL2 shader (`src/track.js`), the demos are canvas and CSS (`src/demos.js`), and the map and skyline draw from the data in my India Travel Atlas and Summits apps.

    npm install
    npm run build            # writes index.html, resume/, llms.txt, sitemap
    python3 tools/render.py  # redraws the stills, share image, icon and PDF (needs Playwright, Pillow and CHROME set)

Fonts: Anybody and Schibsted Grotesk, both under the SIL Open Font License.
