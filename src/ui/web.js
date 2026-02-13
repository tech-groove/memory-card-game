import { CardState, GameStatus } from "../core/types.js";
import { getCardArtDataUri } from "./card-art.js";
import { createSfxManager, SFX_EVENTS } from "./sfx.js";

export function isCardDisabled(card, state) {
  return (
    state.lock ||
    state.status !== GameStatus.PLAYING ||
    card.state !== CardState.FACE_DOWN
  );
}

export function getBoardColumns(deckSize) {
  if (!Number.isInteger(deckSize) || deckSize <= 0) return 4;
  if (deckSize <= 16) return 4;
  if (deckSize <= 24) return 6;
  return 8;
}

export function getCardAspectRatio(difficulty) {
  return "1 / 1";
}

export function getComboText(combo) {
  if (!Number.isInteger(combo) || combo < 2) return "";
  return `Combo x${combo}!`;
}

function safeComboBonus(rules) {
  const value = Number(rules?.comboBonus ?? 0);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.trunc(value);
}

export function getScoreFeedback(previous, next, rules = {}) {
  if (!previous || !next) return null;
  if (next.moves <= previous.moves) return null;

  const delta = next.score - previous.score;
  if (next.combo > previous.combo) {
    const comboBonus = Math.max(0, (next.combo - 1) * safeComboBonus(rules));
    const total = Math.max(0, delta);
    if (comboBonus > 0) {
      return {
        tone: "positive",
        text: `+${total}점 (콤보 보너스 +${comboBonus})`,
      };
    }
    return {
      tone: "positive",
      text: `+${total}점`,
    };
  }

  if (delta < 0) {
    return {
      tone: "negative",
      text: `${delta}점`,
    };
  }
  if (delta === 0) {
    return {
      tone: "neutral",
      text: "0점",
    };
  }
  return {
    tone: "positive",
    text: `+${delta}점`,
  };
}

export function getModalContent(state) {
  if (state.status === GameStatus.CLEARED) {
    return {
      title: "승리!",
      description: `최종 점수 ${state.score}점 · 이동 ${state.moves}회 · 최고 콤보 x${state.bestCombo}`,
    };
  }
  if (state.status === GameStatus.GAME_OVER) {
    return {
      title: "게임 오버",
      description: `이동 제한(${state.maxMoves ?? "-"})에 도달했어요. 점수 ${state.score}점 · 최고 콤보 x${state.bestCombo}`,
    };
  }
  return null;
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
  front.textContent = "✦";

  const back = document.createElement("span");
  back.className = "card__face card__face--back";
  const art = document.createElement("img");
  art.className = "card__art";
  art.src = getCardArtDataUri(card.pairId);
  art.alt = "";
  art.draggable = false;
  back.append(art);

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

function createModal(content) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  const title = document.createElement("h2");
  title.className = "modal__title";
  title.textContent = content.title;

  const desc = document.createElement("p");
  desc.className = "modal__desc";
  desc.textContent = content.description;

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.dataset.action = "restart";
  restartButton.className = "modal__restart";
  restartButton.textContent = "다시 하기";

  modal.append(title, desc, restartButton);
  backdrop.append(modal);
  return backdrop;
}

export function render(root, state, difficultyPresets = {}, uiState = {}) {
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

  const soundButton = document.createElement("button");
  soundButton.type = "button";
  soundButton.dataset.action = "toggle-sound";
  soundButton.className = "toolbar__button toolbar__button--ghost";
  soundButton.textContent = `SFX ${uiState.soundEnabled ? "ON" : "OFF"}`;

  toolbar.append(levelLabel, restartButton, resetButton, soundButton);

  const info = document.createElement("p");
  info.className = "status";
  const maxMovesText = state.maxMoves === null ? "-" : String(state.maxMoves);
  info.textContent = `Moves: ${state.moves}/${maxMovesText} | Score: ${state.score} | Combo: x${state.combo}`;

  section.append(title, toolbar, info);

  if (uiState.comboText) {
    const comboOverlay = document.createElement("div");
    comboOverlay.className = "combo-overlay";
    const comboContent = document.createElement("div");
    comboContent.className = "combo-popup";
    comboContent.textContent = uiState.comboText;
    comboOverlay.append(comboContent);
    section.append(comboOverlay);
  }

  const board = document.createElement("div");
  board.className = "board";
  board.style.setProperty(
    "--board-cols",
    String(getBoardColumns(state.deck.length)),
  );
  board.style.setProperty(
    "--card-aspect",
    getCardAspectRatio(state.difficulty),
  );
  for (const card of state.deck) {
    board.append(createCardButton(card, state));
  }
  section.append(board);

  const modalContent = getModalContent(state);
  if (modalContent) {
    section.append(createModal(modalContent));
  }

  if (uiState.scoreFeedback?.text) {
    const popupWrap = document.createElement("div");
    popupWrap.className = "score-popup-wrap";
    const popup = document.createElement("div");
    popup.className = `score-popup score-popup--${uiState.scoreFeedback.tone ?? "neutral"}`;
    popup.textContent = uiState.scoreFeedback.text;
    popupWrap.append(popup);
    section.append(popupWrap);
  }

  root.replaceChildren(section);
}

function detectAndPlaySfx(previous, next, sfx) {
  if (!previous) return;
  if (next.selected.length > previous.selected.length) {
    sfx.play(SFX_EVENTS.FLIP);
  }
  if (next.moves > previous.moves) {
    if (next.combo > previous.combo) {
      sfx.play(SFX_EVENTS.MATCH);
    } else {
      sfx.play(SFX_EVENTS.MISMATCH);
    }
  }
  if (
    previous.status !== GameStatus.CLEARED &&
    next.status === GameStatus.CLEARED
  ) {
    sfx.play(SFX_EVENTS.WIN);
  }
  if (
    previous.status !== GameStatus.GAME_OVER &&
    next.status === GameStatus.GAME_OVER
  ) {
    sfx.play(SFX_EVENTS.GAME_OVER);
  }
}

export function mountWebGame(root, controller) {
  if (!root) throw new Error("root 엘리먼트가 필요합니다.");
  if (!controller) throw new Error("controller가 필요합니다.");

  const difficultyPresets = controller.getDifficultyPresets?.() ?? {};
  const sfx = createSfxManager({ enabled: true });

  let selectedDifficulty = "normal";
  let currentState = controller.getState();
  let comboText = "";
  let scoreFeedback = null;
  let comboTimer = null;
  let scoreTimer = null;

  function clearComboTimer() {
    if (comboTimer !== null) {
      clearTimeout(comboTimer);
      comboTimer = null;
    }
  }

  function clearScoreTimer() {
    if (scoreTimer !== null) {
      clearTimeout(scoreTimer);
      scoreTimer = null;
    }
  }

  function draw() {
    render(root, currentState, difficultyPresets, {
      soundEnabled: sfx.isEnabled(),
      comboText,
      scoreFeedback,
    });
  }

  function showComboFlash(combo) {
    const nextText = getComboText(combo);
    if (!nextText) return;
    comboText = nextText;
    clearComboTimer();
    comboTimer = setTimeout(() => {
      comboText = "";
      draw();
    }, 900);
  }

  function showScoreFeedback(nextFeedback) {
    if (!nextFeedback?.text) return;
    scoreFeedback = nextFeedback;
    clearScoreTimer();
    scoreTimer = setTimeout(() => {
      scoreFeedback = null;
      draw();
    }, 1200);
  }

  const unsubscribe = controller.subscribe((state) => {
    const previous = currentState;
    detectAndPlaySfx(previous, state, sfx);
    const nextFeedback = getScoreFeedback(
      previous,
      state,
      controller.getActiveRules?.(),
    );
    if (nextFeedback) {
      showScoreFeedback(nextFeedback);
    }
    if (state.moves > previous.moves && state.combo > previous.combo) {
      showComboFlash(state.combo);
    }
    if (state.difficulty in difficultyPresets) {
      selectedDifficulty = state.difficulty;
    }
    currentState = state;
    draw();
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
    if (action === "toggle-sound") {
      sfx.toggle();
      draw();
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
    clearComboTimer();
    clearScoreTimer();
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    unsubscribe();
  };
}
