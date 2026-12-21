import { Fragment } from "react";

import { toSegments, type HighlightRange } from "@/lib/highlights";
import { cn } from "@/lib/utils";

/**
 * Párrafo cuyo texto se puede seleccionar y resaltar. No debe contener más
 * nodos que el propio texto: los rangos se calculan sobre sus caracteres.
 */
export function HighlightableText({
  hlKey,
  text,
  ranges,
  className,
}: {
  hlKey: string;
  text: string;
  ranges?: HighlightRange[];
  className?: string;
}) {
  return (
    <p data-hl-key={hlKey} className={cn("select-text", className)}>
      {toSegments(text, ranges).map((segment, i) =>
        segment.marked ? (
          <mark key={i} className="rounded-xs bg-highlight text-inherit">
            {segment.text}
          </mark>
        ) : (
          <Fragment key={i}>{segment.text}</Fragment>
        ),
      )}
    </p>
  );
}
