import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, AlertTriangle, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { ImportHistory } from "@/components/school/import/ImportHistory";
import { ImportPreview } from "@/components/school/import/ImportPreview";
import { ImportReportTables } from "@/components/school/import/ImportReportTables";
import { ImportResult } from "@/components/school/import/ImportResult";
import { SCHOOL_CARD } from "@/components/school/SchoolCard";
import { SchoolEmptyState } from "@/components/school/SchoolEmptyState";
import { SchoolShell } from "@/components/school/SchoolShell";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useImportRun } from "@/hooks/useImportRun";
import { useSchool } from "@/hooks/useSchool";
import { IMPORT_BATCH_SIZE, type ImportItem } from "@/lib/schoolImport";
import { downloadImportTemplate, readImportFile } from "@/lib/schoolImportFile";
import { listSchoolImports, schoolErrorMessage } from "@/services/schoolService";

interface ImportSearch {
  import_id?: string;
}

export const Route = createFileRoute("/escuela/importar")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): ImportSearch => {
    const id = search["import_id"];
    return typeof id === "string" && id.trim() ? { import_id: id.trim() } : {};
  },
  head: () => ({
    meta: [
      { title: "Importar banco · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Importa el banco de preguntas de tu escuela desde un fichero Excel o CSV." },
      { property: "og:title", content: "Importar banco · Panel de escuela" },
      { property: "og:description", content: "Importa el banco de preguntas de tu escuela desde Excel o CSV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchoolImportPage,
});

function SchoolImportPage() {
  const { current } = useSchool();
  const orgId = current.org_id;
  const qc = useQueryClient();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState("");

  const imports = useQuery({
    queryKey: ["school-imports", orgId],
    queryFn: () => listSchoolImports(orgId),
  });

  const parse = useMutation({ mutationFn: (file: File) => readImportFile(file) });
  const template = useMutation({
    mutationFn: downloadImportTemplate,
    onError: () => toast.error("No se ha podido generar la plantilla"),
  });
  const run = useImportRun(orgId);
  const { state } = run;

  const parsed = parse.data;
  const rows = parsed?.rows ?? [];
  const validItems: ImportItem[] = [];
  for (const r of rows) if (r.item) validItems.push(r.item);
  const invalidCount = rows.length - validItems.length;
  const remaining = state.remaining ?? imports.data?.import_remaining ?? null;
  const overQuota = remaining !== null && validItems.length > remaining;
  const batchSize = Math.min(IMPORT_BATCH_SIZE, imports.data?.max_items_per_request ?? IMPORT_BATCH_SIZE);
  const working = state.status === "running";

  const finish = (importId: string | null) => {
    void qc.invalidateQueries({ queryKey: ["school-imports", orgId] });
    void qc.invalidateQueries({ queryKey: ["school-overview", orgId] });
    void qc.invalidateQueries({ queryKey: ["school-questions", orgId] });
    if (importId) void navigate({ to: ".", search: { import_id: importId } });
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    run.reset();
    setFilename(file.name);
    parse.mutate(file);
  };

  const resultId = search.import_id;

  return (
    <SchoolShell title="Importar banco" description="Trae el banco de preguntas de tu escuela">
      <div className="space-y-6">
        <section className={cn(SCHOOL_CARD, "text-sm")}>
          <h2 className="text-sm font-semibold">Trae tu propio banco de preguntas</h2>
          <p className="mt-1 text-muted-foreground">
            Sube tus preguntas en Excel o CSV. Las clasificamos en el ECO 2026, pasan la auditoría de calidad automática
            y quedan en borrador para que tu equipo las revise. Después puedes pedir «Proponer mejora» en cada una para
            dejarla al nivel del ECO 2026 y la guía PMBOK 8. Solo las verán tus alumnos.
          </p>
          <div className="mt-3">
            {imports.isPending ? (
              <Skeleton className="h-5 w-56" />
            ) : imports.error ? (
              <p className="text-destructive">
                No se ha podido consultar tu cuota: {schoolErrorMessage(imports.error)}{" "}
                <button type="button" className="font-medium underline" onClick={() => void imports.refetch()}>
                  Reintentar
                </button>
              </p>
            ) : (
              <p className="font-medium">
                Te quedan <span className="tabular-nums">{remaining ?? "—"}</span>{" "}
                {remaining === 1 ? "importación" : "importaciones"} este mes.
              </p>
            )}
          </div>
        </section>

        {resultId ? (
          <ImportResult
            key={resultId}
            orgId={orgId}
            importId={resultId}
            local={state.status === "done" && state.importId === resultId ? state : null}
          />
        ) : (
          <>
            <section className={cn(SCHOOL_CARD, "space-y-2")}>
              <h2 className="text-sm font-semibold">1. Descarga la plantilla</h2>
              <p className="text-sm text-muted-foreground">
                Columnas: enunciado, escenario (opcional), opcion_a a opcion_d, opcion_e y opcion_f (opcionales),
                correcta (por ejemplo «B» o «B,D»), explicacion (opcional: si falta, la redactamos), enfoque (opcional:
                predictivo, ágil o híbrido) y dificultad (opcional, de 1 a 5). Incluye dos filas de ejemplo.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="gap-1.5" disabled={template.isPending} onClick={() => template.mutate("xlsx")}>
                  <Download className="h-4 w-4" /> Plantilla .xlsx
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5" disabled={template.isPending} onClick={() => template.mutate("csv")}>
                  <Download className="h-4 w-4" /> Plantilla .csv
                </Button>
              </div>
            </section>

            <section className={cn(SCHOOL_CARD, "space-y-2")}>
              <h2 className="text-sm font-semibold">2. Sube tu fichero</h2>
              <input
                ref={fileInput}
                type="file"
                accept=".xlsx,.csv"
                className="sr-only"
                aria-label="Fichero de preguntas (.xlsx o .csv)"
                onChange={(e) => {
                  onFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button className="gap-1.5" disabled={working || parse.isPending} onClick={() => fileInput.current?.click()}>
                  {parse.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {parse.isPending ? "Leyendo el fichero…" : "Seleccionar fichero .xlsx o .csv"}
                </Button>
                {filename && (
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                    <FileSpreadsheet className="h-4 w-4 shrink-0" /> <span className="truncate">{filename}</span>
                  </span>
                )}
              </div>
              {parse.error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>No se ha podido leer el fichero</AlertTitle>
                  <AlertDescription>{schoolErrorMessage(parse.error)}</AlertDescription>
                </Alert>
              )}
              {parsed && parsed.missingColumns.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Faltan columnas obligatorias</AlertTitle>
                  <AlertDescription>
                    No encontramos estas columnas en la primera fila: {parsed.missingColumns.join(", ")}. Usa la
                    plantilla como referencia.
                  </AlertDescription>
                </Alert>
              )}
              {parsed && parsed.missingColumns.length === 0 && rows.length === 0 && (
                <SchoolEmptyState
                  title="El fichero no tiene ninguna fila con preguntas"
                  hint="Comprueba que las preguntas empiezan en la segunda fila, debajo de los encabezados."
                />
              )}
            </section>

            {rows.length > 0 && (
              <section className={cn(SCHOOL_CARD, "space-y-3")}>
                <h2 className="text-sm font-semibold">3. Vista previa</h2>
                <p className="text-sm">
                  <span className="font-semibold text-success tabular-nums">{validItems.length}</span>{" "}
                  {validItems.length === 1 ? "pregunta válida" : "preguntas válidas"} ·{" "}
                  <span className={`font-semibold tabular-nums ${invalidCount > 0 ? "text-destructive" : ""}`}>
                    {invalidCount}
                  </span>{" "}
                  con problemas{invalidCount > 0 ? " (no se importarán)" : ""}.
                </p>
                {overQuota && (
                  <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-accent-ink">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      El fichero tiene {validItems.length} preguntas válidas y solo te quedan {remaining}{" "}
                      {remaining === 1 ? "importación" : "importaciones"} este mes. Es posible que las que superen la cuota no se
                      importen.
                    </p>
                  </div>
                )}
                <ImportPreview rows={rows} />

                {state.status === "idle" && (
                  <Button
                    disabled={validItems.length === 0}
                    onClick={() => void run.start(filename, validItems, batchSize).then(finish)}
                  >
                    Importar {validItems.length} {validItems.length === 1 ? "pregunta" : "preguntas"}
                  </Button>
                )}

                {state.status !== "idle" && (
                  <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-medium" role="status">
                        {working
                          ? `Importando el lote ${Math.min(state.doneBatches + 1, state.totalBatches)} de ${state.totalBatches}…`
                          : state.status === "done"
                            ? "Importación completada"
                            : `Importación detenida en el lote ${state.doneBatches + 1} de ${state.totalBatches}`}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {state.inserted} insertadas · {state.skipped.length} descartadas · {state.warnings.length} con
                        avisos
                      </span>
                    </div>
                    <Progress
                      value={state.totalBatches > 0 ? (state.doneBatches / state.totalBatches) * 100 : 0}
                      aria-label="Progreso de la importación"
                    />
                    {working && (
                      <p className="text-xs text-muted-foreground">
                        Cada lote de {batchSize} preguntas puede tardar hasta un minuto. No cierres esta página.
                      </p>
                    )}
                    {state.status === "error" && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>El lote {state.doneBatches + 1} ha fallado</AlertTitle>
                        <AlertDescription className="flex flex-wrap items-center gap-3">
                          {state.error}
                          <Button size="sm" variant="outline" onClick={() => void run.retry().then(finish)}>
                            Reintentar el lote {state.doneBatches + 1}
                          </Button>
                        </AlertDescription>
                      </Alert>
                    )}
                    {state.status === "error" && (
                      <ImportReportTables skipped={state.skipped} warnings={state.warnings} />
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Historial de importaciones</h2>
          {imports.isPending ? (
            <Skeleton className="h-24 w-full" />
          ) : imports.error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No se ha podido cargar el historial</AlertTitle>
              <AlertDescription>{schoolErrorMessage(imports.error)}</AlertDescription>
            </Alert>
          ) : (
            <ImportHistory imports={imports.data.imports} />
          )}
        </section>
      </div>
    </SchoolShell>
  );
}
