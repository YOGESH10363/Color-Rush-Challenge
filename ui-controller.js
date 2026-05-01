export class UIController {
  constructor(root) {
    this.root = root;
    this.currentScreen = null;
    this.lastChoiceSignature = "";

    this.elements = {
      screens: Array.from(root.querySelectorAll("[data-screen]")),
      homeHighScore: root.querySelector("[data-home-high-score]"),
      homeSoundState: root.querySelector("[data-home-sound-state]"),
      soundLabel: root.querySelector("[data-sound-label]"),
      liveHighScore: root.querySelector("[data-live-high-score]"),
      score: root.querySelector("[data-score]"),
      speed: root.querySelector("[data-speed]"),
      roundTime: root.querySelector("[data-round-time]"),
      timerFill: root.querySelector("[data-timer-fill]"),
      targetSwatch: root.querySelector("[data-target-swatch]"),
      targetLabel: root.querySelector("[data-target-label]"),
      targetCallout: root.querySelector("[data-target-callout]"),
      choices: root.querySelector("[data-choices]"),
      gameMessage: root.querySelector("[data-game-message]"),
      finalScore: root.querySelector("[data-final-score]"),
      gameoverHighScore: root.querySelector("[data-gameover-high-score]"),
      bestStatus: root.querySelector("[data-best-status]"),
      resultMessage: root.querySelector("[data-result-message]"),
      shareButton: root.querySelector('[data-action="share"]'),
      shareLabel: root.querySelector("[data-share-label]"),
    };

    if (!navigator.share && this.elements.shareLabel) {
      this.elements.shareLabel.textContent = "Copy Score";
    }
  }

  bindActions(handlers) {
    this.root
      .querySelector('[data-action="start"]')
      ?.addEventListener("click", handlers.onStart);
    this.root
      .querySelector('[data-action="retry"]')
      ?.addEventListener("click", handlers.onRetry);
    this.root
      .querySelector('[data-action="home"]')
      ?.addEventListener("click", handlers.onHome);
    this.root
      .querySelector('[data-action="share"]')
      ?.addEventListener("click", handlers.onShare);
    this.root
      .querySelector('[data-action="toggle-sound"]')
      ?.addEventListener("click", handlers.onToggleSound);

    this.elements.choices?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-color-id]");

      if (!button) {
        return;
      }

      handlers.onChoice(button.dataset.colorId);
    });
  }

  render(state) {
    this.switchScreen(state.screen);
    this.elements.homeHighScore.textContent = String(state.highScore);
    this.elements.homeSoundState.textContent = state.soundEnabled
      ? "Audio On"
      : "Audio Off";
    this.elements.soundLabel.textContent = state.soundEnabled
      ? "Audio On"
      : "Audio Off";
    this.elements.liveHighScore.textContent = String(state.highScore);
    this.elements.score.textContent = String(state.score);
    this.elements.speed.textContent = `x${state.speedMultiplier.toFixed(2)}`;
    this.elements.roundTime.textContent = `${(state.roundDuration / 1000).toFixed(1)}s`;
    this.elements.timerFill.style.transform = `scaleX(${state.timerProgress})`;
    this.elements.gameMessage.textContent = state.gameMessage;
    this.elements.finalScore.textContent = String(state.score);
    this.elements.gameoverHighScore.textContent = String(state.highScore);
    this.elements.bestStatus.textContent = state.isNewBest
      ? "New best run"
      : "Chase the record";
    this.elements.resultMessage.textContent = state.resultMessage;

    if (state.currentColor) {
      const uppercaseLabel = state.currentColor.label.toUpperCase();
      this.elements.targetLabel.textContent = uppercaseLabel;
      this.elements.targetCallout.textContent = state.currentColor.label;
      this.elements.targetSwatch.style.background = state.currentColor.hex;
      this.elements.targetSwatch.style.color = this.getReadableTextColor(
        state.currentColor.hex,
      );
    } else {
      this.elements.targetLabel.textContent = "READY?";
      this.elements.targetCallout.textContent = "Ready?";
      this.elements.targetSwatch.style.background =
        "linear-gradient(135deg, rgba(255, 183, 3, 0.35), rgba(67, 217, 196, 0.2))";
      this.elements.targetSwatch.style.color = "var(--text-main)";
    }

    this.renderChoices(state.choices);
  }

  switchScreen(screenName) {
    if (this.currentScreen === screenName) {
      return;
    }

    this.currentScreen = screenName;

    for (const screen of this.elements.screens) {
      const isActive = screen.dataset.screen === screenName;
      screen.hidden = !isActive;
      screen.classList.toggle("screen-active", isActive);
    }
  }

  renderChoices(choices) {
    const signature = choices.map((choice) => choice.id).join("|");

    if (signature === this.lastChoiceSignature) {
      return;
    }

    this.lastChoiceSignature = signature;
    this.elements.choices.replaceChildren(
      ...choices.map((choice, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "choice-button";
        button.dataset.colorId = choice.id;
        button.setAttribute("aria-label", `Choose ${choice.label}`);
        button.style.setProperty("--choice-color", choice.hex);
        button.style.setProperty(
          "--choice-ink",
          this.getReadableTextColor(choice.hex),
        );
        button.innerHTML = `
          <span class="choice-label">${choice.label}</span>
          <span class="choice-index">${index + 1}</span>
        `;
        return button;
      }),
    );
  }

  getReadableTextColor(hex) {
    const color = hex.replace("#", "");
    const red = Number.parseInt(color.slice(0, 2), 16);
    const green = Number.parseInt(color.slice(2, 4), 16);
    const blue = Number.parseInt(color.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
    return brightness > 150 ? "#102039" : "#eff5ff";
  }
}
