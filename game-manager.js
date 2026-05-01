import { COLORS, GAME_CONFIG } from "../config.js";
import { createInitialGameState } from "../state/game-state.js";

export class GameManager {
  constructor({ storage, audio, onStateChange }) {
    this.storage = storage;
    this.audio = audio;
    this.onStateChange = onStateChange;
    this.state = createInitialGameState();
    this.rafId = null;
    this.sessionHighScoreBeaten = false;
  }

  hydrate() {
    this.state.highScore = this.storage.getHighScore();
    this.state.soundEnabled = this.storage.getSettings().soundEnabled;
    this.audio.setEnabled(this.state.soundEnabled);
    this.emit();
  }

  startGame() {
    this.cancelTimer();
    this.sessionHighScoreBeaten = false;
    this.state.screen = "game";
    this.state.isRunning = true;
    this.state.score = 0;
    this.state.roundDuration = GAME_CONFIG.initialRoundDuration;
    this.state.speedMultiplier = 1;
    this.state.timerProgress = 1;
    this.state.gameMessage = "Match the color before time runs out.";
    this.state.resultMessage = "One wrong tap ended the streak.";
    this.state.isNewBest = false;
    this.generateColor();
    void this.audio.playStart();
  }

  goHome() {
    this.cancelTimer();
    this.state.screen = "home";
    this.state.isRunning = false;
    this.state.choices = [];
    this.state.currentColor = null;
    this.state.timerProgress = 1;
    this.state.gameMessage = "Build your streak before the rush takes over.";
    this.emit();
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.audio.setEnabled(this.state.soundEnabled);
    this.storage.setSettings({ soundEnabled: this.state.soundEnabled });
    this.emit();
  }

  checkInput(colorId) {
    if (!this.state.isRunning || !this.state.currentColor) {
      return;
    }

    const isCorrect = colorId === this.state.currentColor.id;

    if (!isCorrect) {
      this.endGame("wrong");
      return;
    }

    this.updateScore();
    this.increaseDifficulty();
    this.state.gameMessage = "Nice. The next round gets faster.";
    void this.audio.playCorrect();
    this.generateColor();
  }

  getSnapshot() {
    return {
      ...this.state,
      currentColor: this.state.currentColor ? { ...this.state.currentColor } : null,
      choices: this.state.choices.map((choice) => ({ ...choice })),
    };
  }

  generateColor() {
    const target = this.pickRandomColor();
    const choices = this.buildChoices(target);

    this.state.currentColor = target;
    this.state.choices = this.shuffle(choices);
    this.state.timerProgress = 1;
    this.emit();
    this.startRoundTimer();
  }

  updateScore() {
    this.state.score += 1;

    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
      this.sessionHighScoreBeaten = true;
      this.storage.setHighScore(this.state.highScore);
    }
  }

  increaseDifficulty() {
    const nextDuration = Math.max(
      GAME_CONFIG.minRoundDuration,
      this.state.roundDuration - GAME_CONFIG.roundDurationStep,
    );

    this.state.roundDuration = nextDuration;
    this.state.speedMultiplier = Number(
      (GAME_CONFIG.initialRoundDuration / this.state.roundDuration).toFixed(2),
    );
  }

  endGame(reason) {
    this.cancelTimer();
    this.state.isRunning = false;
    this.state.screen = "gameover";
    this.state.isNewBest = this.sessionHighScoreBeaten;
    this.state.resultMessage =
      reason === "timeout"
        ? "Time ran out. The speed won this round."
        : "Wrong pick. One tap can end the run.";
    this.emit();

    if (reason === "wrong") {
      void this.audio.playWrong();
      return;
    }

    void this.audio.playGameOver();
  }

  startRoundTimer() {
    this.cancelTimer();
    const roundDuration = this.state.roundDuration;
    const startTime = performance.now();
    const deadline = startTime + roundDuration;

    const tick = (now) => {
      if (!this.state.isRunning) {
        return;
      }

      const remaining = Math.max(0, deadline - now);
      this.state.timerProgress = remaining / roundDuration;
      this.emit();

      if (remaining <= 0) {
        this.endGame("timeout");
        return;
      }

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  cancelTimer() {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  emit() {
    this.onStateChange?.(this.getSnapshot());
  }

  pickRandomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  buildChoices(target) {
    const otherChoices = this.shuffle(
      COLORS.filter((color) => color.id !== target.id),
    ).slice(0, GAME_CONFIG.choiceCount - 1);

    return [target, ...otherChoices];
  }

  shuffle(items) {
    const clone = [...items];

    for (let index = clone.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [clone[index], clone[randomIndex]] = [clone[randomIndex], clone[index]];
    }

    return clone;
  }
}
