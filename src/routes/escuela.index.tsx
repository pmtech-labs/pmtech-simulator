import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";

import { SchoolShell } from "@/components/school/SchoolShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSchool } from "@/hooks/useSchool";
import { statusLabel } from "@/lib/questionStatus";
import { formatDayMonthYear } from "@/lib/schoolContract";
import {
  countSchoolQuestions,
  getSchoolOverview,
  getSchoolPlanName,
  schoolErrorMessage,
} from "@/services/schoolService";

export const Route = createFileRoute("/escuela/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Resumen · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Contrato, plazas, cuota de generación y estado de las preguntas de tu escuela." },
      { property: "og:title", content: "Resumen · Panel de escuela" },
      { property: "og:description", content: "Contrato, plazas y estado de las preguntas de tu escuela." },
    ],
  }),
  component: SchoolSummaryPage,
});

const STATUSES = ["draft", "published", "rejected", "retired"] as const;

function StatCard({ label, value, hint, loading }: { label: string; value: string; hint?: string; loading: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-7 w-24" />
      ) : (
        <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      )}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SchoolSummaryPage() {
  const { current } = useSchool();
  const orgId = current.org_id;

  const overview = useQuery({
    queryKey: ["school-overview", orgId],
    queryFn: () => getSchoolOverview(orgId),
  });

  const counts = useQueries({
    queries: STATUSES.map((status) => ({
      queryKey: ["school-questions", orgId, "count", status],
      queryFn: () => countSchoolQuestions(orgId, status),
    })),
  });

  const org = overview.data?.organization ?? current.organization;
  const seats = overview.data?.seats;
  const quota = overview.data?.generation_quota;
  const aiQuota = overview.data?.ai_quota;
  const expires = org?.license_expires_at ?? current.organization?.license_expires_at ?? null;
  const expired = expires ? new Date(expires).getTime() < Date.now() : false;
  const starts = org?.contract_starts_at ?? current.organization?.contract_starts_at ?? null;
  const planCode = org?.school_plan_code ?? current.organization?.school_plan_code ?? null;

  const plan = useQuery({
    queryKey: ["school-plan-name", planCode],
    queryFn: () => getSchoolPlanName(planCode ?? ""),
    enabled: Boolean(planCode),
    staleTime: 60 * 60 * 1000,
  });

  return (
    <SchoolShell title={org?.name ?? "Resumen"} description="Resumen de tu escuela">
      <div className="space-y-6">
        {overview.error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No se han podido cargar los datos de la escuela</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              {schoolErrorMessage(overview.error)}
              <Button size="sm" variant="outline" onClick={() => void overview.refetch()}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">Tramo contratado</p>
            {planCode && plan.isPending ? (
              <Skeleton className="mt-2 h-7 w-40" />
            ) : (
              <p className="mt-1 text-lg font-semibold">{plan.data ?? planCode ?? "—"}</p>
            )}
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">Periodo de contrato</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatDayMonthYear(starts)} → {formatDayMonthYear(expires)}
            </p>
            {expired && <p className="mt-1 text-xs font-medium text-destructive">El contrato ha vencido</p>}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Plazas usadas / contratadas"
            value={seats ? `${seats.used} / ${seats.limit ?? "—"}` : "—"}
            loading={overview.isPending}
          />
          <StatCard
            label="Cuota de generación restante este mes"
            value={quota?.remaining_this_month != null ? String(quota.remaining_this_month) : "—"}
            {...(quota?.monthly != null ? { hint: `de ${quota.monthly} preguntas al mes` } : {})}
            loading={overview.isPending}
          />
          <StatCard
            label="Propuestas de mejora restantes"
            value={aiQuota?.improve_remaining_this_month != null ? String(aiQuota.improve_remaining_this_month) : "—"}
            hint="este mes"
            loading={overview.isPending}
          />
          <StatCard
            label="Importaciones restantes"
            value={aiQuota?.import_remaining_this_month != null ? String(aiQuota.import_remaining_this_month) : "—"}
            hint="este mes"
            loading={overview.isPending}
          />
        </div>

        <section>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Preguntas por estado de revisión</h2>
            <Button asChild size="sm" variant="outline">
              <Link to="/escuela/revision">Ir a Revisión</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STATUSES.map((status, i) => {
              const q = counts[i];
              return (
                <StatCard
                  key={status}
                  label={status === "draft" ? "Pendientes de revisión" : `${statusLabel(status)}s`}
                  value={q?.error ? "—" : String(q?.data ?? 0)}
                  {...(q?.error ? { hint: "No se pudo cargar" } : {})}
                  loading={Boolean(q?.isPending)}
                />
              );
            })}
          </div>
        </section>
      </div>
    </SchoolShell>
  );
}
