// sfx.js — one job: tiny sounds with no audio files. A WebAudio oscillator
// plays a short blip, so the game needs no network and no assets for sound.
// Silence is a valid answer too: every call is guarded.

let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTone(freq, durMs, type = 'sine', gain = 0.05) {
  const ac = ctx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + durMs / 1000);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + durMs / 1000);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

export function playClick() {
  playTone(660, 70, 'triangle', 0.04);
}

export function playPickup() {
  playTone(523, 90, 'sine', 0.05);
  setTimeout(() => playTone(784, 120, 'sine', 0.05), 90);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 220, 'sine', 0.06), i * 130));
}
