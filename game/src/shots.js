// The screenshot scenes behind ?shot=mid|fresh|hint|win. Each one plays the
// real rules forward through markAt and useHint, so the frame is what a
// player would truly see; the clock is then frozen at a fixed reading so
// the same seed always gives the same picture.
import { SCENES } from './scenes.js';
import { markAt, selectScene, useHint } from './state.js';

function markDifference(game, index) {
  const d = SCENES[game.sceneIndex].differences[index];
  return markAt(game, d.x, d.y);
}

function finishScene(game) {
  const scene = SCENES[game.sceneIndex];
  scene.differences.forEach((d, i) => {
    if (!game.found[game.sceneIndex].has(i)) markAt(game, d.x, d.y);
  });
}

export function stageShot(name, game) {
  if (name === 'fresh') {
    selectScene(game, 1);
    game.elapsed = 9;
    game.sceneElapsed = 9;
    return;
  }
  if (name === 'hint') {
    selectScene(game, 0);
    game.elapsed = 38;
    game.sceneElapsed = 38;
    markDifference(game, 1);
    markDifference(game, 5);
    game.reticle.x = 430;
    game.reticle.y = 140;
    useHint(game);
    // Freeze mid-pulse: the hint ring is part-way through its expansion.
    game.elapsed = 38.32;
    game.sceneElapsed = 38.32;
    return;
  }
  if (name === 'win') {
    game.elapsed = 312;
    game.sceneElapsed = 96;
    game.mistakes = 4;
    game.hintsUsed = 2;
    finishScene(game);
    selectScene(game, 1);
    finishScene(game);
    selectScene(game, 2);
    finishScene(game);
    game.finalTime = 312 + game.mistakes * 5 + game.hintsUsed * 10;
    return;
  }
  // mid: scene 1 with three found, four still hiding.
  selectScene(game, 0);
  game.elapsed = 47;
  game.sceneElapsed = 47;
  markDifference(game, 0);
  markDifference(game, 3);
  markDifference(game, 6);
  game.elapsed = 47.12;
  game.sceneElapsed = 47.12;
}
