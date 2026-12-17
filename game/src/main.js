// Twin Harbour — Lantern Watch: boot the stage, run the clock, and wire
// input, sound and painting together. Everything is drawn on one canvas;
// the game loads nothing from the network.
import { STAGE } from './layout.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { soundFound, soundHint, soundSceneDone, soundWin, soundWrong } from './sound.js';
import { currentScene, newGame, remainingCount, tick } from './state.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = STAGE.width;
canvas.height = STAGE.height;
const ctx = canvas.getContext('2d');

const game = newGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, game);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastStatus = '';
function announce() {
  const scene = currentScene(game);
  const text = game.finished
    ? 'All 21 differences found. The watch is complete.'
    : `${scene.title}: ${remainingCount(game)} differences remaining.`;
  if (text !== lastStatus) {
    lastStatus = text;
    status.textContent = text;
  }
}

const hooks = {
  onFound: soundFound,
  onWrong: soundWrong,
  onHint: soundHint,
  onSceneDone: soundSceneDone,
  onWin: soundWin,
  onPlayAgain() {
    const fresh = newGame();
    Object.assign(game, fresh);
  },
};
attachInput(canvas, game, hooks);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) tick(game, dt);
  draw(ctx, game);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for the maker's own play-tests: lets a script click through the
// real rules and read the state back. It changes nothing for a player.
window.__lanternWatch = { game };
