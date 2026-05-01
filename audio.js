export class AudioService {
  constructor({ enabled = true } = {}) {
    this.enabled = enabled;
    this.context = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  async playStart() {
    return this.playSequence([
      { frequency: 540, duration: 0.06, type: "square" },
      { frequency: 760, duration: 0.08, type: "square" },
    ]);
  }

  async playCorrect() {
    return this.playSequence([
      { frequency: 660, duration: 0.06, type: "triangle" },
      { frequency: 880, duration: 0.08, type: "triangle" },
    ]);
  }

  async playWrong() {
    return this.playSequence([
      { frequency: 250, duration: 0.08, type: "sawtooth" },
      { frequency: 180, duration: 0.16, type: "sawtooth" },
    ]);
  }

  async playGameOver() {
    return this.playSequence([
      { frequency: 320, duration: 0.08, type: "square" },
      { frequency: 240, duration: 0.09, type: "square" },
      { frequency: 160, duration: 0.2, type: "square" },
    ]);
  }

  async playSequence(sequence) {
    if (!this.enabled) {
      return;
    }

    const context = await this.ensureContext();
    if (!context) {
      return;
    }

    let startAt = context.currentTime;

    for (const tone of sequence) {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.frequency, startAt);

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(0.16, startAt + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        startAt + tone.duration,
      );

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.start(startAt);
      oscillator.stop(startAt + tone.duration);

      startAt += tone.duration + 0.02;
    }
  }

  async ensureContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      return null;
    }

    if (!this.context) {
      this.context = new AudioContextClass();
    }

    if (this.context.state === "suspended") {
      try {
        await this.context.resume();
      } catch {
        return null;
      }
    }

    return this.context;
  }
}
