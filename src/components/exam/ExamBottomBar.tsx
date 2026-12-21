import { ChevronLeft, ChevronRight, LayoutGrid, ListChecks } from "lucide-react";

import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex h-10 items-center gap-1.5 rounded-md border border-primary-foreground/50 px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-foreground/15 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-hidden disabled:opacity-40";

/** Barra inferior del examen: navegador, anterior y siguiente (o revisar sección). */
export function ExamBottomBar({
  onNavigator,
  onBackToReview,
  onPrev,
  prevDisabled,
  onNext,
  nextKind,
}: {
  onNavigator: () => void;
  /** Solo cuando se recorre la sección desde la pantalla de revisión. */
  onBackToReview?: () => void;
  onPrev: () => void;
  prevDisabled: boolean;
  onNext: () => void;
  /** «review»: última pregunta, abre la revisión de la sección. */
  nextKind: "next" | "review";
}) {
  return (
    <footer className="shrink-0 bg-primary text-primary-foreground">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-5">
        <button
          type="button"
          onClick={onNavigator}
          aria-label="Navegador de preguntas"
          className={cn(BUTTON, "border-transparent font-medium text-primary-foreground/85")}
        >
          <LayoutGrid className="h-4 w-4" />
          <span className="hidden sm:inline">Navegador</span>
        </button>
        {onBackToReview && (
          <button type="button" onClick={onBackToReview} className={BUTTON}>
            <ListChecks className="h-4 w-4" />
            <span className="sm:hidden">Revisión</span>
            <span className="hidden sm:inline">Volver a la revisión</span>
          </button>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={onPrev} disabled={prevDisabled} className={BUTTON}>
            <ChevronLeft className="h-4 w-4" />
            <span className={cn(onBackToReview && "sr-only sm:not-sr-only")}>Anterior</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            className={cn(BUTTON, "border-primary-foreground bg-primary-foreground text-primary hover:bg-primary-foreground/90")}
          >
            {nextKind === "review" ? "Revisar sección" : "Siguiente"}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
