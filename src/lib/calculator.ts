/** Lógica pura de la calculadora del examen (4 operaciones, raíz, %, +/− y memoria). */

export type CalcOp = "+" | "-" | "*" | "/";
export type CalcKey =
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
  | "."
  | CalcOp
  | "="
  | "sqrt"
  | "pct"
  | "neg"
  | "C"
  | "CE"
  | "back"
  | "MC"
  | "MR"
  | "M+"
  | "M-";

export interface CalcState {
  display: string;
  acc: number | null;
  op: CalcOp | null;
  /** El siguiente dígito empieza un número nuevo. */
  fresh: boolean;
  /** Hay un segundo operando introducido desde la última operación. */
  pending: boolean;
  memory: number;
  error: boolean;
}

export const CALC_INITIAL: CalcState = {
  display: "0",
  acc: null,
  op: null,
  fresh: true,
  pending: false,
  memory: 0,
  error: false,
};

const MAX_DIGITS = 14;

function format(n: number): string | null {
  if (!Number.isFinite(n)) return null;
  const rounded = Number.parseFloat(n.toPrecision(12));
  const text = String(Object.is(rounded, -0) ? 0 : rounded);
  return text.length > 16 ? rounded.toExponential(8) : text;
}

function apply(a: number, op: CalcOp, b: number): number {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return b === 0 ? Number.NaN : a / b;
}

function fail(state: CalcState): CalcState {
  return { ...CALC_INITIAL, memory: state.memory, display: "Error", error: true };
}

function show(state: CalcState, value: number, patch: Partial<CalcState>): CalcState {
  const text = format(value);
  if (text === null) return fail(state);
  return { ...state, display: text, ...patch };
}

export function calcReduce(prev: CalcState, key: CalcKey): CalcState {
  if (key === "C") return { ...CALC_INITIAL, memory: prev.memory };
  if (key === "MC") return { ...prev, memory: 0 };

  // Tras un error solo se puede seguir escribiendo un número nuevo.
  const state = prev.error ? { ...CALC_INITIAL, memory: prev.memory } : prev;
  const current = Number.parseFloat(state.display);

  if (/^[0-9]$/.test(key)) {
    if (state.fresh) return { ...state, display: key, fresh: false, pending: true };
    if (state.display.replace(/[-.]/g, "").length >= MAX_DIGITS) return state;
    return {
      ...state,
      display: state.display === "0" ? key : state.display + key,
      pending: true,
    };
  }

  switch (key) {
    case ".":
      if (state.fresh) return { ...state, display: "0.", fresh: false, pending: true };
      return state.display.includes(".") ? state : { ...state, display: `${state.display}.` };
    case "+":
    case "-":
    case "*":
    case "/": {
      if (state.op && state.acc !== null && state.pending) {
        const result = apply(state.acc, state.op, current);
        const next = show(state, result, { fresh: true, pending: false });
        return next.error ? next : { ...next, acc: Number.parseFloat(next.display), op: key };
      }
      return { ...state, acc: current, op: key, fresh: true, pending: false };
    }
    case "=": {
      if (!state.op || state.acc === null) return { ...state, fresh: true, pending: false };
      return show(state, apply(state.acc, state.op, current), {
        acc: null,
        op: null,
        fresh: true,
        pending: false,
      });
    }
    case "sqrt":
      return current < 0 ? fail(state) : show(state, Math.sqrt(current), { fresh: true, pending: true });
    case "pct": {
      const value = state.op && state.acc !== null ? (state.acc * current) / 100 : current / 100;
      return show(state, value, { fresh: true, pending: true });
    }
    case "neg":
      return current === 0 ? state : show(state, -current, { pending: true });
    case "back": {
      if (state.fresh) return state;
      const cut = state.display.slice(0, -1);
      return { ...state, display: cut === "" || cut === "-" ? "0" : cut };
    }
    case "CE":
      return { ...state, display: "0", fresh: true };
    case "MR":
      return show(state, state.memory, { fresh: true, pending: true });
    case "M+":
      return { ...state, memory: state.memory + current, fresh: true };
    case "M-":
      return { ...state, memory: state.memory - current, fresh: true };
    default:
      return state;
  }
}

/** Tecla física → tecla de la calculadora (null si no aplica). */
export function calcKeyFromKeyboard(key: string): CalcKey | null {
  if (/^[0-9]$/.test(key)) return key as CalcKey;
  if (key === "." || key === ",") return ".";
  if (key === "+" || key === "-" || key === "*" || key === "/") return key;
  if (key === "x" || key === "X") return "*";
  if (key === "Enter" || key === "=") return "=";
  if (key === "%") return "pct";
  if (key === "Backspace") return "back";
  if (key === "Delete") return "C";
  return null;
}
