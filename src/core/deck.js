import { CardState } from "./types.js";

function validateSize(size) {
  if (!Number.isInteger(size)) {
    throw new Error("size는 정수여야 합니다.");
  }
  if (size < 2 || size > 52 || size % 2 !== 0) {
    throw new Error("size는 2~52 범위의 짝수여야 합니다.");
  }
}

function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function shuffle(items, rand) {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

export function createDeck(size, options = {}) {
  validateSize(size);
  const pairCount = size / 2;
  const rand = options.seed === undefined ? Math.random : createRng(options.seed);

  const cards = [];
  for (let i = 0; i < pairCount; i += 1) {
    const pairId = `pair-${i}`;
    cards.push(
      { id: `${pairId}-a`, pairId, state: CardState.FACE_DOWN },
      { id: `${pairId}-b`, pairId, state: CardState.FACE_DOWN }
    );
  }

  return shuffle(cards, rand);
}
