import { useReducer } from "react";

import { FloatingPanel } from "@/components/exam/tools/FloatingPanel";
import { CALC_INITIAL, calcKeyFromKeyboard, calcReduce, type CalcKey } from "@/lib/calculator";
import { cn } from "@/lib/utils";

const KEYS: { key: CalcKey; label: string; aria: string; kind?: "op" | "mem" | "eq" | "clear" }[] = [
  { key: "MC", label: "MC", aria: "Borrar memoria", kind: "mem" },
  { key: "MR", label: "MR", aria: "Recuperar memoria", kind: "mem" },
  { key: "M+", label: "M+", aria: "Sumar a la memoria", kind: "mem" },
  { key: "M-", label: "M−", aria: "Restar de la memoria", kind: "mem" },
  { key: "C", label: "C", aria: "Borrar todo", kind: "clear" },
  { key: "7", label: "7", aria: "7" },
  { key: "8", label: "8", aria: "8" },
  { key: "9", label: "9", aria: "9" },
  { key: "/", label: "÷", aria: "Dividir", kind: "op" },
  { key: "sqrt", label: "√", aria: "Raíz cuadrada", kind: "op" },
  { key: "4", label: "4", aria: "4" },
  { key: "5", label: "5", aria: "5" },
  { key: "6", label: "6", aria: "6" },
  { key: "*", label: "×", aria: "Multiplicar", kind: "op" },
  { key: "pct", label: "%", aria: "Porcentaje", kind: "op" },
  { key: "1", label: "1", aria: "1" },
  { key: "2", label: "2", aria: "2" },
  { key: "3", label: "3", aria: "3" },
  { key: "-", label: "−", aria: "Restar", kind: "op" },
  { key: "back", label: "⌫", aria: "Borrar el último dígito", kind: "clear" },
  { key: "neg", label: "±", aria: "Cambiar de signo", kind: "op" },
  { key: "0", label: "0", aria: "0" },
  { key: ".", label: ",", aria: "Coma decimal" },
  { key: "+", label: "+", aria: "Sumar", kind: "op" },
  { key: "=", label: "=", aria: "Igual", kind: "eq" },
];

/** Calculadora del examen. Al cerrarla se desmonta, así que se vacía (como en Pearson VUE). */
export function Calculator({ onClose }: { onClose: () => void }) {
  const [state, press] = useReducer(calcReduce, CALC_INITIAL);

  return (
    <FloatingPanel
      title="Calculadora"
      className="w-72"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          onClose();
          return;
        }
        // Enter o espacio sobre un botón ya lo pulsa: no lo dupliquemos como «=».
        const onButton = (e.target as HTMLElement).tagName === "BUTTON";
        if (onButton && (e.key === "Enter" || e.key === " ")) return;
        const key = calcKeyFromKeyboard(e.key);
        if (!key) return;
        e.preventDefault();
        press(key);
      }}
    >
      <div className="space-y-2 p-3">
        <div className="rounded-md border border-border bg-background px-3 py-2 text-right">
          <p className="h-4 text-left text-[11px] font-semibold text-muted-foreground">
            {state.memory !== 0 ? "M" : ""}
            {state.op && <span className="float-right">{state.op.replace("*", "×").replace("/", "÷").replace("-", "−")}</span>}
          </p>
          <output
            aria-live="polite"
            aria-label="Resultado"
            className="num block truncate font-display text-2xl font-semibold"
          >
            {state.display.replace(".", ",")}
          </output>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {KEYS.map((k) => (
            <button
              key={k.key}
              type="button"
              aria-label={k.aria}
              onClick={() => press(k.key)}
              className={cn(
                "num h-10 rounded-md border border-border text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                !k.kind && "bg-card hover:bg-secondary",
                k.kind === "op" && "bg-secondary text-secondary-foreground hover:bg-muted",
                k.kind === "mem" && "bg-muted text-xs hover:bg-secondary",
                k.kind === "clear" && "bg-danger-soft text-destructive hover:opacity-80",
                k.kind === "eq" && "border-primary bg-primary text-primary-foreground hover:opacity-90",
              )}
            >
              {k.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] leading-snug text-muted-foreground">
          También puedes usar el teclado numérico. Se vacía al cerrarla.
        </p>
      </div>
    </FloatingPanel>
  );
}
