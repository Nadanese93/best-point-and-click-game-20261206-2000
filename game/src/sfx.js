// sfx.js — every sound in the game, made with WebAudio tones only. One job:
// small musical blips, no audio files, no network. Audio starts on the first
// player gesture, as browsers require.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// One sine tone: frequency, seconds, and how loud.
export function playTone(freq, seconds, volume) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish; a silent game is still a game.
  }
}

// A short click for footsteps and taps.
export function playClick() {
  playTone(660, 0.07, 0.05);
}

// A bright two-note chime for picking something up.
export function playPickup() {
  playTone(523, 0.12, 0.08);
  window.setTimeout(() => playTone(784, 0.16, 0.08), 90);
}

// A rising three-note arpeggio for the lamp lighting and the win.
export function playWin() {
  playTone(523, 0.18, 0.09);
  window.setTimeout(() => playTone(659, 0.18, 0.09), 130);
  window.setTimeout(() => playTone(880, 0.32, 0.1), 260);
}
