import { Link } from "@tanstack/react-router";
import { Upload } from "lucide-react";

import { SchoolEmptyState } from "@/components/school/SchoolEmptyState";

import { formatDayMonthYear } from "@/lib/schoolContract";
import type { SchoolImportSummary } from "@/services/schoolService";

const STATUS: Record<string, string> = {
  pending: "En curso",
  processing: "En curso",
  running: "En curso",
  completed: "Completada",
  complete: "Completada",
  done: "Completada",
  finished: "Completada",
  failed: "Con errores",
  error: "Con errores",
};

export function importStatusLabel(status: string | null): string {
  if (!status) return "—";
  return STATUS[status] ?? status;
}

/** Historial de importaciones de la escuela, con enlace a su resultado. */
export function ImportHistory({ imports }: { imports: SchoolImportSummary[] }) {
  if (imports.length === 0) {
    return (
      <SchoolEmptyState
        icon={Upload}
        title="Todavía no has importado ningún fichero"
        hint="Descarga la plantilla, rellénala y súbela para traer tu banco."
      />
    );
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead className="bg-muted/70 text-left text-[11px] uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-3 py-2">Fecha</th>
            <th className="px-3 py-2">Fichero</th>
            <th className="px-3 py-2 text-right">Recibidas</th>
            <th className="px-3 py-2 text-right">Insertadas</th>
            <th className="px-3 py-2 text-right">Descartadas</th>
            <th className="px-3 py-2">Estado</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {imports.map((imp) => (
            <tr key={imp.id}>
              <td className="whitespace-nowrap px-3 py-2 tabular-nums">{formatDayMonthYear(imp.created_at)}</td>
              <td className="max-w-[240px] truncate px-3 py-2">{imp.filename ?? "—"}</td>
              <td className="px-3 py-2 text-right tabular-nums">{imp.received ?? "—"}</td>
              <td className="px-3 py-2 text-right tabular-nums">{imp.inserted ?? "—"}</td>
              <td className="px-3 py-2 text-right tabular-nums">{imp.skipped ?? "—"}</td>
              <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{importStatusLabel(imp.status)}</td>
              <td className="px-3 py-2 text-right">
                <Link
                  to="/escuela/importar"
                  search={{ import_id: imp.id }}
                  className="whitespace-nowrap font-medium text-primary hover:underline"
                >
                  Ver resultado
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
