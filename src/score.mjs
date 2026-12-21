// A standard word is five characters. Convert characters per second to WPM.
const WPM_FACTOR = 60 / 5;

export class Test {
  constructor(duration, target) {
    this.duration = duration;
    this.target = target;
    this.start = null;
    this.typed = "";
    this.correct = 0;
    this.errors = 0;
    this.total = 0;
    this.points = [];
    this.lastErrors = 0;
  }
  tick(now) {
    if (this.start === null) return false;
    const seconds = Math.min(
      this.duration,
      Math.floor((now - this.start) / 1000),
    );
    while (this.points.length < seconds) {
      const t = this.points.length + 1;
      this.points.push({
        t,
        wpm: (this.correct * WPM_FACTOR) / t,
        raw: (this.total * WPM_FACTOR) / t,
        errors: this.errors - this.lastErrors,
      });
      this.lastErrors = this.errors;
    }
    return seconds === this.duration;
  }
  key(c, now) {
    if (this.tick(now)) return;
    const n = this.typed.length;
    if (c === "Backspace") {
      if (n && this.typed[n - 1] === this.target[n - 1]) this.correct--;
      this.typed = this.typed.slice(0, -1);
    } else if (n < this.target.length && /^[a-zA-Z ]$/.test(c)) {
      this.start ??= now;
      this.total++;
      if (c === this.target[n]) this.correct++;
      else this.errors++;
      this.typed += c;
    }
  }
  result() {
    const { duration, correct, total, errors, points } = this;
    return {
      duration,
      correct,
      total,
      errors,
      points,
      accuracy: Math.round((100 * (total - errors)) / Math.max(total, 1)),
      wpm: Math.round((correct * WPM_FACTOR) / duration),
      raw: Math.round((total * WPM_FACTOR) / duration),
    };
  }
}
