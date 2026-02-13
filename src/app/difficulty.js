export const DIFFICULTY_PRESETS = Object.freeze({
  easy: Object.freeze({
    size: 8,
    mismatchDelayMs: 900,
    matchScore: 120,
    mismatchPenalty: 10,
    comboBonus: 30,
    maxMoves: 24
  }),
  normal: Object.freeze({
    size: 16,
    mismatchDelayMs: 800,
    matchScore: 100,
    mismatchPenalty: 15,
    comboBonus: 25,
    maxMoves: 40
  }),
  hard: Object.freeze({
    size: 24,
    mismatchDelayMs: 650,
    matchScore: 90,
    mismatchPenalty: 25,
    comboBonus: 20,
    maxMoves: 52
  })
});

export function getDifficultyPreset(name, presets = DIFFICULTY_PRESETS) {
  const preset = presets[name];
  if (!preset) {
    throw new Error(`지원하지 않는 난이도입니다: ${name}`);
  }
  return preset;
}
