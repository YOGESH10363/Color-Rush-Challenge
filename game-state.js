import { GAME_CONFIG } from "../config.js";

export function createInitialGameState() {
  return {
    screen: "home",
    isRunning: false,
    score: 0,
    highScore: 0,
    roundDuration: GAME_CONFIG.initialRoundDuration,
    speedMultiplier: 1,
    soundEnabled: true,
    currentColor: null,
    choices: [],
    timerProgress: 1,
    gameMessage: "Build your streak before the rush takes over.",
    resultMessage: "One wrong tap ended the streak.",
    isNewBest: false,
  };
}
