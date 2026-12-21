import { useState } from "react";

import { FloatingPanel } from "@/components/exam/tools/FloatingPanel";
import { SketchCanvas } from "@/components/exam/tools/SketchCanvas";
import type { SketchStroke } from "@/lib/examTools";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "text", label: "Texto" },
  { id: "draw", label: "Dibujo" },
] as const;

/** Pizarra de notas: texto libre y dibujo. Su contenido dura todo el examen. */
export function Whiteboard({
  notes,
  strokes,
  onNotes,
  onStrokes,
  onClose,
}: {
  notes: string;
  strokes: SketchStroke[];
  onNotes: (value: string) => void;
  onStrokes: (value: SketchStroke[]) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("text");

  return (
    <FloatingPanel
      title="Pizarra"
      side="left"
      className="w-[26rem]"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="space-y-2 p-3">
        <div role="tablist" aria-label="Tipo de nota" className="flex gap-1 rounded-md bg-muted p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex-1 rounded px-3 py-1.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                tab === t.id ? "bg-card text-foreground shadow-xs" : "text-muted-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "text" ? (
          <textarea
            value={notes}
            onChange={(e) => onNotes(e.target.value)}
            aria-label="Notas de la pizarra"
            placeholder="Escribe aquí tus notas y cálculos…"
            className="block h-56 w-full resize-none rounded-md border border-input bg-card p-3 text-sm leading-relaxed outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          />
        ) : (
          <SketchCanvas strokes={strokes} onChange={onStrokes} />
        )}
        <p className="text-[11px] leading-snug text-muted-foreground">
          Tus notas se conservan durante todo el examen y se borran al terminarlo.
        </p>
      </div>
    </FloatingPanel>
  );
}
