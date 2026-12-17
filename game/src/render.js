// Painting the stage: header, both harbour pictures, the rings on found
// differences, the hint pulse, the keyboard reticle, banners and the win
// card. The scene paintings themselves live in scenes.js.
import { AGAIN_BUTTON, HINT_BUTTON, NEXT_BUTTON, PANELS, RESTART_BUTTON, STAGE, formatTime, sceneTab } from './layout.js';
import { SCENES } from './scenes.js';
import { adjustedTime, currentScene, foundCount, gradeFor, remainingCount, totalFound } from './state.js';

const BG = '#0b1020';
const PANEL_FRAME = '#3d4a73';
const TEXT = '#f2ead8';
const MUTED = '#a9b4d6';
const FOUND_GREEN = '#7cfc9a';
const GOLD = '#ffd166';
const RED = '#ff6a55';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, rect, label, active) {
  ctx.fillStyle = active ? '#2c4a7c' : '#1a2440';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = active ? GOLD : PANEL_FRAME;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

function drawHeader(ctx, game) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Twin Harbour — Lantern Watch', 24, 24);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText('Spot the seven differences in each harbour picture.', 24, 46);

  const scene = currentScene(game);
  const over = game.sceneElapsed > scene.par * 1.8;
  const warm = game.sceneElapsed > scene.par;
  ctx.textAlign = 'right';
  ctx.fillStyle = game.finished ? FOUND_GREEN : over ? RED : warm ? GOLD : TEXT;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(formatTime(game.finished ? game.finalTime : adjustedTime(game)), 1256, 24);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText(`scene par ${formatTime(scene.par)} · mistakes ${game.mistakes} · hints ${game.hintsUsed}`, 1256, 46);

  SCENES.forEach((s, i) => {
    const tab = sceneTab(i);
    const done = game.sceneDone[i];
    const label = `${i + 1}. ${s.title}${done ? ' ✓' : ''}`;
    button(ctx, tab, label, i === game.sceneIndex);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 20px system-ui, sans-serif';
  const total = scene.differences.length;
  ctx.fillText(`Found ${foundCount(game)} / ${total} · ${remainingCount(game)} remaining`, 664, 72);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText(`whole watch: ${totalFound(game)} / 21`, 664, 92);

  button(ctx, RESTART_BUTTON, 'Restart scene', false);
  button(ctx, HINT_BUTTON, 'Hint (+10s)', game.hint !== null);
}

function drawPanel(ctx, game, panelIndex) {
  const panel = PANELS[panelIndex];
  const scene = currentScene(game);
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.size, panel.size);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  scene.draw(ctx, panelIndex);
  drawMarkers(ctx, game);
  ctx.restore();
  ctx.strokeStyle = PANEL_FRAME;
  ctx.lineWidth = 3;
  ctx.strokeRect(panel.x, panel.y, panel.size, panel.size);
  ctx.fillStyle = 'rgba(8,12,24,0.55)';
  roundRect(ctx, panel.x + 8, panel.y + 8, 88, 26, 8);
  ctx.fill();
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(panelIndex === 0 ? 'Picture A' : 'Picture B', panel.x + 18, panel.y + 22);
}

function drawMarkers(ctx, game) {
  const scene = currentScene(game);
  const found = game.found[game.sceneIndex];
  for (const i of found) {
    const d = scene.differences[i];
    let scale = 1;
    if (game.lastFound && game.lastFound.index === i) {
      const age = game.elapsed - game.lastFound.at;
      if (age < 0.35) scale = 1 + (0.35 - age) * 1.4;
    }
    const r = Math.max(22, d.r - 8) * scale;
    ctx.strokeStyle = FOUND_GREEN;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(d.x - r * 0.42, d.y + r * 0.05);
    ctx.lineTo(d.x - r * 0.1, d.y + r * 0.4);
    ctx.lineTo(d.x + r * 0.48, d.y - r * 0.38);
    ctx.stroke();
  }
  if (game.hint) {
    const d = scene.differences[game.hint.index];
    const phase = (game.elapsed - game.hint.started) % 0.9;
    for (let k = 0; k < 2; k++) {
      const p = (phase + k * 0.45) % 0.9;
      const r = 14 + p * 46;
      ctx.strokeStyle = GOLD;
      ctx.globalAlpha = 1 - p / 0.9;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (game.wrongMark) {
    const { x, y } = game.wrongMark;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13);
    ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13);
    ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }
}

function drawReticle(ctx, game) {
  if (!game.reticle.visible || game.finished) return;
  const panel = PANELS[game.reticle.panel];
  const x = panel.x + game.reticle.x;
  const y = panel.y + game.reticle.y;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + 24, y);
  ctx.moveTo(x, y - 24);
  ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x, y + 24);
  ctx.stroke();
}

function drawBanner(ctx, game) {
  if (!game.banner) return;
  const scene = currentScene(game);
  ctx.fillStyle = 'rgba(8,12,24,0.72)';
  ctx.fillRect(0, 330, STAGE.width, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = FOUND_GREEN;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`${scene.title} — all seven found!`, STAGE.width / 2, 388);
  ctx.fillStyle = TEXT;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Scene time ${formatTime(game.sceneElapsed)} · par ${formatTime(scene.par)}`, STAGE.width / 2, 424);
  button(ctx, NEXT_BUTTON, 'Next scene →', true);
}

function drawWin(ctx, game) {
  ctx.fillStyle = 'rgba(8,12,24,0.78)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const card = { x: 340, y: 180, w: 600, h: 440 };
  ctx.fillStyle = '#141d38';
  roundRect(ctx, card.x, card.y, card.w, card.h, 18);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The watch is complete!', STAGE.width / 2, card.y + 70);
  ctx.fillStyle = TEXT;
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('All 21 differences found across the three harbours.', STAGE.width / 2, card.y + 116);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`Time ${formatTime(game.finalTime)}`, STAGE.width / 2, card.y + 176);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText(`mistakes ${game.mistakes} (+${game.mistakes * 5}s) · hints ${game.hintsUsed} (+${game.hintsUsed * 10}s)`, STAGE.width / 2, card.y + 216);
  ctx.fillStyle = FOUND_GREEN;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(gradeFor(game.finalTime), STAGE.width / 2, card.y + 272);
  ctx.fillStyle = MUTED;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Press R or the button to keep the watch again.', STAGE.width / 2, card.y + 312);
  button(ctx, AGAIN_BUTTON, 'Play again', true);
}

function drawFooter(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = MUTED;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Click either picture to mark a difference · Arrow keys move the reticle, Enter marks · H = hint · 1–3 switch scene · R restarts the scene', STAGE.width / 2, 748);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('A wrong mark costs 5 seconds. A hint pulses one unfound difference and costs 10 seconds.', STAGE.width / 2, 774);
}

export function draw(ctx, game) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  drawHeader(ctx, game);
  drawPanel(ctx, game, 0);
  drawPanel(ctx, game, 1);
  drawReticle(ctx, game);
  drawBanner(ctx, game);
  if (game.finished) drawWin(ctx, game);
  drawFooter(ctx);
}
