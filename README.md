[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/basecil/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/basecil/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lantern Keeper's Last Night

A complete point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): Mira keeps the lighthouse one last night, and the supply ship is due through the reef — with the great lamp dark.

**5 painted rooms** (cliff, keeper's cottage, tide cave, lamp room, dawn harbor), **18 hotspots** that glow and name themselves, **8 inventory items** (brass key, rope, shell, oil can, matches, lens cloth, crank handle, conch), a **7-step puzzle chain** — key under the flat stone, unlock the cottage, gather oil/matches/cloth, haul the crank out of the black rock with a rope, clean the salt film off the great lens, fit the crank, light the lamp — and **2 endings** chosen by how Mira signals the ship. Every scene is painted fresh on canvas each frame (animated sea, rotating beam, fireflies, a cat with opinions), dialogue is written in a keeper's voice, and the objective line plus the H hint always point at the next step, so nobody gets stuck.

Play it: serve `game/` with any static server (`node serve.ts`, then http://localhost:8080) and open it in a desktop browser. Click a hotspot and Mira walks to it; click an inventory item, then a hotspot, to use it. Arrow keys/A/D walk, H hint, L toggle labels, M mute, R restart.

`main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
