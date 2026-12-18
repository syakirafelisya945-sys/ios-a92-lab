// Mesin kalkulator: eksekusi berurutan seperti kalkulator klasik (gaya iOS).

export function formatCalc(n) {
  if (!Number.isFinite(n)) return "Error";
  if (Object.is(n, -0)) n = 0;
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
    return n
      .toExponential(5)
      .replace(/\.?0+e/, "e")
      .replace("e+", "e");
  }
  let s = Number(n.toPrecision(12)).toString();
  if (s.includes("e"))
    s = n
      .toExponential(5)
      .replace(/\.?0+e/, "e")
      .replace("e+", "e");
  return s;
}

function applyOp(a, b, op) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

export class CalcEngine {
  constructor() {
    this.clear();
  }

  clear() {
    this.display = "0";
    this.acc = null;
    this.pending = null;
    this.waiting = false; // layar baru saja dihitung / operator ditekan
    this.lastOp = null;
    this.lastOperand = null;
    return this;
  }

  _set(n) {
    this.display = formatCalc(n);
  }

  number() {
    const n = Number(this.display);
    return Number.isFinite(n) ? n : 0;
  }

  digit(d) {
    if (!/^[0-9]$/.test(String(d))) return this;
    if (this.display === "Error") this.clear();
    if (this.waiting) {
      this.display = String(d);
      this.waiting = false;
    } else if (this.display === "0") {
      this.display = String(d);
    } else if (this.display.replace("-", "").replace(".", "").length < 12) {
      this.display += String(d);
    }
    return this;
  }

  dot() {
    if (this.display === "Error") this.clear();
    if (this.waiting) {
      this.display = "0.";
      this.waiting = false;
    } else if (!this.display.includes(".")) {
      this.display += ".";
    }
    return this;
  }

  toggleSign() {
    if (this.display === "0" || this.display === "Error") return this;
    this.display = this.display.startsWith("-")
      ? this.display.slice(1)
      : "-" + this.display;
    return this;
  }

  percent() {
    if (this.display === "Error") return this;
    const n = this.number();
    if (
      this.pending &&
      this.acc !== null &&
      (this.pending === "+" || this.pending === "−")
    ) {
      this._set((this.acc * n) / 100);
    } else {
      this._set(n / 100);
    }
    return this;
  }

  operator(op) {
    if (!["+", "−", "×", "÷"].includes(op)) return this;
    if (this.display === "Error") return this.clear();
    const value = this.number();
    if (this.pending !== null && this.acc !== null && !this.waiting) {
      const result = applyOp(this.acc, value, this.pending);
      if (!Number.isFinite(result)) {
        this.display = "Error";
        this.acc = null;
        this.pending = null;
        this.waiting = true;
        return this;
      }
      this._set(result);
      this.acc = result;
    } else if (this.acc === null || this.waiting) {
      this.acc =
        this.acc === null
          ? value
          : this.waiting && this.pending === null
            ? value
            : this.acc;
      if (this.pending === null) this.acc = value;
    }
    this.pending = op;
    this.waiting = true;
    this.lastOp = null;
    this.lastOperand = null;
    return this;
  }

  equals() {
    if (this.display === "Error") return this.clear();
    if (this.pending !== null && this.acc !== null) {
      const operand = this.waiting ? this.acc : this.number();
      const op = this.pending;
      const result = applyOp(this.acc, operand, op);
      this.lastOp = op;
      this.lastOperand = operand;
      this.pending = null;
      this.acc = null;
      this.waiting = true;
      this._set(result);
      if (this.display === "Error") this.waiting = true;
    } else if (this.lastOp !== null && this.lastOperand !== null) {
      const result = applyOp(this.number(), this.lastOperand, this.lastOp);
      this.waiting = true;
      this._set(result);
    }
    return this;
  }

  /** Hapus satu digit terakhir (gestur geser di iOS). */
  backspace() {
    if (this.waiting || this.display === "Error") return this;
    if (
      this.display.length <= 1 ||
      (this.display.length === 2 && this.display.startsWith("-"))
    ) {
      this.display = "0";
    } else {
      this.display = this.display.slice(0, -1);
    }
    return this;
  }
}

export function createCalc() {
  return new CalcEngine();
}
