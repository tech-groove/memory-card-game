import { createDeck } from "./deck.js";
import { CardState, GameStatus } from "./types.js";

export function getInitialState() {
  return {
    deck: [],
    selected: [],
    moves: 0,
    lock: false,
    status: GameStatus.IDLE
  };
}

function indexById(deck, cardId) {
  return deck.findIndex((card) => card.id === cardId);
}

function allMatched(deck) {
  return deck.length > 0 && deck.every((card) => card.state === CardState.MATCHED);
}

function validateSelected(state) {
  if (state.selected.length > 2) {
    throw new Error("selected는 최대 2개여야 합니다.");
  }
}

export function reducer(state, action) {
  switch (action.type) {
    case "START": {
      const deck = createDeck(action.payload.size, action.payload.options);
      return {
        deck,
        selected: [],
        moves: 0,
        lock: false,
        status: GameStatus.PLAYING
      };
    }
    case "RESET":
      return getInitialState();
    case "FLIP": {
      if (state.lock || state.status !== GameStatus.PLAYING) return state;
      if (state.selected.length >= 2) return state;

      const idx = indexById(state.deck, action.payload.cardId);
      if (idx < 0) return state;

      const card = state.deck[idx];
      if (card.state !== CardState.FACE_DOWN) return state;

      const deck = [...state.deck];
      deck[idx] = { ...card, state: CardState.FACE_UP };
      const selected = [...state.selected, card.id];
      const next = { ...state, deck, selected };
      validateSelected(next);
      return next;
    }
    case "RESOLVE_MATCH": {
      if (state.selected.length !== 2) return state;
      const ids = new Set(state.selected);
      const selectedCards = state.deck.filter((card) => ids.has(card.id));
      if (selectedCards.length !== 2) return state;
      if (selectedCards[0].pairId !== selectedCards[1].pairId) return state;

      const deck = state.deck.map((card) =>
        ids.has(card.id) ? { ...card, state: CardState.MATCHED } : card
      );
      const status = allMatched(deck) ? GameStatus.CLEARED : GameStatus.PLAYING;
      return {
        ...state,
        deck,
        selected: [],
        moves: state.moves + 1,
        lock: false,
        status
      };
    }
    case "LOCK":
      if (state.status !== GameStatus.PLAYING) return state;
      return { ...state, lock: true };
    case "RESOLVE_MISMATCH": {
      if (state.selected.length !== 2) return { ...state, lock: false };
      const ids = new Set(state.selected);
      const deck = state.deck.map((card) =>
        ids.has(card.id) ? { ...card, state: CardState.FACE_DOWN } : card
      );
      return {
        ...state,
        deck,
        selected: [],
        moves: state.moves + 1,
        lock: false
      };
    }
    default:
      return state;
  }
}
