import { CardState } from "../core/types.js";

export function cardLabel(card) {
  if (card.state === CardState.FACE_DOWN) return "?";
  return card.pairId.replace("pair-", "");
}

export function isCardDisabled(card, state) {
  return state.lock || state.status !== "playing" || card.state !== CardState.FACE_DOWN;
}

export function render(root, state) {
  const deckHtml = state.deck
    .map((card) => {
      const disabled = isCardDisabled(card, state);
      return `
        <button
          type="button"
          class="card card--${card.state}"
          data-card-id="${card.id}"
          aria-label="card ${card.id}"
          ${disabled ? "disabled" : ""}
        >${cardLabel(card)}</button>
      `;
    })
    .join("");

  root.innerHTML = `
    <section>
      <h1>Memory Card Game</h1>
      <p>Moves: ${state.moves}</p>
      <p>Status: ${state.status}${state.lock ? " (locked)" : ""}</p>
      <div class="board">${deckHtml}</div>
      <button type="button" data-action="reset">Reset</button>
    </section>
  `;
}

export function mountWebGame(root, controller) {
  if (!root) throw new Error("root 엘리먼트가 필요합니다.");
  if (!controller) throw new Error("controller가 필요합니다.");

  const unsubscribe = controller.subscribe((state) => {
    render(root, state);
  });

  root.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const action = target.getAttribute("data-action");
    if (action === "reset") {
      controller.reset();
      return;
    }

    const cardId = target.getAttribute("data-card-id");
    if (cardId) controller.flip(cardId);
  });

  return unsubscribe;
}
