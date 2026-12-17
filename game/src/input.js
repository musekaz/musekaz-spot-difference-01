// Mouse and keyboard play: clicks mark differences or press the header
// furniture; arrow keys steer a reticle across both pictures and Enter
// marks where it rests. Sounds ride along through the hooks main.js passes.
import { AGAIN_BUTTON, HINT_BUTTON, NEXT_BUTTON, PANELS, RESTART_BUTTON, STAGE, inRect, panelAt, sceneTab } from './layout.js';
import { markAt, nextScene, restartScene, selectScene, useHint } from './state.js';
import { SCENES } from './scenes.js';

const RETICLE_STEP = 14;

function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

function afterMark(game, result, hooks) {
  if (result === 'found') {
    if (game.finished) hooks.onWin();
    else if (game.banner) hooks.onSceneDone();
    else hooks.onFound();
  } else if (result === 'wrong') {
    hooks.onWrong();
  }
}

function pressAt(game, x, y, hooks) {
  if (game.finished) {
    if (inRect(x, y, AGAIN_BUTTON)) hooks.onPlayAgain();
    return;
  }
  if (game.banner && inRect(x, y, NEXT_BUTTON)) {
    nextScene(game);
    return;
  }
  for (let i = 0; i < SCENES.length; i++) {
    if (inRect(x, y, sceneTab(i))) {
      selectScene(game, i);
      return;
    }
  }
  if (inRect(x, y, HINT_BUTTON)) {
    if (useHint(game) >= 0) hooks.onHint();
    return;
  }
  if (inRect(x, y, RESTART_BUTTON)) {
    restartScene(game);
    return;
  }
  const panel = panelAt(x, y);
  if (panel >= 0) {
    const p = PANELS[panel];
    const result = markAt(game, x - p.x, y - p.y);
    game.reticle.panel = panel;
    game.reticle.x = x - p.x;
    game.reticle.y = y - p.y;
    afterMark(game, result, hooks);
  }
}

function moveReticle(game, dx, dy) {
  const r = game.reticle;
  r.visible = true;
  r.x += dx * RETICLE_STEP;
  r.y += dy * RETICLE_STEP;
  if (r.x < 0) {
    if (r.panel === 1) {
      r.panel = 0;
      r.x = PANELS[0].size - 4;
    } else r.x = 0;
  }
  if (r.x > PANELS[0].size) {
    if (r.panel === 0) {
      r.panel = 1;
      r.x = 4;
    } else r.x = PANELS[0].size;
  }
  r.y = Math.max(0, Math.min(PANELS[0].size, r.y));
}

export function attachInput(canvas, game, hooks) {
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toStage(canvas, event);
    pressAt(game, x, y, hooks);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'ArrowLeft') moveReticle(game, -1, 0);
    else if (key === 'ArrowRight') moveReticle(game, 1, 0);
    else if (key === 'ArrowUp') moveReticle(game, 0, -1);
    else if (key === 'ArrowDown') moveReticle(game, 0, 1);
    else if (key === 'Enter' || key === ' ') {
      if (game.finished) hooks.onPlayAgain();
      else if (game.banner) nextScene(game);
      else afterMark(game, markAt(game, game.reticle.x, game.reticle.y), hooks);
    } else if (key === 'h' || key === 'H') {
      if (useHint(game) >= 0) hooks.onHint();
    } else if (key === 'r' || key === 'R') {
      if (game.finished) hooks.onPlayAgain();
      else restartScene(game);
    } else if (key === 'n' || key === 'N') {
      if (game.banner) nextScene(game);
    } else if (key >= '1' && key <= '3') {
      selectScene(game, Number(key) - 1);
    } else {
      return;
    }
    event.preventDefault();
  });
}
