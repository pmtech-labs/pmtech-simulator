import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DataTable, Pager } from "@/components/admin/AdminShell";
import { QualityBadge } from "@/components/school/QualityBadge";
import { SchoolQuestionDialog } from "@/components/school/SchoolQuestionDialog";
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
import { formatLabel } from "@/lib/questionStatus";
import { canPublish } from "@/lib/schoolAccess";
import {
  listSchoolQuestions,
  reauditSchoolQuestions,
  SCHOOL_PAGE_SIZE,
  schoolErrorMessage,
  schoolErrorStatus,
  updateSchoolQuestionStatus,
  type SchoolQuestion,
} from "@/services/schoolService";

const QUALITY_FILTERS = ["passed", "flagged", "failed", "pending"] as const;
type QualityFilter = (typeof QUALITY_FILTERS)[number];

interface RevisionSearch {
  tab?: "publicadas";
  calidad?: QualityFilter;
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

  const list = useQuery({
    queryKey: ["school-questions", orgId, "list", tab, page, quality ?? "all"],
    queryFn: () => listSchoolQuestions(orgId, { status: tab, page, qualityStatus: quality }),
    placeholderData: keepPreviousData,
    refetchInterval: (q) =>
      tab === "draft" && q.state.data?.rows.some((r) => r.quality_status === "pending") ? 15_000 : false,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["school-questions", orgId] });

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

  const busy = changeStatus.isPending || reaudit.isPending;
  const rows = list.data?.rows ?? [];
  const opened = rows.find((r) => r.id === openId) ?? null;
  const reasonRequired = reasonFor?.status === "rejected";

  const askReason = (q: SchoolQuestion, status: "rejected" | "retired") => {
    setReason("");
    setReasonFor({ id: q.id, number: q.question_number, status });
  };

  return (
    <SchoolShell title="Revisión" description="Revisa las preguntas antes de publicarlas a tus alumnos">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={tab}
            onValueChange={(v) =>
              void navigate({ to: ".", search: v === "published" ? { tab: "publicadas" } : {} })
            }
          >
            <TabsList>
              <TabsTrigger value="draft">Pendientes</TabsTrigger>
              <TabsTrigger value="published">Publicadas</TabsTrigger>
            </TabsList>
          </Tabs>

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
                    search: v === "all" ? {} : { calidad: v as QualityFilter },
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
            <DataTable
              empty={rows.length === 0}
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
                    <div className="flex justify-end gap-1.5">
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
      />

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
