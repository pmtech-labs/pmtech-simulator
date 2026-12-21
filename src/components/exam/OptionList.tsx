import { Flag, Strikethrough } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Option } from "@/types/exam";

export function OptionList({
  options,
  selected,
  multi,
  disabled,
  correctAnswer,
  onToggle,
  struck,
  strikeMode,
  onStrike,
}: {
  options: Option[];
  selected: string[];
  multi?: boolean;
  disabled?: boolean;
  correctAnswer?: string[];
  onToggle: (id: string) => void;
  /** Opciones tachadas (solo visual: no las deselecciona ni impide elegirlas). */
  struck?: string[];
  /** Con el modo «Tachar» activo, pulsar la opción la tacha en lugar de elegirla. */
  strikeMode?: boolean;
  /** Si se indica, cada opción admite tachado (botón propio y clic derecho). */
  onStrike?: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((o) => {
        const isSelected = selected.includes(o.id);
        const isCorrect = correctAnswer?.includes(o.id);
        const reveal = Boolean(correctAnswer);
        const canStrike = Boolean(onStrike) && !reveal;
        const isStruck = canStrike && Boolean(struck?.includes(o.id));
        return (
          <div
            key={o.id}
            className="flex items-stretch gap-1.5"
            onContextMenu={(e) => {
              if (!canStrike) return;
              e.preventDefault();
              onStrike?.(o.id);
            }}
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => (canStrike && strikeMode ? onStrike?.(o.id) : onToggle(o.id))}
              className={cn(
                "flex min-w-0 flex-1 items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden sm:p-4",
                !reveal && isSelected && "border-ring bg-secondary",
                !reveal && !isSelected && "border-border bg-card hover:border-ring/60 hover:bg-secondary/50",
                reveal && isCorrect && "border-success bg-success-soft",
                reveal && !isCorrect && isSelected && "border-destructive bg-danger-soft",
                reveal && !isCorrect && !isSelected && "border-border bg-card opacity-70",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center border text-xs font-bold",
                  multi ? "rounded-md" : "rounded-full",
                  reveal && isCorrect && "border-success bg-success text-success-foreground",
                  reveal && !isCorrect && isSelected && "border-destructive bg-destructive text-destructive-foreground",
                  !reveal && isSelected && "border-primary bg-primary text-primary-foreground",
                  !reveal && !isSelected && "border-input text-muted-foreground",
                  reveal && !isCorrect && !isSelected && "border-input text-muted-foreground",
                )}
              >
                {o.id}
              </span>
              <span
                className={cn(
                  "exam-text-sm min-w-0",
                  isStruck && "text-muted-foreground line-through",
                )}
              >
                {o.label}
                {isStruck && <span className="sr-only"> (tachada)</span>}
              </span>
            </button>
            {canStrike && (
              <button
                type="button"
                aria-pressed={isStruck}
                aria-label={isStruck ? `Quitar tachado de la opción ${o.id}` : `Tachar opción ${o.id}`}
                title={isStruck ? "Quitar tachado" : "Tachar"}
                onClick={() => onStrike?.(o.id)}
                className={cn(
                  "grid w-9 shrink-0 place-items-center rounded-xl border text-muted-foreground transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                  isStruck ? "border-ring bg-secondary text-foreground" : "border-border bg-card",
                )}
              >
                <Strikethrough className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function FlagButton({ flagged, onToggle }: { flagged: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
        flagged
          ? "border-accent bg-warning-soft text-accent-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-secondary",
      )}
    >
      <Flag className={cn("h-3.5 w-3.5", flagged && "fill-accent text-accent")} />
      {flagged ? "Marcada para revisión" : "Marcar para revisión"}
    </button>
  );
}
