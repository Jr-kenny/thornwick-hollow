// Tiny generated sounds: pickups chime, hits thud, crafting clicks, night stings.
// No audio files — every sound is a short WebAudio tone shaped here.
let ctx = null;

// Lazily open the audio context on the first user gesture.
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One shaped tone: frequency, seconds, wave and gain.
function tone(freq, seconds, type, gain, slideTo) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

// Named sound effects for the game's events.
export function playSound(name) {
  if (name === 'pickup') tone(660, 0.12, 'sine', 0.12, 880);
  else if (name === 'gather') tone(220, 0.09, 'triangle', 0.14, 160);
  else if (name === 'hit') tone(140, 0.1, 'square', 0.1, 90);
  else if (name === 'kill') { tone(180, 0.16, 'square', 0.12, 70); tone(520, 0.14, 'sine', 0.08, 720); }
  else if (name === 'craft') { tone(440, 0.08, 'triangle', 0.12); setTimeout(() => tone(660, 0.1, 'triangle', 0.1), 70); }
  else if (name === 'build') tone(300, 0.14, 'triangle', 0.14, 420);
  else if (name === 'eat') tone(380, 0.12, 'sine', 0.1, 300);
  else if (name === 'hurt') tone(110, 0.18, 'sawtooth', 0.12, 70);
  else if (name === 'night') tone(196, 0.6, 'sine', 0.1, 147);
  else if (name === 'dawn') tone(392, 0.5, 'sine', 0.08, 523);
}
