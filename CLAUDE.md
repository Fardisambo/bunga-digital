# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A single-page animated "digital bouquet" greeting page (Indonesian-language, personalized "i love you" gift page) called Laubloom. No build system, no package manager, no dependencies — plain static HTML/CSS/JS served directly by a browser.

## Running / testing

There is no build, lint, or test tooling. To preview changes, simply open `index.html` in a browser, or serve the directory with any static file server (e.g. `npx serve .` or VS Code's Live Server) since the audio file is loaded via a relative path.

## Architecture

Three files, all at the repo root:

- `index.html` — page shell: the SVG canvas container (`#flowerField`), title/tagline, replay button, music toggle, and a password-gated "letter" modal (two stacked cards: password entry, then letter content).
- `script.js` — everything is procedural/imperative, no framework or modules:
  - **Flower head builders** (`buildDaisy`, `buildMarigold`, `buildSunflower`, `buildRose`, `buildDahlia`, `buildRanunculus`, `buildLeafCluster`): each draws one flower type as nested SVG `<g>`/`<path>` elements built around local origin `(0,0)`, using radial gradients generated on demand via `getGradientFill`/`gradId` (cached in `<defs>` by color so duplicate colors reuse one gradient). `PALETTE` defines the color set; `buildFlowerHead` randomly picks a type/color weighted toward red flowers (~45%), yellow/white (~45%), and leaf clusters (~10%).
  - **Bouquet layout** (`plantBouquet`): generates ~120 flower heads positioned within a dome-shaped scatter above a single "tie point" near the bottom of the viewport, draws curved stems (SVG paths with dash-offset animation) from the tie point to each head, then appends a ribbon bow (`buildRibbon`) at the tie point. Called on load and on window resize, and re-run by the replay button (`replay()`), which also restarts the title fade-in animation.
  - **Music autoplay**: starts muted (browser-compliant autoplay), then unmutes on first user click/keydown; a toggle button also controls mute state. Note there are two `updateMusicIcon` function declarations (the second overrides the first) — be aware of this if editing music-toggle behavior.
  - **Password-gated letter**: `LETTER_PASSWORD` and `LETTER_TEXT` are plaintext constants in `script.js` (marked with a Indonesian "ganti password dan isi surat" TODO) — this is a UI gate for the recipient, not real security. Modal open/close/unlock logic is plain DOM class toggling (`.open`, `.active`, `.shake`).
- `style.css` — all animation keyframes (bloom entrance/idle sway, stem growth, ribbon pop, modal transitions) and layout/visual styling for the scene, buttons, and modal cards.

## Editing notes

- Flower head builders share a consistent pattern (rings/counts/sizes driven by small local config objects, rotated copies of a single petal path) — when adding a new flower type, follow that pattern and register it in `PALETTE` + `buildFlowerHead`'s weighted ranges.
- Personalization content (recipient name in `index.html` `<h1>`, the letter text/password, the audio track) is the kind of thing expected to be customized per use of this template — check there before assuming a hardcoded value is a bug.
