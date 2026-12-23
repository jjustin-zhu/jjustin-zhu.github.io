# Justin Zhu · Personal portfolio

GitHub Pages serves the static files in the root. Existing game URLs stay stable.

## Update the site

- Edit project data in `assets/catalog.mjs`. The first three entries appear on Home. Supply a matching illustration in `assets/art.mjs`.
- Edit page composition and shared navigation in `scripts/build.mjs`, styles in `assets/site.css`, and interactions in `assets/filter.js` or `assets/ridge.js`.
- Each game lives in its own root HTML file. Load `assets/return.js` with defer to provide isolated return links. Keep the three original game paths.
- Run `node scripts/build.mjs` and commit the generated Home, Projects and Games pages with the source. Preview with `python3 -m http.server 8000`.

## Site gate

Use Node 22 and Chrome. Install the test runner with `npm install --no-save --ignore-scripts playwright-core@1.51.1`. Set CHROME_PATH if using a custom Chrome executable. Run `node scripts/gate.mjs`.

The gate verifies generated output, IDs, existing routes, local links and fragments, browser errors, filters, the landscape button, game startup and both return paths at 390 and 1280 pixels. Extend the smoke checks for each new game. External links are checked for HTTPS only.

For enforced merges, require the Site gate status on main through repository rules. A workflow alone reports results and cannot restrict direct pushes.

## Color Station

The game in `station.html` uses a locally hosted copy of Three.js 0.160.1 (see `station/THREE-LICENSE.txt`). The browser needs WebGL. The rules and deterministic level generator live in `station/rules.js`, rendering in `station/scene.js`, and persistence and input in `station/play.js`. Run `node scripts/station-test.mjs` for the 100-level solution replay. The browser gate also checks a hinted dispatch and undo. Keep the level seeds stable for saved replays.
