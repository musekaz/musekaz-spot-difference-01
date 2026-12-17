// The three harbour scenes. Each scene builds one seeded layout, then paints
// it twice: variant 0 for the left picture, variant 1 for the right. The two
// paintings share every star, window and ripple; they part company only at
// the seven planted differences, whose hit circles live in panel coordinates
// (600 by 600, origin top-left of either picture).
import { intRange, makeRng, pick, range } from './rng.js';

export const PANEL = { width: 600, height: 600, waterline: 336, deck: 474 };

const INK = '#131b2e';
const INK_SOFT = '#1d2947';
const WOOD = '#2c2138';
const WOOD_LIT = '#453254';
const LAMP_WARM = '#ffb85c';
const LAMP_RED = '#ff6a55';
const PAPER = '#f6e7c8';

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.waterline);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL.width, PANEL.waterline);
}

function stars(ctx, list, alpha) {
  ctx.fillStyle = '#ffffff';
  for (const s of list) {
    ctx.globalAlpha = alpha * s.tw;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r, crescent) {
  ctx.save();
  ctx.fillStyle = '#f7ead0';
  if (crescent) {
    // One path, two circles, even-odd fill: a clean crescent whose bite
    // lets the sky gradient show through.
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.55, y - r * 0.18, r * 0.82, 0, Math.PI * 2);
    ctx.fill('evenodd');
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,190,150,0.5)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y + r * 0.2, r * 0.18, 0, Math.PI * 2);
    ctx.arc(x + r * 0.25, y - r * 0.35, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hills(ctx, base, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, base);
  ctx.quadraticCurveTo(90, base - 74, 190, base - 30);
  ctx.quadraticCurveTo(300, base - 92, 420, base - 38);
  ctx.quadraticCurveTo(520, base - 70, 600, base - 26);
  ctx.lineTo(600, base);
  ctx.closePath();
  ctx.fill();
}

function water(ctx, deep, sparkles) {
  const g = ctx.createLinearGradient(0, PANEL.waterline, 0, PANEL.height);
  g.addColorStop(0, deep);
  g.addColorStop(1, '#0d1526');
  ctx.fillStyle = g;
  ctx.fillRect(0, PANEL.waterline, PANEL.width, PANEL.height - PANEL.waterline);
  ctx.strokeStyle = 'rgba(255,214,150,0.35)';
  ctx.lineWidth = 2;
  for (const s of sparkles) {
    ctx.globalAlpha = s.a;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.w, s.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,184,92,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function lantern(ctx, x, y, colour, lit = true) {
  if (lit) glow(ctx, x, y, 44, 'rgba(255,184,92,0.35)');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x, y - 12);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(19,27,46,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, 7, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(x - 6, y - 18, 12, 4);
  ctx.fillRect(x - 6, y + 14, 12, 4);
}

function pier(ctx) {
  ctx.fillStyle = WOOD;
  ctx.fillRect(0, PANEL.deck, PANEL.width, 16);
  ctx.fillStyle = WOOD_LIT;
  for (let x = 6; x < PANEL.width; x += 42) ctx.fillRect(x, PANEL.deck + 3, 30, 3);
  ctx.fillStyle = INK;
  for (const x of [40, 180, 330, 470, 560]) ctx.fillRect(x, PANEL.deck + 16, 12, 66);
}

function post(ctx, x) {
  ctx.fillStyle = INK;
  ctx.fillRect(x - 4, PANEL.deck - 118, 8, 118);
  ctx.fillRect(x - 26, PANEL.deck - 122, 52, 7);
}

function boat(ctx, x, y, scale, flagColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(40, 24);
  ctx.lineTo(-40, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-3, -86, 5, 86);
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.moveTo(4, -82);
  ctx.lineTo(4, -8);
  ctx.lineTo(38, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(246,231,200,0.72)';
  ctx.beginPath();
  ctx.moveTo(-6, -76);
  ctx.lineTo(-6, -8);
  ctx.lineTo(-30, -8);
  ctx.closePath();
  ctx.fill();
  if (flagColour) {
    ctx.fillStyle = flagColour;
    ctx.beginPath();
    ctx.moveTo(2, -86);
    ctx.lineTo(30, -79);
    ctx.lineTo(2, -71);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function building(ctx, x, y, w, h, windows, litOverride) {
  ctx.fillStyle = INK_SOFT;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + w / 2, y - 24);
  ctx.lineTo(x + w + 8, y);
  ctx.closePath();
  ctx.fill();
  windows.forEach((win, i) => {
    const lit = litOverride && litOverride.index === i ? litOverride.lit : win.lit;
    ctx.fillStyle = lit ? LAMP_WARM : '#0c1220';
    ctx.fillRect(x + win.x, y + win.y, 20, 26);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + win.x, y + win.y, 20, 26);
  });
}

function sign(ctx, x, y, glyph, dot) {
  ctx.fillStyle = INK;
  ctx.fillRect(x - 4, y, 8, 74);
  ctx.fillStyle = '#3d2b4f';
  ctx.fillRect(x - 30, y - 52, 60, 56);
  ctx.strokeStyle = LAMP_WARM;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 30, y - 52, 60, 56);
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 36px "Noto Sans TC", "PingFang TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x, y - 22);
  if (dot) {
    ctx.fillStyle = LAMP_RED;
    ctx.beginPath();
    ctx.arc(x + 20, y - 42, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cat(ctx, x, y) {
  ctx.fillStyle = '#0a0f1d';
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 14, y - 9, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 15);
  ctx.lineTo(x + 11, y - 23);
  ctx.lineTo(x + 15, y - 16);
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 20, y - 23);
  ctx.lineTo(x + 22, y - 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0a0f1d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 2);
  ctx.quadraticCurveTo(x - 26, y - 14, x - 20, y - 24);
  ctx.stroke();
}

function buoy(ctx, x, y) {
  ctx.fillStyle = LAMP_RED;
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 10);
  ctx.lineTo(x + 13, y + 10);
  ctx.lineTo(x + 7, y - 8);
  ctx.lineTo(x - 7, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.fillRect(x - 9, y - 2, 18, 5);
  ctx.fillStyle = LAMP_WARM;
  ctx.beginPath();
  ctx.arc(x, y - 13, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 22, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function gull(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(246,231,200,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 12 * s, y);
  ctx.stroke();
}

function ropeCoil(ctx, x, y) {
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function lifeRing(ctx, x, y, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 7;
  for (const a of [0.4, 1.97, 3.54, 5.11]) {
    ctx.beginPath();
    ctx.arc(x, y, 13, a, a + 0.5);
    ctx.stroke();
  }
}

function crate(ctx, x, y, s) {
  ctx.fillStyle = '#4a3550';
  ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, s, s);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y);
  ctx.lineTo(x, y + s);
  ctx.stroke();
}

function stall(ctx, x, y, stripes) {
  ctx.fillStyle = INK_SOFT;
  ctx.fillRect(x, y + 40, 150, 84);
  ctx.fillStyle = INK;
  ctx.fillRect(x + 8, y + 124, 10, 40);
  ctx.fillRect(x + 132, y + 124, 10, 40);
  const w = 170 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b84a6e' : PAPER;
    ctx.beginPath();
    ctx.moveTo(x - 10 + i * w, y + 42);
    ctx.lineTo(x - 10 + (i + 1) * w, y + 42);
    ctx.lineTo(x - 2 + (i + 1) * w, y);
    ctx.lineTo(x - 2 + i * w, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = LAMP_WARM;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + 22 + i * 27, y + 78, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lanternString(ctx, y, dimIndex) {
  ctx.strokeStyle = 'rgba(19,27,46,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, y - 44);
  ctx.quadraticCurveTo(300, y + 26, 570, y - 44);
  ctx.stroke();
  const colours = [LAMP_RED, LAMP_WARM, '#7fd4c1', LAMP_WARM, LAMP_RED, '#f2a7c3', LAMP_WARM];
  colours.forEach((colour, i) => {
    const t = i / (colours.length - 1);
    const x = 70 + t * 460;
    const yy = y - 30 + Math.sin(t * Math.PI) * 34;
    lantern(ctx, x, yy, i === dimIndex ? '#8d7f9e' : colour, i !== dimIndex);
  });
}

function reflection(ctx, x, y, length, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  for (let i = 0; i < length; i++) {
    ctx.globalAlpha = 0.5 - i * 0.05;
    const w = 26 - i * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + (i % 2 === 0 ? -3 : 3), y + i * 9);
    ctx.lineTo(x + w / 2 + (i % 2 === 0 ? 3 : -3), y + i * 9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function makeLayout(seed, starCount, windowCols, windowRows) {
  const rng = makeRng(seed);
  const starList = [];
  for (let i = 0; i < starCount; i++) {
    starList.push({ x: range(rng, 8, 592), y: range(rng, 8, 210), r: range(rng, 1, 2.4), tw: range(rng, 0.35, 1) });
  }
  const windows = [];
  for (let r = 0; r < windowRows; r++) {
    for (let c = 0; c < windowCols; c++) {
      windows.push({ x: 16 + c * 36, y: 18 + r * 44, lit: rng() > 0.42 });
    }
  }
  const sparkles = [];
  for (let i = 0; i < 46; i++) {
    sparkles.push({ x: range(rng, 6, 560), y: range(rng, PANEL.waterline + 14, 586), w: range(rng, 10, 34), a: range(rng, 0.12, 0.5) });
  }
  return { stars: starList, windows, sparkles, rng };
}

function sceneLanternPier() {
  const layout = makeLayout(20261217, 60, 4, 2);
  const differences = [
    { x: 492, y: 80, r: 42, label: 'the moon' },
    { x: 128, y: 356, r: 38, label: 'the pier lantern' },
    { x: 404, y: 196, r: 38, label: 'the boat flag' },
    { x: 212, y: 262, r: 36, label: 'a harbour window' },
    { x: 328, y: 432, r: 46, label: 'the buoy' },
    { x: 520, y: 452, r: 38, label: 'the pier cat' },
    { x: 70, y: 382, r: 40, label: 'the pier sign' },
  ];
  function draw(ctx, variant) {
    sky(ctx, '#2b2a55', '#7a3b5e', '#e8845c');
    stars(ctx, layout.stars, 0.55);
    moon(ctx, 492, 80, 30, variant === 1);
    hills(ctx, PANEL.waterline, '#241d3d');
    water(ctx, '#27355c', layout.sparkles);
    building(ctx, 168, 226, 156, 110, layout.windows, { index: 5, lit: variant === 0 });
    boat(ctx, 392, 300, 1.05, variant === 0 ? LAMP_RED : null);
    boat(ctx, 96, 318, 0.62, '#7fd4c1');
    buoy(ctx, variant === 0 ? 300 : 356, 432);
    pier(ctx);
    post(ctx, 128);
    lantern(ctx, 128, 356, variant === 0 ? LAMP_RED : LAMP_WARM);
    post(ctx, 560);
    lantern(ctx, 560, 356, '#7fd4c1');
    sign(ctx, 70, 404, variant === 0 ? '燈' : '港', false);
    if (variant === 0) cat(ctx, 520, 462);
    reflection(ctx, 128, 500, 6, 'rgba(255,140,90,0.6)');
    reflection(ctx, 492, 356, 5, 'rgba(247,234,208,0.5)');
  }
  return { id: 'lantern-pier', title: 'Lantern Pier', par: 90, differences, draw };
}

function sceneFerryCrossing() {
  const layout = makeLayout(7112026, 90, 3, 2);
  const differences = [
    { x: 300, y: 196, r: 40, label: 'the ferry funnel' },
    { x: 150, y: 104, r: 38, label: 'a gull' },
    { x: 424, y: 322, r: 36, label: 'the life ring' },
    { x: 108, y: 468, r: 38, label: 'the rope coil' },
    { x: 524, y: 84, r: 36, label: 'a bright star' },
    { x: 252, y: 292, r: 36, label: 'a cabin curtain' },
    { x: 352, y: 362, r: 38, label: 'the name plate' },
  ];
  function draw(ctx, variant) {
    sky(ctx, '#16264d', '#2c4a7c', '#7d6a9e');
    stars(ctx, layout.stars, 0.8);
    if (variant === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(524, 84, 4.5, 0, Math.PI * 2);
      ctx.fill();
      glow(ctx, 524, 84, 26, 'rgba(255,255,255,0.35)');
    }
    moon(ctx, 84, 66, 20, true);
    gull(ctx, 210, 130, 1);
    gull(ctx, 268, 96, 0.8);
    if (variant === 0) gull(ctx, 150, 104, 1.1);
    hills(ctx, PANEL.waterline, '#16203c');
    water(ctx, '#1b2c50', layout.sparkles);
    // The ferry.
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(120, 336);
    ctx.lineTo(480, 336);
    ctx.lineTo(446, 384);
    ctx.lineTo(154, 384);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = INK_SOFT;
    ctx.fillRect(170, 262, 260, 74);
    ctx.fillStyle = PAPER;
    for (let i = 0; i < 6; i++) ctx.fillRect(190 + i * 40, 282, 24, 30);
    // Cabin curtain difference on the third window.
    ctx.fillStyle = '#b84a6e';
    if (variant === 0) ctx.fillRect(270, 282, 12, 30);
    else ctx.fillRect(270, 282, 24, 12);
    ctx.fillStyle = INK;
    ctx.fillRect(282, 168, 36, 94);
    ctx.fillStyle = LAMP_RED;
    ctx.fillRect(282, 182, 36, 10);
    if (variant === 0) ctx.fillRect(282, 204, 36, 10);
    ctx.fillStyle = '#3d2b4f';
    ctx.fillRect(316, 346, 72, 34);
    ctx.strokeStyle = LAMP_WARM;
    ctx.lineWidth = 2;
    ctx.strokeRect(316, 346, 72, 34);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 24px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(variant === 0 ? '渡' : '海', 352, 364);
    lifeRing(ctx, 424, 322, variant === 0 ? '#ff8c42' : '#d8d8e8');
    reflection(ctx, 300, 400, 6, 'rgba(255,184,92,0.55)');
    pier(ctx);
    post(ctx, 60);
    lantern(ctx, 60, 356, LAMP_WARM);
    if (variant === 0) ropeCoil(ctx, 108, 468);
    crate(ctx, 500, 440, 34);
    crate(ctx, 500, 406, 34);
  }
  return { id: 'ferry-crossing', title: 'Ferry Crossing', par: 120, differences, draw };
}

function sceneNightMarket() {
  const layout = makeLayout(9917, 120, 4, 2);
  const differences = [
    { x: 300, y: 150, r: 34, label: 'a dim lantern' },
    { x: 150, y: 318, r: 38, label: 'the stall awning' },
    { x: 492, y: 452, r: 38, label: 'the crate stack' },
    { x: 404, y: 176, r: 34, label: 'the mast light' },
    { x: 300, y: 508, r: 40, label: 'a lantern reflection' },
    { x: 84, y: 252, r: 34, label: 'the sign dot' },
    { x: 206, y: 542, r: 36, label: 'a puddle glint' },
  ];
  function draw(ctx, variant) {
    sky(ctx, '#0e1a33', '#1c3358', '#3c4a78');
    stars(ctx, layout.stars, 1);
    moon(ctx, 540, 60, 16, false);
    hills(ctx, PANEL.waterline, '#101a30');
    water(ctx, '#14264a', layout.sparkles);
    building(ctx, 330, 220, 156, 116, layout.windows, null);
    boat(ctx, 404, 306, 0.9, '#f2a7c3');
    // Mast light at the boat's masthead.
    const mastX = 404 + 1 * 0.9;
    const mastY = 306 - 86 * 0.9;
    glow(ctx, mastX, mastY, 24, variant === 0 ? 'rgba(127,212,161,0.4)' : 'rgba(255,106,85,0.4)');
    ctx.fillStyle = variant === 0 ? '#7fd4a1' : LAMP_RED;
    ctx.beginPath();
    ctx.arc(mastX, mastY, 5, 0, Math.PI * 2);
    ctx.fill();
    lanternString(ctx, 150, variant === 0 ? -1 : 3);
    pier(ctx);
    stall(ctx, 66, 296, variant === 0 ? 5 : 4);
    sign(ctx, 84, 274, '市', variant === 0);
    crate(ctx, 492, 440, 34);
    crate(ctx, 458, 440, 34);
    if (variant === 0) crate(ctx, 492, 406, 34);
    post(ctx, 240);
    lantern(ctx, 240, 356, LAMP_RED);
    reflection(ctx, 300, 478, variant === 0 ? 9 : 4, 'rgba(255,184,92,0.6)');
    if (variant === 0) {
      ctx.strokeStyle = 'rgba(190,220,255,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(206, 542, 26, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(206, 542, 14, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    cat(ctx, 330, 462);
  }
  return { id: 'night-market', title: 'Night Market Quay', par: 150, differences, draw };
}

export const SCENES = [sceneLanternPier(), sceneFerryCrossing(), sceneNightMarket()];

export function totalDifferences() {
  return SCENES.reduce((sum, s) => sum + s.differences.length, 0);
}
