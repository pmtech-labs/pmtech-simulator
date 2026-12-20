import { IMPORT_TEMPLATE_ROWS, parseImportMatrix, type ParsedImport } from "@/lib/schoolImport";

/**
 * Lectura del fichero y descarga de la plantilla con SheetJS, solo en el
 * navegador. La librería se carga bajo demanda.
 */
const TEMPLATE_NAME = "plantilla-banco-preguntas";

/** UTF-8 y, si no lo es (CSV guardado desde Excel en Windows), Windows-1252. */
function decodeCsv(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

export function isSupportedImportFile(name: string): boolean {
  return /\.(xlsx|csv)$/i.test(name);
}

export async function readImportFile(file: File): Promise<ParsedImport> {
  if (!isSupportedImportFile(file.name)) throw new Error("El fichero debe ser .xlsx o .csv.");
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  let workbook;
  try {
    workbook = /\.csv$/i.test(file.name)
      ? XLSX.read(decodeCsv(buffer), { type: "string", raw: true })
      : XLSX.read(buffer, { type: "array" });
  } catch {
    throw new Error("No se ha podido leer el fichero. Comprueba que es un .xlsx o .csv válido.");
  }
  const sheetName = workbook.SheetNames[0];
  const sheet = sheetName ? workbook.Sheets[sheetName] : undefined;
  const ref = sheet?.["!ref"];
  if (!sheet || !ref) throw new Error("El fichero está vacío.");
  const firstRow = XLSX.utils.decode_range(ref).s.r + 1;
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: true, defval: "", raw: false });
  return parseImportMatrix(matrix, firstRow);
}

export async function downloadImportTemplate(kind: "xlsx" | "csv"): Promise<void> {
  const XLSX = await import("xlsx");
  const sheet = XLSX.utils.aoa_to_sheet(IMPORT_TEMPLATE_ROWS.map((r) => [...r]));
  if (kind === "xlsx") {
    sheet["!cols"] = IMPORT_TEMPLATE_ROWS[0]?.map((_, i) => ({ wch: i === 0 ? 60 : i < 8 ? 36 : 16 })) ?? [];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Preguntas");
    XLSX.writeFile(workbook, `${TEMPLATE_NAME}.xlsx`);
    return;
  }
  // BOM para que Excel reconozca las tildes.
  const blob = new Blob(["\uFEFF", XLSX.utils.sheet_to_csv(sheet)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${TEMPLATE_NAME}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
