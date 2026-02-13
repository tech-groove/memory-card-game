export const SoundType = Object.freeze({
  FLIP: "flip",
  MATCH: "match",
  MISMATCH: "mismatch",
  VICTORY: "victory",
});

export class SoundManager {
  constructor() {
    this.enabled = true;
    this.sounds = new Map();
    // In a real app, we would load audio files here.
    // For now, we'll use a placeholder log or simple oscillator if feasible,
    // but for simplicity and browser compatibility without assets, we'll just log.
    // Ideally we'd use new Audio('/assets/sounds/flip.mp3') etc.
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  play(type) {
    if (!this.enabled) return;

    // Placeholder implementation
    // console.log(`[Sound] Playing ${type}`);

    // If we had assets:
    // const audio = this.sounds.get(type);
    // if (audio) {
    //   audio.currentTime = 0;
    //   audio.play().catch(() => {});
    // }
  }
}

export const soundManager = new SoundManager();
