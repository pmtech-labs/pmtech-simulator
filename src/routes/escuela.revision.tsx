import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ClipboardCheck, Loader2, Pencil, Wand2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DataTable, Pager } from "@/components/admin/AdminShell";
import { ImprovementDialog } from "@/components/school/improve/ImprovementDialog";
import { QuestionEditDialog } from "@/components/school/improve/QuestionEditDialog";
import { QualityBadge } from "@/components/school/QualityBadge";
import { hasPendingImprovement, QuestionTags } from "@/components/school/QuestionTags";
import { SchoolQuestionDialog } from "@/components/school/SchoolQuestionDialog";
import { SchoolEmptyState } from "@/components/school/SchoolEmptyState";
import { SchoolShell } from "@/components/school/SchoolShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useSchool } from "@/hooks/useSchool";
import { isEditableFormat } from "@/lib/questionContent";
import { formatLabel } from "@/lib/questionStatus";
import { canPublish } from "@/lib/schoolAccess";
import {
  getImproveRemaining,
  listSchoolQuestions,
  proposeImprovement,
  reauditSchoolQuestions,
  SCHOOL_PAGE_SIZE,
  schoolErrorMessage,
  schoolErrorStatus,
  updateSchoolQuestionStatus,
  type ProposeResult,
  type SchoolQuestion,
} from "@/services/schoolService";

const QUALITY_FILTERS = ["passed", "flagged", "failed", "pending"] as const;
type QualityFilter = (typeof QUALITY_FILTERS)[number];

const ORIGIN_FILTERS = ["ia", "importadas"] as const;
type OriginFilter = (typeof ORIGIN_FILTERS)[number];

/** Valor de `origin` que se envía a `admin_questions` para cada opción del selector. */
const ORIGIN_PARAM: Record<OriginFilter, string> = { ia: "generated", importadas: "imported" };

interface RevisionSearch {
  tab?: "publicadas";
  calidad?: QualityFilter;
  origen?: OriginFilter;
  import_id?: string;
  page?: number;
}

export const Route = createFileRoute("/escuela/revision")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): RevisionSearch => {
    const out: RevisionSearch = {};
    if (search["tab"] === "publicadas") out.tab = "publicadas";
    const calidad = search["calidad"];
    if (typeof calidad === "string" && (QUALITY_FILTERS as readonly string[]).includes(calidad)) {
      out.calidad = calidad as QualityFilter;
    }
    const origen = search["origen"];
    if (typeof origen === "string" && (ORIGIN_FILTERS as readonly string[]).includes(origen)) {
      out.origen = origen as OriginFilter;
    }
    const importId = search["import_id"];
    if (typeof importId === "string" && importId.trim()) out.import_id = importId.trim();
    const page = Number(search["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Revisión · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Revisa, publica o rechaza las preguntas generadas para tu escuela." },
      { property: "og:title", content: "Revisión · Panel de escuela" },
      { property: "og:description", content: "Revisa, publica o rechaza las preguntas de tu escuela." },
    ],
  }),
  component: SchoolReviewPage,
});

const GATE_MESSAGE = "La pregunta no ha superado la puerta de calidad o la debe aprobar un revisor.";

type StatusChange = { id: string; status: "published" | "rejected" | "retired"; reason?: string | undefined };

const DONE_LABEL: Record<StatusChange["status"], string> = {
  published: "Pregunta publicada",
  rejected: "Pregunta rechazada",
  retired: "Pregunta retirada",
};

function SchoolReviewPage() {
  const { current } = useSchool();
  const orgId = current.org_id;
  const qc = useQueryClient();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const tab = search.tab === "publicadas" ? "published" : "draft";
  const page = search.page ?? 1;
  const quality = tab === "draft" ? search.calidad : undefined;

  const [openId, setOpenId] = useState<string | null>(null);
  const [reasonFor, setReasonFor] = useState<{ id: string; number: number; status: "rejected" | "retired" } | null>(null);
  const [reason, setReason] = useState("");
  const [improve, setImprove] = useState<{ question: SchoolQuestion; result: ProposeResult; version: number } | null>(
    null,
  );
  const [editing, setEditing] = useState<SchoolQuestion | null>(null);

  const importId = search.import_id;
  // Con una importación concreta, el origen ya está acotado.
  const origin = importId ? undefined : search.origen;

  const list = useQuery({
    queryKey: ["school-questions", orgId, "list", tab, page, quality ?? "all", origin ?? "all", importId ?? "all"],
    queryFn: () =>
      listSchoolQuestions(orgId, {
        status: tab,
        page,
        qualityStatus: quality,
        origin: origin ? ORIGIN_PARAM[origin] : undefined,
        importId,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: (q) =>
      tab === "draft" && q.state.data?.rows.some((r) => r.quality_status === "pending") ? 15_000 : false,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["school-questions", orgId] });

  const improveQuota = useQuery({
    queryKey: ["school-improve-quota", orgId],
    queryFn: () => getImproveRemaining(orgId),
    enabled: tab === "draft",
  });

  const propose = useMutation({
    mutationFn: (v: { question: SchoolQuestion; force?: boolean; instructions?: string }) =>
      proposeImprovement(orgId, { questionId: v.question.id, force: v.force, instructions: v.instructions }),
    onSuccess: (result, v) => {
      setOpenId(null);
      setImprove((prev) => ({ question: v.question, result, version: (prev?.version ?? 0) + 1 }));
      if (result.improve_remaining !== null) {
        qc.setQueryData(["school-improve-quota", orgId], result.improve_remaining);
      } else {
        void qc.invalidateQueries({ queryKey: ["school-improve-quota", orgId] });
      }
      void qc.invalidateQueries({ queryKey: ["school-overview", orgId] });
      void refresh();
    },
    onError: (error) => {
      toast.error(
        schoolErrorStatus(error) === 429
          ? "Has agotado las propuestas de mejora"
          : "No se ha podido proponer la mejora",
        { description: schoolErrorMessage(error) },
      );
    },
  });
  const improvingId = propose.isPending ? (propose.variables?.question.id ?? null) : null;

  const changeStatus = useMutation({
    mutationFn: (v: StatusChange) => updateSchoolQuestionStatus(orgId, [v.id], v.status, v.reason),
    onSuccess: (_d, v) => {
      toast.success(DONE_LABEL[v.status]);
      setOpenId(null);
      setReasonFor(null);
      setReason("");
      void refresh();
    },
    onError: (error, v) => {
      if (schoolErrorStatus(error) === 409) {
        toast.error(v.status === "published" ? "No se puede publicar" : "No se puede aplicar el cambio", {
          description: schoolErrorMessage(error, GATE_MESSAGE),
        });
      } else {
        toast.error(
          v.status === "published" ? "No se ha podido publicar la pregunta" : "No se ha podido aplicar el cambio",
          { description: schoolErrorMessage(error) },
        );
      }
    },
  });

  const reaudit = useMutation({
    mutationFn: (id: string) => reauditSchoolQuestions(orgId, [id]),
    onSuccess: () => {
      toast.success("Auditoría solicitada", { description: "El resultado se actualizará en unos minutos." });
      void refresh();
    },
    onError: (error) => toast.error("No se ha podido reauditar", { description: schoolErrorMessage(error) }),
  });

  const busy = changeStatus.isPending || reaudit.isPending || propose.isPending;
  const rows = list.data?.rows ?? [];
  const opened = rows.find((r) => r.id === openId) ?? null;
  const reasonRequired = reasonFor?.status === "rejected";

  const askReason = (q: SchoolQuestion, status: "rejected" | "retired", initialReason = "") => {
    setReason(initialReason);
    setReasonFor({ id: q.id, number: q.question_number, status });
  };

  return (
    <SchoolShell title="Revisión" description="Revisa las preguntas antes de publicarlas a tus alumnos">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={tab}
            onValueChange={(v) =>
              void navigate({
                to: ".",
                search: (prev) => ({
                  ...(prev.origen ? { origen: prev.origen } : {}),
                  ...(prev.import_id ? { import_id: prev.import_id } : {}),
                  ...(v === "published" ? { tab: "publicadas" as const } : {}),
                }),
              })
            }
          >
            <TabsList>
              <TabsTrigger value="draft">Pendientes</TabsTrigger>
              <TabsTrigger value="published">Publicadas</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {!importId && (
              <div className="flex items-center gap-2">
                <Label htmlFor="school-origin" className="text-xs text-muted-foreground">
                  Origen
                </Label>
                <Select
                  value={origin ?? "all"}
                  onValueChange={(v) =>
                    void navigate({
                      to: ".",
                      search: (prev) => {
                        const { origen: _origen, page: _page, ...rest } = prev;
                        return v === "all" ? rest : { ...rest, origen: v as OriginFilter };
                      },
                    })
                  }
                >
                  <SelectTrigger id="school-origin" className="h-9 w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="ia">Generadas con IA</SelectItem>
                    <SelectItem value="importadas">Importadas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {tab === "draft" && (
              <div className="flex items-center gap-2">
                <Label htmlFor="school-quality" className="text-xs text-muted-foreground">
                  Calidad
                </Label>
                <Select
                  value={quality ?? "all"}
                  onValueChange={(v) =>
                    void navigate({
                      to: ".",
                      search: (prev) => {
                        const { calidad: _calidad, page: _page, ...rest } = prev;
                        return v === "all" ? rest : { ...rest, calidad: v as QualityFilter };
                      },
                    })
                  }
                >
                  <SelectTrigger id="school-quality" className="h-9 w-52">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="passed">Superada</SelectItem>
                    <SelectItem value="flagged">Revisar con atención</SelectItem>
                    <SelectItem value="failed">Bloqueada</SelectItem>
                    <SelectItem value="pending">En auditoría</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        {importId && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
            <span>Mostrando solo las preguntas de una importación.</span>
            <Button
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() =>
                void navigate({
                  to: ".",
                  search: (prev) => {
                    const { import_id: _importId, page: _page, ...rest } = prev;
                    return rest;
                  },
                })
              }
            >
              <X className="h-3.5 w-3.5" /> Quitar filtro
            </Button>
          </div>
        )}

        {tab === "draft" && improveQuota.data != null && (
          <p className="text-sm text-muted-foreground">
            Te quedan <span className="font-semibold text-foreground tabular-nums">{improveQuota.data}</span>{" "}
            {improveQuota.data === 1 ? "propuesta" : "propuestas"} de mejora este mes.
          </p>
        )}

        {list.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : list.error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No se han podido cargar las preguntas</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              {schoolErrorMessage(list.error)}
              <Button size="sm" variant="outline" onClick={() => void list.refetch()}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {rows.length === 0 ? (
              <SchoolEmptyState
                icon={ClipboardCheck}
                title="No hay preguntas en esta vista"
                hint="Prueba con otro filtro, genera un lote nuevo o importa tu banco de preguntas."
              />
            ) : (
            <DataTable
              head={
                <tr>
                  <th className="px-3 py-2">N.º</th>
                  <th className="px-3 py-2">Enunciado</th>
                  <th className="px-3 py-2">Tarea</th>
                  <th className="px-3 py-2">Formato</th>
                  {tab === "draft" && <th className="px-3 py-2">Calidad</th>}
                  <th className="px-3 py-2 text-right">Acciones</th>
                </tr>
              }
            >
              {rows.map((q) => (
                <tr key={q.id} className="align-top">
                  <td className="whitespace-nowrap px-3 py-2 font-semibold tabular-nums">#{q.question_number}</td>
                  <td className="max-w-[360px] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setOpenId(q.id)}
                      className="line-clamp-2 text-left hover:underline"
                    >
                      {q.stem}
                    </button>
                    <div className="mt-1 empty:hidden">
                      <QuestionTags question={q} />
                    </div>
                  </td>
                  <td className="max-w-[200px] px-3 py-2 text-muted-foreground">
                    <span className="line-clamp-2">{q.task_title ?? "—"}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{formatLabel(q.format)}</td>
                  {tab === "draft" && (
                    <td className="px-3 py-2">
                      <QualityBadge status={q.quality_status} />
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {tab === "draft" && isEditableFormat(q.format) && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            disabled={busy}
                            title={hasPendingImprovement(q) ? "Abre la propuesta pendiente, sin coste" : undefined}
                            onClick={() => propose.mutate({ question: q })}
                          >
                            {improvingId === q.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Wand2 className="h-3.5 w-3.5" />
                            )}
                            {improvingId === q.id ? "Analizando la pregunta…" : "Proponer mejora"}
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1.5" disabled={busy} onClick={() => setEditing(q)}>
                            <Pencil className="h-3.5 w-3.5" /> Editar
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setOpenId(q.id)}>
                        Ver
                      </Button>
                      {tab === "draft" ? (
                        <Button
                          size="sm"
                          disabled={busy || !canPublish(q.quality_status)}
                          onClick={() => changeStatus.mutate({ id: q.id, status: "published" })}
                        >
                          Publicar
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => askReason(q, "retired")}>
                          Retirar
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
            )}
            <Pager
              page={page}
              pageSize={SCHOOL_PAGE_SIZE}
              total={list.data.total}
              onPage={(p) => void navigate({ to: ".", search: (prev) => ({ ...prev, page: p }) })}
            />
          </>
        )}
      </div>

      <SchoolQuestionDialog
        question={reasonFor ? null : opened}
        busy={busy}
        onOpenChange={(open) => {
          if (!open) setOpenId(null);
        }}
        onPublish={(q) => changeStatus.mutate({ id: q.id, status: "published" })}
        onReject={(q) => askReason(q, "rejected")}
        onRetire={(q) => askReason(q, "retired")}
        onReaudit={(q) => reaudit.mutate(q.id)}
        onImprove={(q) => propose.mutate({ question: q })}
        onEdit={(q) => {
          setOpenId(null);
          setEditing(q);
        }}
        improving={improvingId !== null && improvingId === openId}
      />

      {improve && (
        <ImprovementDialog
          key={`${improve.question.id}-${improve.version}`}
          orgId={orgId}
          question={improve.question}
          result={improve.result}
          proposing={improvingId === improve.question.id}
          onClose={() => setImprove(null)}
          onRequestVersion={(instructions) =>
            propose.mutate({ question: improve.question, force: true, instructions })
          }
          onRetry={() => propose.mutate({ question: improve.question })}
          onReject={(prefill) => {
            const q = improve.question;
            setImprove(null);
            askReason(q, "rejected", prefill);
          }}
          onChanged={() => void refresh()}
        />
      )}

      {editing && (
        <QuestionEditDialog
          key={editing.id}
          orgId={orgId}
          question={editing}
          onClose={() => setEditing(null)}
          onChanged={() => void refresh()}
        />
      )}

      <Dialog
        open={Boolean(reasonFor)}
        onOpenChange={(open) => {
          if (!open && !changeStatus.isPending) setReasonFor(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {reasonRequired ? "Rechazar" : "Retirar"} la pregunta #{reasonFor?.number}
            </DialogTitle>
            <DialogDescription>
              {reasonRequired
                ? "Indica el motivo del rechazo. Es obligatorio y queda registrado."
                : "La pregunta dejará de estar disponible para tus alumnos. Puedes indicar el motivo."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="school-reason">Motivo{reasonRequired ? "" : " (opcional)"}</Label>
            <Textarea
              id="school-reason"
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe brevemente el motivo"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" disabled={changeStatus.isPending} onClick={() => setReasonFor(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={changeStatus.isPending || (reasonRequired && !reason.trim())}
              onClick={() => {
                if (reasonFor) changeStatus.mutate({ id: reasonFor.id, status: reasonFor.status, reason });
              }}
            >
              {changeStatus.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {reasonRequired ? "Rechazar pregunta" : "Retirar pregunta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SchoolShell>
  );
}
