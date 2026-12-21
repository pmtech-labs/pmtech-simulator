import { Calculator, Flag, Highlighter, Keyboard, NotebookPen, Strikethrough } from "lucide-react";

import type { ExamTools } from "@/hooks/useExamTools";
import { cn } from "@/lib/utils";

const TOOL_BUTTON =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-transparent px-2 text-sm font-medium text-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-40 aria-pressed:border-border aria-pressed:bg-secondary";

/** Barra de herramientas del examen: calculadora, pizarra, resaltar, tachar, zoom y marcar. */
export function ExamToolbar({
  tools,
  flagged,
  onFlag,
  onHelp,
  className,
}: {
  tools: ExamTools;
  /** Sin `onFlag` no se muestra «Marcar para revisar». */
  flagged?: boolean;
  onFlag?: () => void;
  onHelp?: () => void;
  className?: string;
}) {
  const removing = tools.highlightMode === "remove";
  const highlightLabel = removing ? "Quitar resaltado" : "Resaltar";

  return (
    <div
      role="toolbar"
      aria-label="Herramientas del examen"
      className={cn("flex items-center gap-1", className)}
    >
      <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto sm:gap-1">
        <button
          type="button"
          className={TOOL_BUTTON}
          aria-label="Calculadora"
          aria-pressed={tools.calcOpen}
          onClick={() => tools.setCalcOpen(!tools.calcOpen)}
        >
          <Calculator className="h-4 w-4" />
          <span className="hidden md:inline">Calculadora</span>
        </button>
        <button
          type="button"
          className={TOOL_BUTTON}
          aria-label="Pizarra"
          aria-pressed={tools.boardOpen}
          onClick={() => tools.setBoardOpen(!tools.boardOpen)}
        >
          <NotebookPen className="h-4 w-4" />
          <span className="hidden md:inline">Pizarra</span>
        </button>
        <button
          type="button"
          className={TOOL_BUTTON}
          aria-label={highlightLabel}
          // Evita que el clic deshaga la selección de texto antes de aplicarla.
          onMouseDown={(e) => e.preventDefault()}
          onClick={tools.applyHighlight}
        >
          <Highlighter className={cn("h-4 w-4", removing && "text-destructive")} />
          <span className="hidden md:inline">{highlightLabel}</span>
        </button>
        <button
          type="button"
          className={TOOL_BUTTON}
          aria-label="Tachar"
          title="Con «Tachar» activo, pulsa una opción para tacharla"
          aria-pressed={tools.strikeMode}
          onClick={() => tools.setStrikeMode(!tools.strikeMode)}
        >
          <Strikethrough className="h-4 w-4" />
          <span className="hidden md:inline">Tachar</span>
        </button>
        <span className="mx-1 hidden h-5 w-px shrink-0 bg-border sm:block" aria-hidden />
        <button
          type="button"
          className={cn(TOOL_BUTTON, "num text-xs font-semibold")}
          aria-label="Reducir el tamaño del texto"
          disabled={!tools.canZoomOut}
          onClick={tools.zoomOut}
        >
          A−
        </button>
        <button
          type="button"
          className={cn(TOOL_BUTTON, "num text-base font-semibold")}
          aria-label="Aumentar el tamaño del texto"
          disabled={!tools.canZoomIn}
          onClick={tools.zoomIn}
        >
          A+
        </button>
        {onHelp && (
          <button
            type="button"
            className={TOOL_BUTTON}
            aria-label="Atajos de teclado"
            onClick={onHelp}
          >
            <Keyboard className="h-4 w-4" />
          </button>
        )}
      </div>
      {onFlag && (
        <button
          type="button"
          className={cn(TOOL_BUTTON, "border-border")}
          aria-pressed={Boolean(flagged)}
          aria-label={flagged ? "Quitar marca de revisión" : "Marcar para revisar"}
          onClick={onFlag}
        >
          <Flag className={cn("h-4 w-4", flagged && "fill-accent text-accent")} />
          <span className="hidden sm:inline">{flagged ? "Marcada" : "Marcar para revisar"}</span>
        </button>
      )}
    </div>
  );
}
