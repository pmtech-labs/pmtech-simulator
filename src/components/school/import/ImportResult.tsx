import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ImportReportTables } from "@/components/school/import/ImportReportTables";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ImportRunState } from "@/hooks/useImportRun";
import { getSchoolImport, schoolErrorMessage } from "@/services/schoolService";

const POLL_MS = 5_000;
const POLL_MAX_MS = 5 * 60 * 1000;

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 text-xl font-semibold tabular-nums ${tone ?? ""}`}>{value}</p>
    </div>
  );
}

/**
 * Resultado de una importación. Tras importar se muestran los datos acumulados
 * de los lotes (`local`); desde el historial, los que devuelve el backend.
 */
export function ImportResult({
  orgId,
  importId,
  local,
}: {
  orgId: string;
  importId: string;
  local: ImportRunState | null;
}) {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setExpired(true), POLL_MAX_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const detail = useQuery({
    queryKey: ["school-import", orgId, importId],
    queryFn: () => getSchoolImport(orgId, importId),
    // Avance de la auditoría: cada 5 s, 5 minutos como máximo.
    refetchInterval: (q) => {
      if (expired) return false;
      if (q.state.data && q.state.data.quality.pending === 0) return false;
      return q.state.error ? false : POLL_MS;
    },
  });

  const data = detail.data;
  const inserted = local?.inserted ?? data?.import.inserted ?? data?.total_questions ?? null;
  const skipped = local?.skipped ?? data?.skipped ?? [];
  const warnings = local?.warnings ?? data?.warnings ?? [];
  const quality = data?.quality;
  const auditing = Boolean(quality && quality.pending > 0);
  const timedOut = auditing && expired;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Resultado de la importación</h2>
          {data?.import.filename && <p className="truncate text-xs text-muted-foreground">{data.import.filename}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/escuela/importar">Importar otro fichero</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/escuela/revision" search={{ import_id: importId }}>
              Revisar estas preguntas
            </Link>
          </Button>
        </div>
      </div>

      {detail.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No se ha podido consultar la importación</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            {schoolErrorMessage(detail.error)}
            <Button size="sm" variant="outline" onClick={() => void detail.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {detail.isPending && !local ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="Insertadas" value={inserted ?? "—"} />
          <Stat label="Descartadas" value={skipped.length} />
          <Stat label="Con avisos" value={warnings.length} />
        </div>
      )}

      <section>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold">Auditoría de calidad</h3>
          {auditing && !timedOut && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> En curso, se actualiza cada 5 segundos
            </span>
          )}
        </div>
        {quality ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Pendientes" value={quality.pending} />
            <Stat label="Superadas" value={quality.passed} tone="text-success" />
            <Stat label="A revisar con atención" value={quality.flagged} />
            <Stat label="Bloqueadas" value={quality.failed} tone={quality.failed > 0 ? "text-destructive" : ""} />
          </div>
        ) : detail.isPending ? (
          <Skeleton className="h-16 w-full" />
        ) : null}
        {timedOut && (
          <p className="mt-2 text-xs text-muted-foreground">
            La auditoría sigue en marcha. Puedes revisar las preguntas mientras termina o{" "}
            <button type="button" className="font-medium text-primary hover:underline" onClick={() => void detail.refetch()}>
              actualizar ahora
            </button>
            .
          </p>
        )}
      </section>

      <ImportReportTables skipped={skipped} warnings={warnings} />
    </div>
  );
}
