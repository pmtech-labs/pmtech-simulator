import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Info, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DataTable } from "@/components/admin/AdminShell";
import { SCHOOL_CARD } from "@/components/school/SchoolCard";
import { SchoolEmptyState } from "@/components/school/SchoolEmptyState";
import { SchoolShell } from "@/components/school/SchoolShell";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSchool } from "@/hooks/useSchool";
import { maxBatchSize } from "@/lib/schoolAccess";
import { formatDateTime, isJobActive, jobStatusLabel } from "@/lib/schoolFormat";
import {
  createSchoolJob,
  getSchoolOverview,
  listSchoolEcoCatalog,
  listSchoolJobs,
  schoolErrorMessage,
  schoolErrorStatus,
  type SchoolApproach,
  type SchoolFormat,
} from "@/services/schoolService";

export const Route = createFileRoute("/escuela/generar")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Generar preguntas · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Genera lotes de preguntas PMP® para tu escuela." },
      { property: "og:title", content: "Generar preguntas · Panel de escuela" },
      { property: "og:description", content: "Genera lotes de preguntas PMP® para tu escuela." },
    ],
  }),
  component: SchoolGeneratePage,
});

const LEVELS = [1, 2, 3, 4, 5] as const;

function SchoolGeneratePage() {
  const { current } = useSchool();
  const orgId = current.org_id;
  const qc = useQueryClient();

  const [taskIds, setTaskIds] = useState<string[]>([]);
  const [approach, setApproach] = useState<"mixed" | SchoolApproach>("mixed");
  const [format, setFormat] = useState<SchoolFormat>("mc_single");
  const [diffMin, setDiffMin] = useState(2);
  const [diffMax, setDiffMax] = useState(4);
  const [count, setCount] = useState("10");
  const [justGenerated, setJustGenerated] = useState(false);

  const catalog = useQuery({ queryKey: ["school-eco-catalog"], queryFn: listSchoolEcoCatalog, staleTime: 600_000 });
  const overview = useQuery({ queryKey: ["school-overview", orgId], queryFn: () => getSchoolOverview(orgId) });
  const jobs = useQuery({
    queryKey: ["school-jobs", orgId],
    queryFn: () => listSchoolJobs(orgId),
    refetchInterval: (q) => (q.state.data?.jobs.some((j) => isJobActive(j.status)) ? 10_000 : false),
  });

  const remaining = jobs.data?.remainingThisMonth ?? overview.data?.generation_quota.remaining_this_month ?? null;
  const maxCount = maxBatchSize(remaining);
  const countNumber = Number.parseInt(count, 10);
  const countValid = Number.isInteger(countNumber) && countNumber >= 1 && countNumber <= maxCount;
  const quotaExhausted = remaining !== null && maxCount === 0;

  const create = useMutation({
    mutationFn: () =>
      createSchoolJob(orgId, {
        task_ids: taskIds,
        ...(approach !== "mixed" ? { approach } : {}),
        format,
        count_requested: countNumber,
        difficulty_min: diffMin,
        difficulty_max: diffMax,
      }),
    onSuccess: () => {
      setJustGenerated(true);
      toast.success("Lote de generación enviado");
      void qc.invalidateQueries({ queryKey: ["school-jobs", orgId] });
      void qc.invalidateQueries({ queryKey: ["school-overview", orgId] });
      void qc.invalidateQueries({ queryKey: ["school-questions", orgId] });
    },
    onError: () => setJustGenerated(false),
  });

  const toggleTask = (id: string, checked: boolean) =>
    setTaskIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((t) => t !== id)));

  const toggleDomain = (ids: string[], checked: boolean) =>
    setTaskIds((prev) => (checked ? [...new Set([...prev, ...ids])] : prev.filter((t) => !ids.includes(t))));

  const errorStatus = schoolErrorStatus(create.error);
  const canSubmit = taskIds.length > 0 && countValid && diffMin <= diffMax && !create.isPending;

  return (
    <SchoolShell title="Generar preguntas" description="Crea lotes de preguntas para tu escuela">
      <div className="space-y-6">
        <form
          className={cn("space-y-5", SCHOOL_CARD)}
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) create.mutate();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Nuevo lote</h2>
            <span className="text-xs text-muted-foreground">
              Cuota restante este mes:{" "}
              <span className="font-semibold text-foreground">{remaining ?? "—"}</span>
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Tareas ECO</Label>
              <span className="text-xs text-muted-foreground">{taskIds.length} seleccionadas</span>
            </div>
            {catalog.isPending && <Skeleton className="h-40 w-full" />}
            {catalog.error && (
              <p className="text-sm text-destructive">
                No se han podido cargar las tareas. {schoolErrorMessage(catalog.error)}
              </p>
            )}
            {catalog.data && (
              <div className="max-h-72 space-y-4 overflow-y-auto rounded-md border border-border p-3">
                {catalog.data.domains.map((domain) => {
                  const tasks = catalog.data.tasks.filter((t) => t.domain_id === domain.id);
                  const ids = tasks.map((t) => t.id);
                  const allChecked = ids.length > 0 && ids.every((id) => taskIds.includes(id));
                  return (
                    <div key={domain.id}>
                      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                        <Checkbox
                          checked={allChecked}
                          onCheckedChange={(c) => toggleDomain(ids, c === true)}
                        />
                        {domain.name}
                      </label>
                      <div className="mt-2 grid gap-1.5 pl-6 sm:grid-cols-2">
                        {tasks.map((task) => (
                          <label key={task.id} className="flex cursor-pointer items-start gap-2 text-sm">
                            <Checkbox
                              className="mt-0.5"
                              checked={taskIds.includes(task.id)}
                              onCheckedChange={(c) => toggleTask(task.id, c === true)}
                            />
                            <span className="min-w-0">
                              <span className="text-muted-foreground">{task.task_number}.</span> {task.title}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5">
              <Label htmlFor="school-approach">Enfoque</Label>
              <Select value={approach} onValueChange={(v) => setApproach(v as "mixed" | SchoolApproach)}>
                <SelectTrigger id="school-approach">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mixed">Mezcla</SelectItem>
                  <SelectItem value="predictive">Predictivo</SelectItem>
                  <SelectItem value="agile">Ágil</SelectItem>
                  <SelectItem value="hybrid">Híbrido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-format">Formato</Label>
              <Select value={format} onValueChange={(v) => setFormat(v as SchoolFormat)}>
                <SelectTrigger id="school-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mc_single">Opción única</SelectItem>
                  <SelectItem value="mc_multi">Opción múltiple</SelectItem>
                  <SelectItem value="mixed">Mezcla de ambas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-diff-min">Dificultad mínima</Label>
              <Select value={String(diffMin)} onValueChange={(v) => setDiffMin(Number(v))}>
                <SelectTrigger id="school-diff-min">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={String(l)}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-diff-max">Dificultad máxima</Label>
              <Select value={String(diffMax)} onValueChange={(v) => setDiffMax(Number(v))}>
                <SelectTrigger id="school-diff-max">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={String(l)}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-count">Número de preguntas</Label>
              <Input
                id="school-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.max(1, maxCount)}
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1 text-xs">
            {diffMin > diffMax && (
              <p className="text-destructive">La dificultad mínima no puede ser mayor que la máxima.</p>
            )}
            {quotaExhausted ? (
              <p className="text-destructive">Has agotado la cuota de generación de este mes.</p>
            ) : (
              !countValid && (
                <p className="text-destructive">Indica un número entre 1 y {maxCount} preguntas.</p>
              )
            )}
            <p className="text-muted-foreground">
              Máximo 25 preguntas por lote y nunca más que la cuota restante.
            </p>
          </div>

          {create.error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>
                {errorStatus === 429
                  ? "Cuota de generación agotada"
                  : errorStatus === 400
                    ? "Revisa los datos del lote"
                    : "No se ha podido generar el lote"}
              </AlertTitle>
              <AlertDescription>{schoolErrorMessage(create.error)}</AlertDescription>
            </Alert>
          )}

          {justGenerated && !create.error && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Lote enviado</AlertTitle>
              <AlertDescription>
                Las preguntas pasan automáticamente una auditoría de calidad. Aparecerán en Revisión en
                unos minutos.
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" disabled={!canSubmit} className="gap-2">
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {create.isPending ? "Generando…" : "Generar preguntas"}
          </Button>
        </form>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Historial de lotes</h2>
          {jobs.isPending ? (
            <Skeleton className="h-32 w-full" />
          ) : jobs.error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No se ha podido cargar el historial</AlertTitle>
              <AlertDescription>{schoolErrorMessage(jobs.error)}</AlertDescription>
            </Alert>
          ) : (
            jobs.data.jobs.length === 0 ? (
              <SchoolEmptyState
                icon={Sparkles}
                title="Todavía no has generado ningún lote"
                hint="Elige las tareas del ECO y crea tu primer lote de preguntas."
              />
            ) : (
            <DataTable
              head={
                <tr>
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Tareas</th>
                  <th className="px-3 py-2 text-right">Solicitadas</th>
                  <th className="px-3 py-2 text-right">Generadas</th>
                  <th className="px-3 py-2 text-right">Fallidas</th>
                  <th className="px-3 py-2">Estado</th>
                </tr>
              }
            >
              {jobs.data.jobs.map((job) => (
                <tr key={job.id}>
                  <td className="whitespace-nowrap px-3 py-2">{formatDateTime(job.created_at)}</td>
                  <td className="max-w-[320px] px-3 py-2">
                    <span className="line-clamp-2 text-muted-foreground">
                      {(job.task_titles ?? []).join(" · ") || "—"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{job.count_requested}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{job.count_generated ?? 0}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{job.count_failed ?? 0}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <span className="inline-flex items-center gap-1.5">
                      {isJobActive(job.status) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {jobStatusLabel(job.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </DataTable>
            )
          )}
        </section>
      </div>
    </SchoolShell>
  );
}
