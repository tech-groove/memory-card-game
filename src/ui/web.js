import { CardState } from "../core/types.js";

const CARD_ARTS = Object.freeze([
  "🐶",
  "🐱",
  "🦊",
  "🐼",
  "🐸",
  "🐵",
  "🦁",
  "🐨",
  "🐙",
  "🦋",
  "🐢",
  "🦄",
  "🐧",
  "🐠",
  "🦕",
  "🦖",
  "🌵",
  "🌻",
  "🍎",
  "🍓",
  "🍋",
  "🍇",
  "⚽",
  "🎲",
  "🎯",
  "🚗"
]);

function parsePairIndex(pairId) {
  const match = /^pair-(\d+)$/.exec(pairId ?? "");
  return match ? Number(match[1]) : NaN;
}

export function getCardArt(pairId) {
  const index = parsePairIndex(pairId);
  if (!Number.isInteger(index) || index < 0) return "🎴";
  return CARD_ARTS[index % CARD_ARTS.length];
}

export function isCardDisabled(card, state) {
  return state.lock || state.status !== "playing" || card.state !== CardState.FACE_DOWN;
}

export function getBoardColumns(deckSize) {
  if (!Number.isInteger(deckSize) || deckSize <= 0) return 4;
  if (deckSize <= 8) return 4;
  if (deckSize <= 16) return 4;
  if (deckSize <= 24) return 6;
  return 8;
}

function createCardButton(card, state) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `card card--${card.state}`;
  button.dataset.cardId = card.id;
  button.disabled = isCardDisabled(card, state);
  button.setAttribute("aria-label", `카드 ${card.id}`);

  const inner = document.createElement("span");
  inner.className = "card__inner";

  const front = document.createElement("span");
  front.className = "card__face card__face--front";
  front.textContent = "🂠";

  const back = document.createElement("span");
  back.className = "card__face card__face--back";
  back.textContent = getCardArt(card.pairId);

  inner.append(front, back);
  button.append(inner);
  return button;
}

function appendDifficultyOptions(select, presets) {
  for (const name of Object.keys(presets)) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.append(option);
  }
}

export function render(root, state, difficultyPresets = {}) {
  const section = document.createElement("section");
  section.className = "game";

  const title = document.createElement("h1");
  title.textContent = "Memory Card Game";

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const levelLabel = document.createElement("label");
  levelLabel.className = "toolbar__label";
  levelLabel.textContent = "난이도";

  const levelSelect = document.createElement("select");
  levelSelect.className = "toolbar__select";
  levelSelect.dataset.action = "difficulty";
  appendDifficultyOptions(levelSelect, difficultyPresets);
  if (state.difficulty in difficultyPresets) {
    levelSelect.value = state.difficulty;
  } else if (levelSelect.options.length > 0) {
    levelSelect.value = levelSelect.options[0].value;
  }
  levelLabel.append(levelSelect);

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.dataset.action = "restart";
  restartButton.className = "toolbar__button";
  restartButton.textContent = "새 게임";

  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.dataset.action = "reset";
  resetButton.className = "toolbar__button toolbar__button--ghost";
  resetButton.textContent = "리셋";

  toolbar.append(levelLabel, restartButton, resetButton);

  const info = document.createElement("p");
  info.className = "status";
  info.textContent = `Moves: ${state.moves} | Score: ${state.score} | Status: ${state.status}${
    state.lock ? " (locked)" : ""
  }`;

  const board = document.createElement("div");
  board.className = "board";
  board.style.setProperty("--board-cols", String(getBoardColumns(state.deck.length)));
  for (const card of state.deck) {
    board.append(createCardButton(card, state));
  }

  section.append(title, toolbar, info, board);
  root.replaceChildren(section);
}

export function mountWebGame(root, controller) {
  if (!root) throw new Error("root 엘리먼트가 필요합니다.");
  if (!controller) throw new Error("controller가 필요합니다.");

  const difficultyPresets = controller.getDifficultyPresets?.() ?? {};
  let selectedDifficulty = "normal";

  const unsubscribe = controller.subscribe((state) => {
    if (state.difficulty in difficultyPresets) {
      selectedDifficulty = state.difficulty;
    }
    render(root, state, difficultyPresets);
  });

  function onClick(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest("button");
    if (!button) return;

    const action = button.dataset.action;
    if (action === "restart") {
      controller.startWithDifficulty?.(selectedDifficulty);
      return;
    }
    if (action === "reset") {
      controller.reset();
      return;
    }

    const cardId = button.dataset.cardId;
    if (cardId) controller.flip(cardId);
  }

  function onChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.dataset.action !== "difficulty") return;
    selectedDifficulty = target.value;
    controller.startWithDifficulty?.(selectedDifficulty);
  }

  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);

  return () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    unsubscribe();
  };
}
