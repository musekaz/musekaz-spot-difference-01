// Small procedural sounds, made with WebAudio so the game ships no audio
// files. The context wakes on the first click or key press, as browsers ask.

let ctx = null;

function wake() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = wake();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function soundFound() {
  tone(880, 0, 0.14);
  tone(1318, 0.07, 0.2);
}

export function soundWrong() {
  tone(150, 0, 0.18, 'triangle', 0.1);
}

export function soundHint() {
  tone(659, 0, 0.12);
  tone(659, 0.14, 0.12);
}

export function soundSceneDone() {
  tone(523, 0, 0.16);
  tone(659, 0.1, 0.16);
  tone(784, 0.2, 0.24);
}

export function soundWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.26));
}
