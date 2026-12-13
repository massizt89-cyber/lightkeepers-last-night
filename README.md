# The Lightkeeper's Last Night

A painted point-and-click game in one lighthouse room. A storm is up, the
great lamp is dark, and a ship reaches the reef in 47 game-minutes. Prove
the ship is real, light the lamp, and aim the beam through the gap before
she arrives.

![The lighthouse room](screenshots/1-start.jpg)

## How to play

- **Space, Enter or click** — start from the title screen
- **Left-click** — walk to what you clicked and use it in one click;
  clicking empty floor just walks there
- **Right-click, or 1 / 2 / 3** — cycle the cursor: hand (use), eye
  (look), mouth (talk)
- **Click an item in the bottom strip** — select it, then click a hotspot
  to use it there
- **P or Esc** — pause

Three story puzzles, solved from the story rather than by combining
everything: show the Torn Chart through the telescope so old Maren believes
you and hands over the Brass Key; unlock the oil drum, dry the soaked flint
in the lightning at the storm window (or bottle storm-light instead) and
fire the lamp; then turn the lens to the bearing the logbook gives for the
gap — the reef bearing kills the ship. Five hotspots plus the keeper, a
countdown that does not wait, dialogue, synthesised bell and thunder, and a
record of wins and best time kept in your browser.

![Dialogue](screenshots/4-dialogue.jpg)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The game is static files under `game/`
with no build step, no third-party libraries and no network requests; all
sound is synthesised. `?seed=N` fixes the storm.

## About this game

The Lightkeeper's Last Night was built as an entry for the make.fun
"Make the best point and click game" bounty. It finished on 8 December
2026 with a judges' score of 60.65%; it did not reach a paid place and
earned $0. This repository archives the game exactly as it was judged,
minus the competition's own tooling and paperwork.

## Layout

- `game/index.html` — the page and canvas
- `game/assets/lighthouse-room.jpg` — the painted room
- `game/src/main.js` — boot, fixed-step loop, screens
- `game/src/world.js` — rules and state: countdown, puzzles, walk-then-use
- `game/src/render.js` — the scene, keeper, HUD and dialogue
- `game/src/input.js` — pointer and keyboard, verb cursor
- `game/src/inventory.js`, `dialogue.js`, `audio.js`, `config.js`,
  `random.js` — one job each
- `game/src/shots.js` — the `?shot=` scenes behind the screenshots
- `serve.ts` — a tiny static server for local play (Node standard library only)
- `screenshots/` — real renders of the game's own code

## License

MIT — see `LICENSE`.
