import { cn } from "@/lib/utils";
import type { QualityReport } from "@/services/schoolService";

function toStrings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined).map((v) => String(v));
  if (typeof value === "string" && value) return [value];
  return [];
}

const SEVERITY: Record<string, { label: string; className: string }> = {
  error: { label: "Grave", className: "text-destructive" },
  high: { label: "Grave", className: "text-destructive" },
  critical: { label: "Grave", className: "text-destructive" },
  warning: { label: "Aviso", className: "text-accent-foreground" },
  medium: { label: "Aviso", className: "text-accent-foreground" },
  info: { label: "Nota", className: "text-muted-foreground" },
  low: { label: "Nota", className: "text-muted-foreground" },
};

/** Bloque «Informe de calidad» del detalle de una pregunta. Nunca muestra el modelo usado. */
export function QualityReportBlock({ report }: { report: QualityReport | null | undefined }) {
  const findings = Array.isArray(report?.findings) ? report.findings : [];
  const audit = report?.audit ?? null;
  const chosen = toStrings(audit?.answer);
  const ambiguous = toStrings(audit?.ambiguous_between);
  const issues = toStrings(audit?.issues);
  const confidence =
    typeof audit?.confidence === "number"
      ? Math.round(audit.confidence <= 1 ? audit.confidence * 100 : audit.confidence)
      : null;
  const skipped = audit?.skipped;
  const auditError = audit?.error;
  const hasAuditResult = chosen.length > 0 || typeof audit?.agrees === "boolean";

  return (
    <div className="rounded-md border border-border bg-muted/40 p-3">
      <p className="text-[11px] font-semibold uppercase text-muted-foreground">Informe de calidad</p>

      {!report && (
        <p className="mt-1 text-sm text-muted-foreground">Todavía no hay informe para esta pregunta.</p>
      )}

      {report && (
        <div className="mt-2 space-y-3 text-sm">
          {findings.length > 0 ? (
            <ul className="space-y-1">
              {findings.map((f, i) => {
                const sev = SEVERITY[f.severity ?? ""] ?? { label: f.severity ?? "Nota", className: "text-muted-foreground" };
                return (
                  <li key={i}>
                    <span className={cn("font-semibold", sev.className)}>{sev.label}: </span>
                    {f.message ?? "—"}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-muted-foreground">Sin incidencias en las comprobaciones automáticas.</p>
          )}

          {hasAuditResult && (
            <p>
              Un segundo modelo, sin ver la respuesta, eligió{" "}
              <span className="font-semibold">{chosen.length > 0 ? chosen.join(", ") : "—"}</span>
              {confidence !== null ? ` con confianza ${confidence}%` : ""}.{" "}
              {audit?.agrees === true && <span className="font-medium text-success">Coincide con la respuesta marcada.</span>}
              {audit?.agrees === false && (
                <span className="font-medium text-destructive">No coincide con la respuesta marcada.</span>
              )}
            </p>
          )}

          {ambiguous.length > 0 && (
            <p>
              <span className="font-medium">Opciones que considera defendibles: </span>
              {ambiguous.join(", ")}
            </p>
          )}

          {issues.length > 0 && (
            <div>
              <p className="font-medium">Notas de redacción</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                {issues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          {Boolean(skipped) && (
            <p className="text-muted-foreground">
              La auditoría con segundo modelo se omitió{typeof skipped === "string" ? `: ${skipped}` : "."}
            </p>
          )}

          {Boolean(auditError) && (
            <p className="text-destructive">
              La auditoría no pudo completarse{typeof auditError === "string" ? `: ${auditError}` : "."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
