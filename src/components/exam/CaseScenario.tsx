import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { EarnedValueChart } from "@/components/exam/EarnedValueChart";
import { HighlightableText } from "@/components/exam/tools/HighlightableText";
import type { HighlightRange } from "@/lib/highlights";
import { cn } from "@/lib/utils";
import type { CaseCluster } from "@/types/exam";

/**
 * Escenario de un caso de estudio. En escritorio se muestra siempre; en móvil
 * se puede plegar para dejar sitio a la pregunta.
 */
export function CaseScenario({
  cluster,
  highlights,
  className,
}: {
  cluster: CaseCluster;
  highlights: Record<string, HighlightRange[]>;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
  const bodyId = `scenario-${cluster.id}`;

  return (
    <section aria-label="Escenario del caso" className={className}>
      <h2 className="hidden font-sans text-base font-semibold tracking-normal lg:block">
        {cluster.title}
      </h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-md text-left text-base font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden lg:hidden"
      >
        <span className="min-w-0 flex-1">{cluster.title}</span>
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          {open ? "Ocultar escenario" : "Ver escenario"}
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      <div id={bodyId} className={cn("mt-3 space-y-3", !open && "hidden lg:block")}>
        {cluster.scenarioText.map((paragraph, i) => (
          <HighlightableText
            key={i}
            hlKey={`c:${cluster.id}:${i}`}
            text={paragraph}
            ranges={highlights[`c:${cluster.id}:${i}`]}
            className="exam-text-sm"
          />
        ))}
        <EarnedValueChart chart={cluster.evChart} />
      </div>
    </section>
  );
}
