# Apple Orchard - starter prototype

A static, dependency-free HTML/CSS/JavaScript game. No build step, accounts, external libraries, or back end.

## Deploy with GitHub Pages

1. Extract this ZIP. Upload the contents of the `apple-orchard` folder (not the folder itself) into the root of your repository. Keep the `js` and `assets` directories intact.
2. In repository Settings > Pages, choose Deploy from a branch, select your branch (usually main), and select / (root). Save.
3. Open the published Pages URL. Click the square fullscreen icon to enter fullscreen; Esc exits.
4. To test locally, serve the directory using VS Code Live Server or `python -m http.server 8000`, then open http://localhost:8000. Double-clicking index.html may not work because ES modules require HTTP.

## Baseline behavior

Home displays a tree and progress. Switch to Pick apples, click all ten apples, and scroll to find the rest. Apples fall and disappear. After six seconds without progress a visual hint points to an apple, directs scrolling, or identifies the tab to click. Return Home to see the bare-of-fruit tree and pile of apples. Progress persists on the same browser profile via localStorage. Start over clears this game's progress only. No personal information is collected. Basket, naming and cooking are intentionally not implemented yet. The decorative browser arrows and address bar are not interactive.

## Artwork specifications

| File | Canvas | Format | Notes |
|---|---|---|---|
| assets/tree.svg | 800 x 1200 | SVG (or transparent PNG/WebP) | Full tree with leaves, no apples, transparent background. Canopy fills most of the top 75%; trunk ends close to bottom. Same image used on Home and Pick apples. |
| assets/apple.svg | 128 x 128 | SVG (or transparent PNG/WebP) | One whole red apple with stem and leaf, centered, minimal transparent margin. Used in tabs, tree, pile and progress indicator. |

The placeholder SVG artwork is included. To use PNG, either edit the `assets/tree.svg` and `assets/apple.svg` references in index.html, js/home.js and js/harvest.js to point to the new filenames, or provide actual SVG files with the same names. Do not just rename a PNG to .svg. Keep artwork in the same aspect ratios. All sizes are logical artwork dimensions; higher-resolution PNGs (e.g. 1600 x 2400) work if needed. Keep transparent backgrounds and consistent crop. CSS generates the hills, sky and sun, so no background asset is required yet.

Apple locations live in js/state.js as percentages of the tree image's width and height, measured from the top left. Change x and y to place apples on your own branches. For example x: 34, y: 12 corresponds to (272,144) on an 800 x 1200 canvas. Spread apples vertically so scrolling is required on student devices. Both Home and Harvest use the same coordinates.

## Code map

- index.html: persistent simulated browser and activity sections
- styles.css: layout, browser styling, scenery, apple fall animation, hints
- js/game.js: startup, integration, reset and fullscreen
- js/state.js: apple positions, progress, persistence
- js/tabs.js: selecting tabs and updating visible pages
- js/hints.js: reusable inactivity timer and visual pointer
- js/home.js: orchard tree and apple pile
- js/harvest.js: harvest interactions, scrolling, activity hints

To adjust hint timing, change the 6000 milliseconds in js/game.js. To add the basket activity, add a new tab and matching tabpanel to index.html, a basket.js module, and additional state fields. The current tab module discovers tab buttons automatically; game.js will need to route hints for the new activity and update the address label as desired. If you change the state format, migrate or version the localStorage key.

## Suggested classroom checks

Test on the smallest/slowest school Chromebook. Confirm trackpad scrolling, click target size, browser fullscreen permissions, filter access to the deployed URL, and how students understand the hint labels. The game is not a formal assessment: keyboard activation is allowed and does not verify physical mouse use.
