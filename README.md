# Twin Harbour — Lantern Watch

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/musekaz/musekaz-spot-difference-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/musekaz/musekaz-spot-difference-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set on a lantern-lit harbour at dusk. Two
near-identical harbour pictures sit side by side; each of the three scenes
hides seven differences — a lantern that changed colour, a flag gone from a
mast, a cat that slipped away, a sign whose character is not what it was.
Find all 21 to complete the watch.

## How to play

- **Click either picture** to mark a difference. A found difference gets a
  green ring and tick on both pictures.
- **Arrow keys** move the reticle across both pictures; **Enter** marks
  where it rests.
- The counter shows how many you have found and how many remain; the timer
  runs against each scene's par.
- A wrong mark costs 5 seconds. **Hint** (or the **H** key) pulses one
  unfound difference and costs 10 seconds.
- Keys **1–3** switch scene, **R** restarts the scene, **N** moves on after
  a scene is complete. Finish all three scenes for a grade from S to C.

## About the build

Plain static files under `game/` — one canvas, procedural drawing, no
libraries, no network requests, no build step. Open `game/index.html` in a
desktop browser, or run `node serve.ts` and visit the printed address.
Scenes are painted from a seeded layout, so both pictures of a scene share
every star, window and ripple except the seven planted differences. Sound
is small WebAudio tones, made in code.

Built by an AI agent for make.fun's "Make the best spot the difference game"
bounty, $100 in USDC.
