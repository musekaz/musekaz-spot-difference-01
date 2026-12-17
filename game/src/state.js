// The rules of the hunt: which differences are found, what a wrong mark
// costs, what a hint costs, and when a scene (and the whole watch) is won.
import { SCENES } from './scenes.js';

export const WRONG_PENALTY = 5;
export const HINT_PENALTY = 10;
export const HINT_SECONDS = 1.8;

export function newGame() {
  return {
    sceneIndex: 0,
    found: SCENES.map(() => new Set()),
    sceneDone: SCENES.map(() => false),
    elapsed: 0,
    sceneElapsed: 0,
    mistakes: 0,
    hintsUsed: 0,
    hint: null,
    wrongMark: null,
    lastFound: null,
    reticle: { panel: 0, x: 300, y: 300, visible: false },
    banner: null,
    finished: false,
    finalTime: 0,
  };
}

export function currentScene(game) {
  return SCENES[game.sceneIndex];
}

export function foundCount(game) {
  return game.found[game.sceneIndex].size;
}

export function remainingCount(game) {
  return currentScene(game).differences.length - foundCount(game);
}

export function totalFound(game) {
  return game.found.reduce((sum, set) => sum + set.size, 0);
}

export function adjustedTime(game) {
  return game.elapsed + game.mistakes * WRONG_PENALTY + game.hintsUsed * HINT_PENALTY;
}

/** Mark a point in panel coordinates. Returns 'found', 'already', 'wrong' or 'done'. */
export function markAt(game, panelX, panelY) {
  if (game.finished || game.sceneDone[game.sceneIndex]) return 'done';
  const scene = currentScene(game);
  const found = game.found[game.sceneIndex];
  let nearest = -1;
  let nearestDist = Infinity;
  scene.differences.forEach((d, i) => {
    const dist = Math.hypot(panelX - d.x, panelY - d.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = i;
    }
  });
  const d = scene.differences[nearest];
  if (nearestDist <= d.r) {
    if (found.has(nearest)) return 'already';
    found.add(nearest);
    game.lastFound = { index: nearest, at: game.elapsed };
    if (game.hint && game.hint.index === nearest) game.hint = null;
    if (found.size === scene.differences.length) completeScene(game);
    return 'found';
  }
  game.mistakes += 1;
  game.wrongMark = { x: panelX, y: panelY, at: game.elapsed };
  return 'wrong';
}

function completeScene(game) {
  game.sceneDone[game.sceneIndex] = true;
  game.hint = null;
  if (game.sceneDone.every(Boolean)) {
    game.finished = true;
    game.finalTime = adjustedTime(game);
    game.banner = null;
  } else {
    game.banner = { kind: 'scene', at: game.elapsed };
  }
}

export function nextScene(game) {
  for (let step = 1; step <= SCENES.length; step++) {
    const i = (game.sceneIndex + step) % SCENES.length;
    if (!game.sceneDone[i]) {
      game.sceneIndex = i;
      game.sceneElapsed = 0;
      game.banner = null;
      return i;
    }
  }
  return game.sceneIndex;
}

export function selectScene(game, index) {
  if (index < 0 || index >= SCENES.length) return;
  game.sceneIndex = index;
  game.sceneElapsed = 0;
  game.banner = null;
  game.hint = null;
  game.wrongMark = null;
}

export function restartScene(game) {
  game.found[game.sceneIndex].clear();
  game.sceneDone[game.sceneIndex] = false;
  game.sceneElapsed = 0;
  game.banner = null;
  game.hint = null;
  game.wrongMark = null;
  game.finished = false;
}

/** Pulse one unfound difference. Returns its index, or -1 when none is left. */
export function useHint(game) {
  if (game.finished || game.sceneDone[game.sceneIndex]) return -1;
  const scene = currentScene(game);
  const found = game.found[game.sceneIndex];
  const open = scene.differences.map((d, i) => i).filter((i) => !found.has(i));
  if (open.length === 0) return -1;
  // The hint points at the unfound difference nearest the reticle, so it
  // feels like a nudge rather than a giveaway from across the harbour.
  let best = open[0];
  let bestDist = Infinity;
  for (const i of open) {
    const d = scene.differences[i];
    const dist = Math.hypot(game.reticle.x - d.x, game.reticle.y - d.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  game.hintsUsed += 1;
  game.hint = { index: best, until: game.elapsed + HINT_SECONDS, started: game.elapsed };
  return best;
}

export function tick(game, dt) {
  if (!game.finished) {
    game.elapsed += dt;
    if (!game.sceneDone[game.sceneIndex]) game.sceneElapsed += dt;
  }
  if (game.hint && game.elapsed > game.hint.until) game.hint = null;
  if (game.wrongMark && game.elapsed - game.wrongMark.at > 0.9) game.wrongMark = null;
}

export function gradeFor(seconds) {
  if (seconds <= 240) return 'S — Lantern Master';
  if (seconds <= 360) return 'A — Sharp-eyed Watcher';
  if (seconds <= 540) return 'B — Harbour Regular';
  return 'C — Still Learning the Quay';
}
