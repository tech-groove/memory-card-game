export const SFX_EVENTS = Object.freeze({
  FLIP: "flip",
  MATCH: "match",
  MISMATCH: "mismatch",
  WIN: "win",
  GAME_OVER: "gameOver"
});

const SFX_PATTERNS = Object.freeze({
  [SFX_EVENTS.FLIP]: Object.freeze([{ freq: 360, duration: 0.05, type: "triangle", gain: 0.06 }]),
  [SFX_EVENTS.MATCH]: Object.freeze([
    { freq: 540, duration: 0.07, type: "triangle", gain: 0.08 },
    { freq: 760, duration: 0.09, type: "triangle", gain: 0.085, delay: 0.06 }
  ]),
  [SFX_EVENTS.MISMATCH]: Object.freeze([
    { freq: 260, duration: 0.08, type: "sawtooth", gain: 0.07 },
    { freq: 200, duration: 0.08, type: "sawtooth", gain: 0.07, delay: 0.05 }
  ]),
  [SFX_EVENTS.WIN]: Object.freeze([
    { freq: 520, duration: 0.1, type: "sine", gain: 0.085 },
    { freq: 680, duration: 0.1, type: "sine", gain: 0.085, delay: 0.08 },
    { freq: 880, duration: 0.14, type: "sine", gain: 0.09, delay: 0.16 }
  ]),
  [SFX_EVENTS.GAME_OVER]: Object.freeze([
    { freq: 220, duration: 0.1, type: "sawtooth", gain: 0.07 },
    { freq: 170, duration: 0.12, type: "sawtooth", gain: 0.07, delay: 0.08 }
  ])
});

function defaultAudioContextFactory() {
  if (typeof globalThis === "undefined") return null;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  return Ctx ? new Ctx() : null;
}

export function getSfxPattern(eventName) {
  const pattern = SFX_PATTERNS[eventName];
  if (!pattern) {
    throw new Error(`지원하지 않는 사운드 이벤트입니다: ${eventName}`);
  }
  return pattern;
}

function normalizeVolume(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("volume은 유한한 숫자여야 합니다.");
  }
  if (value < 0 || value > 3) {
    throw new Error("volume은 0~3 범위여야 합니다.");
  }
  return value;
}

export function createSfxManager({
  enabled = true,
  volume = 2.2,
  createAudioContext = defaultAudioContextFactory
} = {}) {
  let isEnabled = Boolean(enabled);
  let audioContext = null;
  let volumeScale = normalizeVolume(volume);

  function ensureContext() {
    if (audioContext) return audioContext;
    audioContext = createAudioContext?.() ?? null;
    if (!audioContext) return null;
    if (typeof audioContext.resume === "function" && audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  }

  function play(eventName) {
    if (!isEnabled) return false;
    const context = ensureContext();
    if (!context) return false;
    const pattern = getSfxPattern(eventName);
    const baseTime = typeof context.currentTime === "number" ? context.currentTime : 0;

    for (const note of pattern) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const startAt = baseTime + (note.delay ?? 0);
      const stopAt = startAt + note.duration;

      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, startAt);

      const targetGain = Math.min(0.32, note.gain * volumeScale);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(targetGain, startAt + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(startAt);
      osc.stop(stopAt);
    }
    return true;
  }

  return {
    play,
    isEnabled() {
      return isEnabled;
    },
    setEnabled(next) {
      isEnabled = Boolean(next);
    },
    getVolume() {
      return volumeScale;
    },
    setVolume(next) {
      volumeScale = normalizeVolume(next);
      return volumeScale;
    },
    toggle() {
      isEnabled = !isEnabled;
      return isEnabled;
    }
  };
}
