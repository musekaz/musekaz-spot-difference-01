// Where everything sits on the 1280 by 800 stage: the header band, the two
// picture panels, and the clickable furniture around them.

export const STAGE = { width: 1280, height: 800 };

export const PANELS = [
  { x: 24, y: 112, size: 600 },
  { x: 656, y: 112, size: 600 },
];

export const HINT_BUTTON = { x: 1112, y: 58, w: 144, h: 42 };
export const RESTART_BUTTON = { x: 952, y: 58, w: 144, h: 42 };
export const NEXT_BUTTON = { x: 540, y: 640, w: 200, h: 56 };
export const AGAIN_BUTTON = { x: 540, y: 560, w: 200, h: 56 };

export function sceneTab(index) {
  return { x: 24 + index * 212, y: 58, w: 200, h: 42 };
}

export function panelAt(px, py) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (px >= p.x && px < p.x + p.size && py >= p.y && py < p.y + p.size) return i;
  }
  return -1;
}

export function inRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${rest < 10 ? '0' : ''}${rest}`;
}
