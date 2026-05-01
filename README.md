# Color Rush Challenge

Mobile-first starter for a fast reaction game built with plain HTML, CSS, and JavaScript.

## What is included

- Home, Game, and Game Over screens
- Central `GameManager` for round flow and difficulty scaling
- Dedicated state object for score, speed, timer, and settings
- `localStorage` persistence for high score and sound preference
- Lightweight Web Audio beeps for start, correct tap, and game over
- Responsive dark UI with thumb-friendly tap targets

## Project structure

```text
index.html
styles/
  main.css
src/
  app.js
  config.js
  core/game-manager.js
  services/audio.js
  services/storage.js
  state/game-state.js
  ui/ui-controller.js
```

## Run locally

Open [index.html](C:/Users/YOGESH/Desktop/Color%20Rush%20Challenge/index.html) in a browser, or serve the folder with any static server.

## Mobile path

1. Finish gameplay polish in this web build.
2. Wrap it with Capacitor or Cordova.
3. Add app icon, splash screen, and share integration.
4. Publish APK or Play Store build later.
