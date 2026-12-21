import { Clock, Eye, EyeOff, Hash } from "lucide-react";

import { cn } from "@/lib/utils";

const TOGGLE =
  "grid h-7 w-7 shrink-0 place-items-center rounded-md text-primary-foreground/80 hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-hidden";

/** Barra superior del examen: nombre, tiempo restante y contador, ambos ocultables. */
export function ExamTopBar({
  title,
  time,
  urgent,
  counter,
  showTime,
  showCounter,
  onToggleTime,
  onToggleCounter,
}: {
  title: string;
  /** hh:mm:ss, o null si el modo no tiene reloj. */
  time: string | null;
  urgent?: boolean;
  /** p. ej. «75 de 180»; null para ocultar el contador (pantalla de revisión). */
  counter: string | null;
  showTime: boolean;
  showCounter: boolean;
  onToggleTime: () => void;
  onToggleCounter: () => void;
}) {
  return (
    <header className="shrink-0 bg-primary text-primary-foreground">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 sm:px-5">
        <h1 className="truncate font-sans text-sm font-semibold tracking-normal sm:text-base">
          {title}
        </h1>
        <div className="flex shrink-0 flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-4">
          {time !== null && (
            <div className="flex items-center gap-1">
              {showTime ? (
                <p
                  className={cn(
                    "num flex items-center gap-1.5 rounded px-1.5 text-sm font-semibold",
                    urgent && "bg-destructive text-destructive-foreground",
                  )}
                >
                  <Clock className="h-3.5 w-3.5 sm:hidden" aria-hidden />
                  <span className="sr-only sm:not-sr-only">Tiempo restante</span>
                  <span role="timer" aria-live="off">
                    {time}
                  </span>
                </p>
              ) : (
                <Clock className="h-4 w-4" aria-hidden />
              )}
              <button
                type="button"
                className={TOGGLE}
                onClick={onToggleTime}
                aria-pressed={!showTime}
                aria-label={showTime ? "Ocultar tiempo restante" : "Mostrar tiempo restante"}
              >
                {showTime ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}
          {counter !== null && (
            <div className="flex items-center gap-1">
              {showCounter ? (
                <p className="num px-1.5 text-sm font-semibold">
                  <span className="sr-only sm:not-sr-only">Pregunta </span>
                  {counter}
                </p>
              ) : (
                <Hash className="h-4 w-4" aria-hidden />
              )}
              <button
                type="button"
                className={TOGGLE}
                onClick={onToggleCounter}
                aria-pressed={!showCounter}
                aria-label={showCounter ? "Ocultar número de pregunta" : "Mostrar número de pregunta"}
              >
                {showCounter ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
