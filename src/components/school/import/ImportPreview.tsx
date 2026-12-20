import { IMPORT_PREVIEW_ROWS, type ParsedImportRow } from "@/lib/schoolImport";

/** Vista previa de las primeras filas del fichero con su validación. */
export function ImportPreview({ rows }: { rows: ParsedImportRow[] }) {
  const shown = rows.slice(0, IMPORT_PREVIEW_ROWS);
  const invalid = rows.filter((r) => r.problems.length > 0);
  const hiddenInvalid = invalid.filter((r) => !shown.includes(r));

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead className="bg-muted/70 text-left text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Fila</th>
              <th className="px-3 py-2">Enunciado</th>
              <th className="px-3 py-2">Opciones</th>
              <th className="px-3 py-2">Correcta</th>
              <th className="px-3 py-2">Validación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((r) => (
              <tr key={r.row} className="align-top">
                <td className="px-3 py-2 tabular-nums">{r.row}</td>
                <td className="max-w-[360px] px-3 py-2">
                  <span className="line-clamp-2">{r.stem || "—"}</span>
                </td>
                <td className="px-3 py-2 tabular-nums">{r.optionCount}</td>
                <td className="whitespace-nowrap px-3 py-2">{r.correct || "—"}</td>
                <td className="px-3 py-2">
                  {r.problems.length === 0 ? (
                    <span className="font-medium text-success">Válida</span>
                  ) : (
                    <span className="text-destructive">{r.problems.join(" · ")}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown.length && (
        <p className="text-xs text-muted-foreground">
          Se muestran las primeras {shown.length} filas de {rows.length}.
        </p>
      )}
      {hiddenInvalid.length > 0 && (
        <div className="rounded-md border border-border bg-card p-3 text-sm">
          <p className="font-medium">Otras filas con problemas</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-destructive">
            {hiddenInvalid.map((r) => (
              <li key={r.row}>
                Fila {r.row}: {r.problems.join(" · ")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
