import type { HighlightRange } from "@/lib/highlights";

/** Trazo de la pizarra: puntos x,y consecutivos sobre un lienzo lógico fijo. */
export interface SketchStroke {
  tool: "pen" | "eraser";
  pts: number[];
}

/** Estado de las herramientas del examen que se conserva entre preguntas y recargas. */
export interface ExamToolsState {
  /** Resaltados por texto: `q:<id>` (enunciado) o `c:<caso>:<párrafo>` (escenario). */
  highlights: Record<string, HighlightRange[]>;
  /** Opciones tachadas por pregunta. */
  struck: Record<string, string[]>;
  /** Índice dentro de ZOOM_SCALES. */
  zoom: number;
  notes: string;
  strokes: SketchStroke[];
}

export const ZOOM_SCALES = [0.9, 1, 1.15, 1.3] as const;
export const DEFAULT_ZOOM = 1;

export const EMPTY_TOOLS: ExamToolsState = {
  highlights: {},
  struck: {},
  zoom: DEFAULT_ZOOM,
  notes: "",
  strokes: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Valida lo guardado en el navegador: un dato corrupto nunca debe romper la reanudación. */
export function sanitizeTools(raw: unknown): ExamToolsState {
  if (!isRecord(raw)) return EMPTY_TOOLS;
  const highlights: Record<string, HighlightRange[]> = {};
  if (isRecord(raw["highlights"])) {
    for (const [key, value] of Object.entries(raw["highlights"])) {
      if (!Array.isArray(value)) continue;
      const ranges = value.filter(
        (r): r is HighlightRange =>
          Array.isArray(r) && r.length === 2 && typeof r[0] === "number" && typeof r[1] === "number",
      );
      if (ranges.length) highlights[key] = ranges;
    }
  }
  const struck: Record<string, string[]> = {};
  if (isRecord(raw["struck"])) {
    for (const [key, value] of Object.entries(raw["struck"])) {
      if (Array.isArray(value)) struck[key] = value.filter((v): v is string => typeof v === "string");
    }
  }
  const zoom = raw["zoom"];
  const strokes = Array.isArray(raw["strokes"])
    ? raw["strokes"].filter(
        (s): s is SketchStroke =>
          isRecord(s) &&
          (s["tool"] === "pen" || s["tool"] === "eraser") &&
          Array.isArray(s["pts"]) &&
          s["pts"].every((n) => typeof n === "number"),
      )
    : [];
  return {
    highlights,
    struck,
    zoom:
      typeof zoom === "number" && Number.isInteger(zoom) && zoom >= 0 && zoom < ZOOM_SCALES.length
        ? zoom
        : DEFAULT_ZOOM,
    notes: typeof raw["notes"] === "string" ? raw["notes"] : "",
    strokes,
  };
}

/** Avisos de tiempo restante, en segundos (30, 15 y 5 minutos). */
export const TIME_WARNINGS = [1800, 900, 300] as const;

/**
 * Devuelve los minutos del aviso que se acaba de cruzar entre dos lecturas del
 * reloj, o null. Si se cruzan varios a la vez, gana el más urgente.
 */
export function crossedTimeWarning(previous: number, current: number): number | null {
  if (current <= 0 || current >= previous) return null;
  const crossed = TIME_WARNINGS.filter((t) => previous > t && current <= t);
  const last = crossed[crossed.length - 1];
  return last === undefined ? null : last / 60;
}

const TUTORIAL_KEY = "pmtech:exam-tutorial-skip";

export function shouldShowExamTutorial(): boolean {
  try {
    return window.localStorage.getItem(TUTORIAL_KEY) !== "1";
  } catch {
    return true;
  }
}

export function setSkipExamTutorial(skip: boolean) {
  try {
    if (skip) window.localStorage.setItem(TUTORIAL_KEY, "1");
    else window.localStorage.removeItem(TUTORIAL_KEY);
  } catch {
    /* almacenamiento no disponible: el tutorial se mostrará la próxima vez */
  }
}
