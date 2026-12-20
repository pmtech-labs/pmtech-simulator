import { CheckCircle2 } from "lucide-react";

import { IssueList } from "@/components/school/improve/IssueList";
import { QualityBadge } from "@/components/school/QualityBadge";
import type { AcceptResult } from "@/services/schoolService";

function toStrings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined).map((v) => String(v));
  if (typeof value === "string" && value) return [value];
  return [];
}

/** Resultado de guardar una pregunta: nuevo estado de calidad tras la re-auditoría. */
export function AcceptResultPanel({ result }: { result: AcceptResult }) {
  const ambiguous = toStrings(result.audit?.ambiguous);
  const findings = result.findings.map((f) => f.message ?? "").filter(Boolean);

  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card p-3">
        <CheckCircle2 className="h-4 w-4 text-success" />
        <span className="font-medium">Cambios guardados.</span>
        <span className="text-muted-foreground">Nueva auditoría de calidad:</span>
        <QualityBadge status={result.quality_status} />
      </div>
      {result.scenario_applied && (
        <p className="text-muted-foreground">También se ha actualizado el escenario compartido del caso.</p>
      )}
      {result.audit?.agrees === false && (
        <p className="font-medium text-destructive">
          El auditor no coincide con la respuesta marcada como correcta.
        </p>
      )}
      {ambiguous.length > 0 && (
        <p>
          <span className="font-medium">Opciones que el auditor considera defendibles: </span>
          {ambiguous.join(", ")}
        </p>
      )}
      <IssueList title="Incidencias de las comprobaciones" issues={findings} />
      <IssueList title="Notas del auditor" issues={toStrings(result.audit?.issues)} />
    </div>
  );
}
