import { createGameController } from "./app/controller.js";
import { mountWebGame } from "./ui/web.js";

export function bootstrapForBrowser(root) {
  const controller = createGameController();
  mountWebGame(root, controller);
  controller.startWithDifficulty("normal");
  return controller;
}

if (typeof document !== "undefined") {
  const root = document.querySelector("#app");
  if (root) bootstrapForBrowser(root);
}
