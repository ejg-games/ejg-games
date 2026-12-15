# Apple Orchard - version 0.2

Static HTML/CSS/JavaScript. No build step, account, external library or back end.

## Deploy or update

Extract the ZIP and replace the contents of your existing GitHub Pages repository with the contents of the apple-orchard folder. Preserve js/ and assets/. Existing tree.svg and apple.svg can be kept if you already replaced the artwork; preserve your custom APPLES coordinates in js/state.js as well. GitHub Pages needs no configuration changes. Refresh your published page and use Start over to test the fresh flow. For local development, serve the folder using VS Code Live Server or python -m http.server 8000.

## Student flow

1. Home opens with the name form and illustrated checklist. Type a first name or nickname, then OK (or Enter). The name row receives a check and Pick apples opens as an inactive tab.
2. Click the tab (or its checklist row), scroll and click all ten apples. The count is large and a completion screen appears. A green check and close X appear in the completed tab.
3. Click Home (or close the active completed tab, which returns to Home). Only then does Fill basket open, inactive. The harvest row is checked. Closing a completed tab does not reset it; click the completed checklist row to reopen it.
4. Drag all ten apples into the basket. The basket has a forgiving drop zone. Keyboard activation is an accessibility alternative. Return Home to see all three checks and the filled basket.
5. Start over resets all game progress and the name. The name form can also be reopened by clicking the name checklist row. Orchard-name capitalization and cooking are not implemented yet.

Hints appear after six seconds without progress and pulse continuously at a slow rate until progress occurs. Reduced-motion preference disables pulsing and retains the static hint. No rapid strobe. Adjust the 6000 ms in js/game.js and animation timing in styles.css. The browser address bar and navigation arrows remain decorative. Fullscreen is subject to browser permissions.

The name is held in sessionStorage (same browser tab, including refresh), not sent to any server. Other progress and opened/closed tab state use localStorage. A new browser session may request a name again while retaining orchard progress. Start over before a new student uses the same browser profile. Existing v1 harvest progress is migrated if no v2 save exists. To start a completely fresh test, click Start over.

## Art assets

| File | Canvas | Notes |
|---|---|---|
| assets/tree.svg | 800 x 1200 | Transparent, no apples, full canopy and trunk. Unchanged from v1. |
| assets/apple.svg | 128 x 128 | Transparent whole apple. Unchanged from v1. |
| assets/name.svg | 128 x 128 | Name card/pencil icon for the checklist. |
| assets/basket.svg | 480 x 320 | Basket back/interior, transparent. |
| assets/basket-front.svg | 480 x 320 | Matching front layer, transparent, aligned exactly with back. Apples render between layers. |

All placeholder art is included. SVG preferred, transparent PNG/WebP also works if references are changed to the correct extension in index.html, js/home.js, js/harvest.js and js/basket.js as applicable. Do not rename raster files to .svg. The checklist paper and landscape are CSS; no graphics needed. Apple positions are percentages in js/state.js, basket apple positions are percentages in js/home.js (basketPositions). Keep artwork crop and ratios consistent.

## Code map

- index.html: browser chrome, Home, checklist and activity panels
- styles.css: all styling, animations, responsive layout
- js/state.js: state, storage, completion and unlocking rules
- js/tabs.js: selecting, unlocking visibility, closing and reopening tabs
- js/game.js: event wiring, name submission, fullscreen, reset, hints
- js/home.js: checklist and scene rendering
- js/harvest.js: apple clicking, scrolling and hints
- js/basket.js: pointer dragging, keyboard alternative, completion and hints
- js/hints.js: reusable inactivity timer and pointer

## Testing

JavaScript syntax checked. The equivalent inline version passed Chromium interaction tests at 1366 x 768: name gate, continuous hint, ten apple clicks, next-tab unlocking only on Home, closing/reopening, ten actual pointer drags, reset and no runtime errors. Environment policy blocked direct HTTP navigation, so real ES module serving, browser storage across refreshes and fullscreen still need a test on the deployed site.
