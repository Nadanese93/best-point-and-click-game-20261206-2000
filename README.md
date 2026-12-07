# The Lighthouse Keeper's Last Letter

[![bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nadanese93/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nadanese93/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the
[make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
**best point and click game** bounty. It runs entirely offline in a desktop
browser from its own files — no network requests, no libraries, no assets
beyond the code itself. Every pixel is painted at runtime on a canvas.

## The story

Mara rows to Gull Rock at dusk carrying her late uncle Tomas's last letter.
The lighthouse is dark, the ferry comes at first light, and the island keeps
three sleeping things: a chest in the tide pool, a clock in the tower, and a
lamp with no oil. Wake them in order, and light the lamp before the ferry
passes the island by.

## How to play

- **Click a hotspot** — Mara walks there and uses it. Hovering shows a
  glowing outline, a tooltip label, and a pointer cursor.
- **Click an inventory object, then a hotspot** — to use the object there.
  The brass key opens the tower door; the letter, shown to the old sailor,
  wakes his memory (and his lantern oil); oil and matches wake the lamp.
- **Talk to the gull and the sailor** — both remember what you have done,
  and their lines change as the puzzle chain advances.
- **Keyboard** — `Tab` cycles hotspots, `Enter` uses the focused one,
  `1–4` select inventory objects, `R` restarts, `Esc` closes dialogue.
- **Win** — light the lamp and the ferry Marisol answers on the radio.
  The **Restart** button (top right, or `R`) resets the whole game.

## The puzzle chain

1. Open the **tide-pool chest** → the brass key.
2. Use the **key on the lighthouse door** → the tower clock is revealed.
3. **Wind the clock** → the tower wakes.
4. Show the **letter to the old sailor** → he remembers Tomas and gives you
   his lantern oil.
5. Use the **oil on the lamp**, then the **matches** → the beam turns, the
   ferry comes, the letter goes home.

The old radio crackles with the shipping forecast along the way — and with
the ferry's reply once the light burns.

## Layout

- `game/index.html` — the page; the game is a single canvas.
- `game/src/config.js` — palette, canvas size, walk speed, screenshot staging.
- `game/src/state.js` — all mutable state and the one reset path.
- `game/src/world.js` — hotspots, NPCs and scenery anchors (data, not code).
- `game/src/render.js` — paints the whole island: sky, sea, lighthouse,
  cottage, dock, people, markers, dialogue, HUD.
- `game/src/dialog.js` — every spoken line; NPCs remember your progress.
- `game/src/inventory.js` — the inventory strip and its painted icons.
- `game/src/puzzles.js` — the puzzle chain: every hotspot activation.
- `game/src/input.js` — mouse + keyboard, hover, walking.
- `game/src/sfx.js` — tiny WebAudio blips; no audio files.
- `game/src/main.js` — boot, frame loop, screenshot staging (`?shot=`).
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `/output/dossier.json` via the kit's `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.

## Run it

```sh
# Play locally (any static server; the game makes no network requests)
npx serve game   # or: python3 -m http.server --directory game 8080

# Build the submission output
MAKEFUN_OUTPUT_DIR=/tmp/out-a node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
