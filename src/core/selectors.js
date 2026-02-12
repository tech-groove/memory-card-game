import { CardState } from "./types.js";

export function getCardById(state, cardId) {
  return state.deck.find((card) => card.id === cardId) ?? null;
}

export function areTwoSelectedMatching(state) {
  if (state.selected.length !== 2) return false;
  const first = getCardById(state, state.selected[0]);
  const second = getCardById(state, state.selected[1]);
  if (!first || !second) return false;
  return first.pairId === second.pairId;
}

export function getVisibleCards(state) {
  return state.deck.filter((card) => card.state !== CardState.FACE_DOWN);
}
