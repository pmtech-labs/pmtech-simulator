import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  DEFAULT_ZOOM,
  sanitizeTools,
  ZOOM_SCALES,
  type ExamToolsState,
  type SketchStroke,
} from "@/lib/examTools";
import {
  addRange,
  overlapsRange,
  readSelection,
  removeRange,
  type SelectedRange,
} from "@/lib/highlights";

export type HighlightMode = "none" | "add" | "remove";

/** Margen para recuperar una selección que el navegador suelta al tocar el botón (móvil). */
const SELECTION_GRACE_MS = 800;

/**
 * Estado de las herramientas del examen: pizarra, resaltados, tachados y zoom
 * (persistentes) y qué paneles están abiertos (no persistentes).
 */
export function useExamTools(initial?: ExamToolsState) {
  const [state, setState] = useState<ExamToolsState>(() => sanitizeTools(initial));
  const [calcOpen, setCalcOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [strikeMode, setStrikeMode] = useState(false);
  const [highlightMode, setHighlightMode] = useState<HighlightMode>("none");

  const highlightsRef = useRef(state.highlights);
  highlightsRef.current = state.highlights;
  const lastSelection = useRef<{ ranges: SelectedRange[]; lostAt: number | null }>({
    ranges: [],
    lostAt: null,
  });

  const modeFor = useCallback((ranges: SelectedRange[]): HighlightMode => {
    if (!ranges.length) return "none";
    const hits = ranges.some((r) =>
      overlapsRange(highlightsRef.current[r.key] ?? [], [r.start, r.end]),
    );
    return hits ? "remove" : "add";
  }, []);

  useEffect(() => {
    const onSelectionChange = () => {
      const ranges = readSelection();
      if (ranges.length) lastSelection.current = { ranges, lostAt: null };
      else if (lastSelection.current.lostAt === null) lastSelection.current.lostAt = Date.now();
      setHighlightMode(modeFor(ranges));
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [modeFor]);

  /** Resalta la selección o, si ya toca un resaltado, lo quita. */
  const applyHighlight = useCallback(() => {
    let ranges = readSelection();
    const last = lastSelection.current;
    if (!ranges.length && last.lostAt !== null && Date.now() - last.lostAt < SELECTION_GRACE_MS) {
      ranges = last.ranges;
    }
    if (!ranges.length) {
      toast.info("Selecciona primero el texto del enunciado o del escenario.");
      return;
    }
    const mode = modeFor(ranges);
    setState((prev) => {
      const highlights = { ...prev.highlights };
      for (const r of ranges) {
        const current = highlights[r.key] ?? [];
        const next =
          mode === "remove"
            ? removeRange(current, [r.start, r.end])
            : addRange(current, [r.start, r.end]);
        if (next.length) highlights[r.key] = next;
        else delete highlights[r.key];
      }
      return { ...prev, highlights };
    });
    lastSelection.current = { ranges: [], lostAt: null };
    window.getSelection()?.removeAllRanges();
    setHighlightMode("none");
  }, [modeFor]);

  const toggleStrike = useCallback((questionId: string, optionId: string) => {
    setState((prev) => {
      const current = prev.struck[questionId] ?? [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      const struck = { ...prev.struck };
      if (next.length) struck[questionId] = next;
      else delete struck[questionId];
      return { ...prev, struck };
    });
  }, []);

  const setZoom = useCallback((delta: number) => {
    setState((prev) => ({
      ...prev,
      zoom: Math.min(ZOOM_SCALES.length - 1, Math.max(0, prev.zoom + delta)),
    }));
  }, []);

  const setNotes = useCallback((notes: string) => setState((prev) => ({ ...prev, notes })), []);
  const setStrokes = useCallback(
    (strokes: SketchStroke[]) => setState((prev) => ({ ...prev, strokes })),
    [],
  );

  return {
    state,
    scale: ZOOM_SCALES[state.zoom] ?? ZOOM_SCALES[DEFAULT_ZOOM],
    calcOpen,
    setCalcOpen,
    boardOpen,
    setBoardOpen,
    strikeMode,
    setStrikeMode,
    highlightMode,
    applyHighlight,
    toggleStrike,
    zoomIn: () => setZoom(1),
    zoomOut: () => setZoom(-1),
    canZoomIn: state.zoom < ZOOM_SCALES.length - 1,
    canZoomOut: state.zoom > 0,
    setNotes,
    setStrokes,
  };
}

export type ExamTools = ReturnType<typeof useExamTools>;
