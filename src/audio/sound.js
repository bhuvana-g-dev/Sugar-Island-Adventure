let ac = null;
let muted = false;

export function unlockAudio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) {}
}

export function setMuted(v) {
  muted = !!v;
}

export function isMuted() {
  return muted;
}

export function tone(f, d, ty, v, f2) {
  if (muted) return;
  try {
    unlockAudio();
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = ty || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + d);
  } catch (e) {}
}

export function playJump(bounce = false, isDouble = false) {
  if (isDouble) {
    tone(520, 0.14, 'triangle', 0.07, 940);
  } else if (bounce) {
    tone(320, 0.2, 'sine', 0.08, 860);
  } else {
    tone(380, 0.15, 'sine', 0.07, 720);
  }
}

export function playCheckpoint() {
  tone(660, 0.2, 'triangle', 0.07);
}

export function playKey() {
  tone(784, 0.12, 'triangle', 0.08);
  setTimeout(() => tone(1175, 0.22, 'triangle', 0.08), 80);
}

export function playFall(isHit = false) {
  tone(isHit ? 220 : 300, 0.35, isHit ? 'sawtooth' : 'sine', 0.06, 110);
}

export function playStar() {
  tone(988, 0.12, 'sine', 0.07);
  setTimeout(() => tone(1319, 0.25, 'sine', 0.07), 90);
}

export function playWin(scale = [523, 659, 784, 1047]) {
  scale.slice(0, 4).forEach((f, i) => {
    setTimeout(() => tone(f, 0.35, 'triangle', 0.08), i * 140);
  });
}
