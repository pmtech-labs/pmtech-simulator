import { useEffect, useRef } from "react";

export interface ExamShortcutHandlers {
  /** Índice de la opción (0 = A). */
  onOption: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onFlag: () => void;
  onCalculator: () => void;
  onWhiteboard: () => void;
  onHelp: () => void;
}

const OPTION_KEYS = ["a", "b", "c", "d", "e"];

/**
 * Atajos de teclado del examen. No actúan mientras se escribe en un campo, en
 * la calculadora, en la pizarra o con un diálogo abierto.
 */
export function useExamShortcuts(enabled: boolean, handlers: ExamShortcutHandlers) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.(
          "input, textarea, select, [contenteditable='true'], [data-exam-tool], [role='dialog'], [role='alertdialog']",
        )
      ) {
        return;
      }
      const h = ref.current;
      // Calculadora: Alt+C o Mayús+C, porque la C sola elige la opción C.
      if (e.code === "KeyC" && (e.altKey || e.shiftKey)) {
        e.preventDefault();
        h.onCalculator();
        return;
      }
      if (e.altKey) return;
      const key = e.key.toLowerCase();
      if (e.key === "?") h.onHelp();
      else if (e.key === "ArrowLeft") h.onPrev();
      else if (e.key === "ArrowRight") h.onNext();
      else if (key === "f") h.onFlag();
      else if (key === "p") h.onWhiteboard();
      else if (OPTION_KEYS.includes(key) && !e.shiftKey) h.onOption(OPTION_KEYS.indexOf(key));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
