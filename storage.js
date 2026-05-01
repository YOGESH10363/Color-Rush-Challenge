import { GAME_CONFIG } from "../config.js";

const DEFAULT_SETTINGS = {
  soundEnabled: true,
};

export class StorageService {
  getHighScore() {
    const rawValue = window.localStorage.getItem(GAME_CONFIG.storageKeys.highScore);
    const score = Number.parseInt(rawValue ?? "0", 10);
    return Number.isFinite(score) ? score : 0;
  }

  setHighScore(score) {
    window.localStorage.setItem(
      GAME_CONFIG.storageKeys.highScore,
      String(Math.max(0, score)),
    );
  }

  getSettings() {
    const rawValue = window.localStorage.getItem(GAME_CONFIG.storageKeys.settings);

    if (!rawValue) {
      return { ...DEFAULT_SETTINGS };
    }

    try {
      const parsed = JSON.parse(rawValue);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  setSettings(settings) {
    window.localStorage.setItem(
      GAME_CONFIG.storageKeys.settings,
      JSON.stringify({
        ...DEFAULT_SETTINGS,
        ...settings,
      }),
    );
  }
}
