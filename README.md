# Apple Orchard - version 0.4
Static HTML, CSS, and JavaScript. No build step, external library, login, or backend.

## Deploy
Extract the ZIP and replace the contents of your existing GitHub Pages repository with the contents of the apple-orchard folder. Preserve the js/ and assets/ folders. If you customized the tree/apple artwork or APPLES coordinates in js/state.js, merge those changes. No Pages settings changes are required. Serve locally using VS Code Live Server or python -m http.server 8000 (not file://).

## Launch, pause, and resume
The initial screen contains only Play Now. Its click requests browser fullscreen, then reveals the simulated browser. The upper-right minimize and maximize icons are decorative; only the X is interactive. X pauses the game, exits fullscreen, and replaces the interface with Resume. Resume returns to the current activity, including any partial replay. Exiting fullscreen through the browser (e.g. Escape) also pauses. Hints and speech are stopped while paused. If fullscreen is denied or unsupported, a windowed fallback appears after the failed request. Fullscreen is never forced automatically.

## Student flow
1. Home: enter a first name or nickname in the centered overlay on the task list. Initial capitalization is not enforced.
2. Pick apples: scroll and click all ten. Return Home to unlock Fill basket.
3. Fill basket: drag all ten apples into the basket. Return Home to unlock Name orchard.
4. Name orchard: type the name with capital initials, then copy the full possessive orchard name (e.g. Emily Smith's Apple Orchard!). Visual keycaps demonstrate Shift, the unshifted apostrophe key, and Shift + 1 for the exclamation mark. The game checks the text, not the physical key sequence, so Caps Lock and accessibility alternatives remain possible. Names without uppercase/lowercase distinctions can be entered unchanged. Hyphenated and space-separated names receive initial-letter guidance; intentional internal capitalization is preserved. The completed sign appears on Home.
5. Completed tasks can be reopened or closed; they remain complete. All four core tasks are visible from the beginning, including locked ones. The optional pie game is not implemented.
6. Completed activity screens offer Play again. Replays use temporary activity-specific data, so checklist checks, unlocked tabs, collected apples and the orchard sign remain unchanged. Done practicing returns to the completed screen. Replays survive switching tabs or pausing, but not a page reload. Selecting Type your name again practices copying the existing name, case-insensitively, rather than changing it or clearing progress.

## Audio and hints
Sound effects use the Web Audio API and are on by default, with a separate mute toggle. Listen reads the current instruction using the browser's speech synthesis; voice availability and school policies vary. There are no downloaded audio files or external dependencies. Audio is triggered by user actions. The game does not send student names to a server; spoken instructions contain generic text only.

Hints pulse after 6 seconds without progress. Basket guidance escalates to a repeating cursor/apple demonstration after another 8 seconds, then adds a trackpad illustration after another 10 seconds. A successful drag resets the timer and escalation level. An unsuccessful attempt pauses the demo during dragging and resumes the current level after release. Reduced-motion mode suppresses the animated cursor and pulsing; static visual cues remain. Change the initial delay in js/game.js and escalation intervals in js/hints.js.

## Storage
The existing v2 storage keys are retained for compatible progress. Names, capitalization, and the orchard sign use sessionStorage. The game restores progress when refreshing the same browser tab. If the tab is newly opened without a saved name, orchard progress is cleared in memory to avoid showing a previous student's completed orchard. Sound preference is stored locally. Start over clears orchard progress and names; it does not change the sound preference. On shared devices, use Start over between students. Browser storage policies can prevent persistence.

## Assets
| File | Canvas | Notes |
|---|---|---|
| assets/tree.svg | 800 x 1200 | Transparent; no apples |
| assets/apple.svg | 128 x 128 | Transparent whole apple |
| assets/name.svg | 128 x 128 | Name icon |
| assets/basket.svg | 480 x 320 | Basket back/interior |
| assets/basket-front.svg | 480 x 320 | Matching foreground |
| assets/sign.svg | 800 x 300 | Blank wooden sign; lettering is overlaid in HTML. Board occupies roughly upper 70%. |
All placeholders included; no separate keyboard or trackpad art required. Preserve proportions and filenames. If using PNG, change the references rather than renaming the extension. Apple positions are in js/state.js; basket positions are in js/home.js.

## Code map
Updated in v0.4: index.html, styles.css, js/game.js (launch and replay lifecycle), js/state.js (separate replay state), js/home.js, js/tabs.js, js/harvest.js, js/basket.js and js/naming.js. Existing audio and hint modules and all artwork are unchanged.

## Testing
All JavaScript files pass Node syntax checks. Chromium tests used an inline equivalent of the modules because hosted navigation was blocked by environment policy. Passed: actual fullscreen API entry/exit, pause/resume during harvesting, external fullscreen exit, denied-fullscreen fallback, complete initial game, all four replays (including name-entry practice), preserving the orchard/checklist, switching tabs mid-replay, cancelling replay, closing/reopening tabs, and reset. Screenshots inspected at 1366 x 768. Hosted ES module loading, real browser storage persistence, audio output, and managed Chromebook fullscreen behavior remain to be verified on your deployment.

## Version 0.5 — optional apple pie kitchen

After naming the orchard, return to Home to unlock the bonus Make pie tab. The
original four tasks remain unchanged. The six recipe stages teach:

1. Cut an apple by holding and tracing three forgiving vertical guides.
2. Double-click sugar, cinnamon and starch, then type each ingredient and add it.
3. Hold the spoon for two seconds to mix the filling.
4. Drag the bowl onto the crust (release within its highlighted drop zone).
5. Trace three more guides to cut vents in the top crust.
6. Enter 375 and 45, using Tab to move between the fields, then click Bake.

The baking step is simulated and completes immediately, not a real cooking timer.
Keyboard alternatives are available for pointer gestures: focus and Enter/Space
on the cut starts, ingredient buttons and bowl; hold Space on the spoon (Enter
is an alternative). Tab navigation and capitalization input are not strictly
required for the recipe; the game validates the typed values.

The six completed recipe stages persist through reloads within the same browser
session, subject to storage availability. Partial cuts, ingredient entries, and
other in-stage work persist when switching tabs or pausing but are not saved
across a reload. Active pointer gestures are cancelled when leaving the tab or
pausing. Replay uses separate temporary state; the orchard and original recipe
completion are unchanged. No network calls are needed for the game assets.

### New replaceable artwork (transparent SVG or equivalent PNG)

Keep filenames and aspect ratios; if switching to PNG, change references in
index.html, js/cooking.js and js/hints.js as applicable. All artwork is local.

| File | ViewBox / dimensions | Notes |
| --- | --- | --- |
| board.svg | 640 x 420 | Top-down cutting board, no apple or cutting marks |
| sugar.svg | 180 x 260 | Sugar package |
| cinnamon.svg | 120 x 220 | Cinnamon jar |
| starch.svg | 180 x 260 | Starch package |
| bowl.svg | 480 x 320 | Bowl with apple filling, no spoon |
| spoon.svg | 120 x 360 | Vertical wooden spoon, handle at top |
| crust.svg | 480 x 480 | Top-down circular crust, no vents |
| pie.svg | 480 x 480 | Finished pie with vents |
| oven.svg | 800 x 800 | Front-view oven |

The existing apple.svg is reused on the board. CSS and HTML produce the cut
lines, slice spacing, stirring movement, pouring ghost, and oven input fields.

Deploy all files together to avoid stale HTML/CSS/JS mismatches. Do not create a
new GitHub Actions workflow; use your existing GitHub Pages setup. If the browser
shows old styling, hard-refresh once the latest Pages deployment succeeds.

## Guided typing update

The copy fields use a real text input with a visual overlay: pale target characters, dark green matching characters, red underlined mismatches, and a yellow next-character marker. The first name entry is still free typing; name replay and orchard naming are guided. In the cooking version, ingredient names and oven numbers are also guided. Copy tasks now require exact text (including capitalization and spaces), with Unicode canonical equivalence. Students can edit with Backspace, arrows, or ordinary selection; they still submit with OK/Add/Bake. No additional art or libraries are needed.


## Version 0.5.2 — visual keyboard tips
Copy fields show physical-key illustrations instead of written error messages.
Red input remains editable; keycaps guide students to the expected key, with
Shift combinations for capital letters and shifted symbols. Apostrophe uses
the unshifted quote key; the orchard name now ends in ! (Shift + 1). Keycaps
assume a US Chromebook keyboard. They are hints, not on-screen typing buttons.
Existing completed signs and checklist progress are preserved; replay naming
or start a new orchard to practice the new punctuation. Reduced-motion settings
disable pulsing. No new assets or dependencies are needed.
