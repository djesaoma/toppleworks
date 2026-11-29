# Toppleworks

**Build it, break it.** An original offline canvas physics workshop, powered by vendored Matter.js 0.20.0. Open game/index.html in desktop Chrome; no install, server or network is required.

Choose Bridge (hold a dropped load for five continuous seconds), Tower (height surviving a wrecking-ball swing), Demolition (bring down 75% of a fixed frame with three balls), or Free Play. Rebuild restores your last test's construction so you can improve it.

Use 1–7 for parts, V to move, R to rotate 15° (Shift: 5°), Delete to erase and P to anchor. Drag to place; Shift snaps to 10 px, arrow keys nudge selected parts 1 px (Shift: 10 px). Rope connects two clicked points. Space freezes Free Play; Esc opens pause. In challenges, build time is frozen until Test Build. During Demolition, click a target to aim and launch. Sound starts after the first gesture.

For captures, use ?shot=start, ?shot=play, ?shot=build or ?shot=end with &seed=1. Each uses the game's actual bodies and fixed physics, paints twice, then sets window.__shotReady. Capture four 1280×720 JPEGs under screenshots/, each at most 256 KiB, before running main.ts. MAKEFUN_OUTPUT_DIR changes the output location; MAKEFUN_INPUT_DIR can select the source root.

Original canvas art and synthesized sound. MIT license. Matter.js is MIT licensed, authored by Liam Brummitt and contributors. The kit's dossier library is unchanged.

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300), [![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/djesaoma/toppleworks/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300), [![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/djesaoma/toppleworks/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

[Bounty page](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
