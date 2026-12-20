import type { ReactNode } from "react";

import type { ImportSkip, ImportWarning } from "@/services/schoolService";

function ReportTable({ title, head, children }: { title: string; head: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 text-sm font-semibold">{title}</h3>
      <div className="max-h-72 overflow-auto rounded-lg border border-border bg-card">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-muted text-left text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="w-20 px-3 py-2">Fila</th>
              <th className="px-3 py-2">{head}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">{children}</tbody>
        </table>
      </div>
    </section>
  );
}

/** Tablas de descartes (fila/motivo) y avisos (fila/observaciones) de una importación. */
export function ImportReportTables({ skipped, warnings }: { skipped: ImportSkip[]; warnings: ImportWarning[] }) {
  return (
    <>
      {skipped.length > 0 && (
        <ReportTable title={`Descartadas (${skipped.length})`} head="Motivo">
          {skipped.map((s, i) => (
            <tr key={i} className="align-top">
              <td className="px-3 py-2 tabular-nums">{s.row ?? "—"}</td>
              <td className="px-3 py-2">{s.reason}</td>
            </tr>
          ))}
        </ReportTable>
      )}
      {warnings.length > 0 && (
        <ReportTable title={`Avisos (${warnings.length})`} head="Observaciones">
          {warnings.map((w, i) => (
            <tr key={i} className="align-top">
              <td className="px-3 py-2 tabular-nums">{w.row ?? "—"}</td>
              <td className="px-3 py-2">{w.concerns.length > 0 ? w.concerns.join(" · ") : "—"}</td>
            </tr>
          ))}
        </ReportTable>
      )}
    </>
  );
}
