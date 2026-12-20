/**
 * Contenido editable de una pregunta de opción múltiple y sus reglas de
 * edición (sin dependencias, testeable).
 */
export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionContent {
  stem: string;
  options: QuestionOption[];
  correct_answer: string[];
  explanation: string;
}

export const EDITABLE_FORMATS: readonly string[] = ["mc_single", "mc_multi"];

export function isEditableFormat(format: string | null | undefined): boolean {
  return EDITABLE_FORMATS.includes(format ?? "");
}

export function toOptions(value: unknown): QuestionOption[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw, i) => {
    const fallbackId = String.fromCharCode(65 + i);
    if (raw && typeof raw === "object") {
      const o = raw as Record<string, unknown>;
      return { id: String(o["id"] ?? o["key"] ?? fallbackId), text: String(o["text"] ?? o["label"] ?? "") };
    }
    return { id: fallbackId, text: String(raw ?? "") };
  });
}

export function toCorrectIds(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined).map((v) => String(v));
  if (typeof value === "string" && value.trim()) {
    return value
      .split(/[,;\s]+/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export function toQuestionContent(value: {
  stem?: unknown;
  options?: unknown;
  correct_answer?: unknown;
  explanation?: unknown;
}): QuestionContent {
  return {
    stem: typeof value.stem === "string" ? value.stem : "",
    options: toOptions(value.options),
    correct_answer: toCorrectIds(value.correct_answer),
    explanation: typeof value.explanation === "string" ? value.explanation : "",
  };
}

/**
 * Valida una edición frente a la versión de partida: no se pueden cambiar los
 * ids de las opciones y se mantiene el número de respuestas correctas.
 * Devuelve el mensaje de error o `null` si es válida.
 */
export function validateEditedContent(base: QuestionContent, edited: QuestionContent): string | null {
  if (!edited.stem.trim()) return "El enunciado no puede quedar vacío.";
  const baseIds = base.options.map((o) => o.id);
  const editedIds = edited.options.map((o) => o.id);
  if (baseIds.length !== editedIds.length || baseIds.some((id, i) => id !== editedIds[i])) {
    return "No se pueden cambiar los identificadores de las opciones.";
  }
  if (edited.options.some((o) => !o.text.trim())) return "Todas las opciones deben tener texto.";
  const correct = new Set(edited.correct_answer);
  if (edited.correct_answer.some((id) => !baseIds.includes(id))) {
    return "La respuesta correcta debe ser una de las opciones.";
  }
  const required = base.correct_answer.length;
  if (correct.size !== required) {
    return required === 1
      ? "Debe haber exactamente 1 respuesta correcta."
      : `Debe haber exactamente ${required} respuestas correctas.`;
  }
  return null;
}
