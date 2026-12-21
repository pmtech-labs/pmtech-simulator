import { Flag, Loader2 } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export type ReviewFilter = "all" | "unanswered" | "flagged";

export interface ReviewItem {
  id: string;
  /** Número de pregunta dentro del examen. */
  number: number;
  stem: string;
  answered: boolean;
  flagged: boolean;
}

const FILTER_BUTTON =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-semibold hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50";

/** Pantalla de revisión de la sección, como la Review Screen del examen real. */
export function SectionReview({
  sectionNumber,
  isLastSection,
  items,
  error,
  closing,
  onOpen,
  onToggleFlag,
  onReview,
  onClose,
}: {
  sectionNumber: number;
  isLastSection: boolean;
  items: ReviewItem[];
  error: string | null;
  closing: boolean;
  onOpen: (id: string) => void;
  onToggleFlag: (id: string) => void;
  onReview: (filter: ReviewFilter) => void;
  onClose: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const unanswered = items.filter((item) => !item.answered).length;
  const flagged = items.filter((item) => item.flagged).length;
  const closeLabel = isLastSection
    ? "Terminar revisión y finalizar examen"
    : "Terminar revisión y cerrar sección";

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-bold">Revisión de la sección {sectionNumber}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pulsa una pregunta para volver a ella. Cuando cierres la sección ya no podrás cambiar
              sus respuestas.
            </p>
            <p className="num mt-2 text-sm font-medium">
              {items.length - unanswered} respondidas · {unanswered} sin responder · {flagged}{" "}
              marcadas
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" className={FILTER_BUTTON} onClick={() => onReview("all")}>
              Revisar todas <span className="num text-muted-foreground">({items.length})</span>
            </button>
            <button
              type="button"
              className={FILTER_BUTTON}
              disabled={!unanswered}
              onClick={() => onReview("unanswered")}
            >
              Revisar sin responder <span className="num text-muted-foreground">({unanswered})</span>
            </button>
            <button
              type="button"
              className={FILTER_BUTTON}
              disabled={!flagged}
              onClick={() => onReview("flagged")}
            >
              Revisar marcadas <span className="num text-muted-foreground">({flagged})</span>
            </button>
          </div>

          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {items.map((item) => (
              <li key={item.id} className="flex items-stretch">
                <button
                  type="button"
                  onClick={() => onOpen(item.id)}
                  className="grid min-w-0 flex-1 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5 text-left hover:bg-secondary/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
                >
                  <span className="num text-sm font-semibold">{item.number}</span>
                  <span className="truncate text-sm">{item.stem}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded px-2 py-0.5 text-xs font-semibold",
                      item.answered
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-danger-soft text-destructive",
                    )}
                  >
                    {item.answered ? "Respondida" : "Sin responder"}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={item.flagged}
                  aria-label={
                    item.flagged
                      ? `Quitar marca de la pregunta ${item.number}`
                      : `Marcar la pregunta ${item.number} para revisar`
                  }
                  onClick={() => onToggleFlag(item.id)}
                  className="grid w-11 shrink-0 place-items-center border-l border-border text-muted-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
                >
                  <Flag className={cn("h-4 w-4", item.flagged && "fill-accent text-accent")} />
                </button>
              </li>
            ))}
          </ul>

          {error && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-danger-soft p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </main>

      <footer className="shrink-0 bg-primary text-primary-foreground">
        <div className="flex justify-end px-3 py-2 sm:px-5">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={closing}
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary-foreground px-4 py-2 text-left text-sm font-semibold text-primary hover:bg-primary-foreground/90 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-hidden disabled:opacity-60"
          >
            {closing && <Loader2 className="h-4 w-4 animate-spin" />}
            {closeLabel}
          </button>
        </div>
      </footer>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isLastSection ? "¿Finalizar el examen?" : `¿Cerrar la sección ${sectionNumber}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Al cerrar la sección no podrás volver a sus preguntas. Tienes {unanswered}{" "}
              {unanswered === 1 ? "pregunta sin responder" : "preguntas sin responder"} y {flagged}{" "}
              {flagged === 1 ? "marcada" : "marcadas"} para revisar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Seguir revisando</AlertDialogCancel>
            <AlertDialogAction onClick={onClose}>
              {isLastSection ? "Finalizar examen" : "Cerrar sección"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
