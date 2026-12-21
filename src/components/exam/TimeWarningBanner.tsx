import { Clock, X } from "lucide-react";

/** Aviso no bloqueante de tiempo restante (30, 15 y 5 minutos). */
export function TimeWarningBanner({
  minutes,
  onDismiss,
}: {
  minutes: number | null;
  onDismiss: () => void;
}) {
  return (
    <div role="status" aria-live="polite" className="shrink-0">
      {minutes !== null && (
        <div className="flex items-center gap-2 border-b border-border bg-warning-soft px-3 py-2 text-sm font-semibold text-accent-foreground sm:px-5">
          <Clock className="h-4 w-4 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1">Quedan {minutes} minutos de examen.</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar aviso de tiempo"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md hover:bg-accent/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
