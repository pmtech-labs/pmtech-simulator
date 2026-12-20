/**
 * Lectura y validación en cliente del banco de preguntas que importa una
 * escuela (sin dependencias, testeable). El fichero se convierte antes en una
 * matriz de celdas con SheetJS.
 */
export type ImportApproach = "predictive" | "agile" | "hybrid";

export interface ImportItem {
  row: number;
  stem: string;
  scenario?: string;
  options: string[];
  correct: string;
  explanation?: string;
  approach?: ImportApproach;
  difficulty?: number;
}

export interface ParsedImportRow {
  row: number;
  stem: string;
  optionCount: number;
  correct: string;
  problems: string[];
  /** Solo si la fila es válida. */
  item: ImportItem | null;
}

export interface ParsedImport {
  rows: ParsedImportRow[];
  missingColumns: string[];
}

/** Máximo de preguntas por llamada a `school_import`. */
export const IMPORT_BATCH_SIZE = 25;
export const IMPORT_PREVIEW_ROWS = 50;

export const IMPORT_COLUMNS = [
  "enunciado",
  "escenario",
  "opcion_a",
  "opcion_b",
  "opcion_c",
  "opcion_d",
  "opcion_e",
  "opcion_f",
  "correcta",
  "explicacion",
  "enfoque",
  "dificultad",
] as const;
type ImportColumn = (typeof IMPORT_COLUMNS)[number];

const OPTION_COLUMNS = ["opcion_a", "opcion_b", "opcion_c", "opcion_d", "opcion_e", "opcion_f"] as const;
const REQUIRED_COLUMNS: readonly ImportColumn[] = ["enunciado", "opcion_a", "opcion_b", "opcion_c", "opcion_d", "correcta"];

export const IMPORT_TEMPLATE_ROWS: readonly (readonly string[])[] = [
  IMPORT_COLUMNS,
  [
    "A mitad de la ejecución, un interesado clave solicita un cambio que afecta al alcance aprobado. ¿Qué debe hacer primero el director del proyecto?",
    "",
    "Implementar el cambio para mantener satisfecho al interesado",
    "Analizar el impacto del cambio y tramitarlo según el proceso de control de cambios",
    "Rechazar el cambio porque el alcance ya está aprobado",
    "Escalar la solicitud al patrocinador sin analizarla",
    "",
    "",
    "B",
    "Antes de decidir, hay que evaluar el impacto en alcance, plazo y coste y seguir el proceso de control de cambios acordado.",
    "predictivo",
    "3",
  ],
  [
    "El equipo no completa de forma recurrente el trabajo comprometido en el sprint. ¿Qué DOS acciones debería impulsar el Scrum Master?",
    "Equipo ágil de ocho personas que entrega cada dos semanas a un cliente interno.",
    "Asignar las tareas directamente a cada miembro",
    "Analizar las causas con el equipo en la retrospectiva",
    "Alargar la duración del sprint sin consultarlo",
    "Ayudar al equipo a ajustar su compromiso a la capacidad real",
    "Informar al patrocinador del bajo rendimiento individual",
    "",
    "B,D",
    "",
    "ágil",
    "4",
  ],
];

/** Encabezado tolerante a mayúsculas, tildes, espacios y guiones. */
export function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const APPROACHES: Record<string, ImportApproach> = {
  predictivo: "predictive",
  predictive: "predictive",
  agil: "agile",
  agile: "agile",
  hibrido: "hybrid",
  hybrid: "hybrid",
};

export function mapApproach(value: unknown): ImportApproach | undefined {
  return APPROACHES[normalizeHeader(value)];
}

function cell(value: unknown): string {
  return String(value ?? "").trim();
}

/** «b, d» → «B,D». */
export function normalizeCorrect(value: unknown): string {
  return cell(value)
    .toUpperCase()
    .split(/[\s,;/|y]+/i)
    .map((v) => v.trim())
    .filter(Boolean)
    .join(",");
}

/**
 * @param matrix Celdas del fichero, con los encabezados en la primera fila.
 * @param firstRowNumber Número de fila de Excel de `matrix[0]`.
 */
export function parseImportMatrix(matrix: readonly (readonly unknown[])[], firstRowNumber = 1): ParsedImport {
  const header = (matrix[0] ?? []).map(normalizeHeader);
  const index = new Map<string, number>();
  header.forEach((h, i) => {
    if (h && !index.has(h)) index.set(h, i);
  });
  const missingColumns = REQUIRED_COLUMNS.filter((c) => !index.has(c));
  const rows: ParsedImportRow[] = [];
  if (missingColumns.length > 0) return { rows, missingColumns };

  for (let r = 1; r < matrix.length; r++) {
    const line = matrix[r] ?? [];
    if (line.every((v) => cell(v) === "")) continue; // fila vacía
    const get = (column: ImportColumn) => {
      const i = index.get(column);
      return i === undefined ? "" : cell(line[i]);
    };

    const row = firstRowNumber + r;
    const stem = get("enunciado");
    const rawOptions = OPTION_COLUMNS.map(get);
    let last = rawOptions.length - 1;
    while (last >= 0 && rawOptions[last] === "") last--;
    const options = rawOptions.slice(0, last + 1);
    const correct = normalizeCorrect(get("correcta"));

    const problems: string[] = [];
    if (!stem) problems.push("Falta el enunciado");
    if (options.some((o) => o === "")) problems.push("Hay una opción vacía entre otras rellenas");
    if (options.filter(Boolean).length < 4) problems.push("Necesita al menos 4 opciones");
    if (!correct) {
      problems.push("Falta la respuesta correcta");
    } else {
      const letters = correct.split(",");
      const invalid = letters.filter((l) => !/^[A-F]$/.test(l) || l.charCodeAt(0) - 65 >= options.length);
      if (invalid.length > 0) problems.push(`La respuesta correcta «${invalid.join(", ")}» no corresponde a ninguna opción`);
    }

    let item: ImportItem | null = null;
    if (problems.length === 0) {
      item = { row, stem, options, correct };
      const scenario = get("escenario");
      if (scenario) item.scenario = scenario;
      const explanation = get("explicacion");
      if (explanation) item.explanation = explanation;
      const approach = mapApproach(get("enfoque"));
      if (approach) item.approach = approach;
      const difficulty = Number(get("dificultad"));
      if (Number.isInteger(difficulty) && difficulty >= 1 && difficulty <= 5) item.difficulty = difficulty;
    }
    rows.push({ row, stem, optionCount: options.filter(Boolean).length, correct, problems, item });
  }
  return { rows, missingColumns };
}

export function chunkItems<T>(items: readonly T[], size: number = IMPORT_BATCH_SIZE): T[][] {
  const step = Math.max(1, Math.floor(size));
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += step) out.push(items.slice(i, i + step));
  return out;
}
