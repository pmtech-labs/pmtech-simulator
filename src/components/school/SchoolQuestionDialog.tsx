import { AlertTriangle, Loader2, Pencil, RefreshCw, Wand2 } from "lucide-react";

import { QualityBadge } from "@/components/school/QualityBadge";
import { QualityReportBlock } from "@/components/school/QualityReportBlock";
import { hasPendingImprovement, QuestionTags } from "@/components/school/QuestionTags";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { isEditableFormat } from "@/lib/questionContent";
import { formatLabel } from "@/lib/questionStatus";
import { canPublish } from "@/lib/schoolAccess";
import { cn } from "@/lib/utils";
import type { SchoolQuestion } from "@/services/schoolService";

interface Props {
  question: SchoolQuestion | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onPublish: (q: SchoolQuestion) => void;
  onReject: (q: SchoolQuestion) => void;
  onRetire: (q: SchoolQuestion) => void;
  onReaudit: (q: SchoolQuestion) => void;
  onImprove: (q: SchoolQuestion) => void;
  onEdit: (q: SchoolQuestion) => void;
  /** Hay una propuesta de mejora en curso para esta pregunta. */
  improving: boolean;
}

function toStrings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined && v !== "").map((v) => String(v));
  if (typeof value === "string" && value.trim()) return [value];
  return [];
}

/** Detalle de una pregunta de la escuela: contenido, informe de calidad y acciones. */
export function SchoolQuestionDialog({
  question: q,
  busy,
  onOpenChange,
  onPublish,
  onReject,
  onRetire,
  onReaudit,
  onImprove,
  onEdit,
  improving,
}: Props) {
  const importConcerns = toStrings(q?.quality_report?.import_concerns);
  const editable = isEditableFormat(q?.format);
  const options = Array.isArray(q?.options) ? (q.options as Array<Record<string, unknown>>) : [];
  const correct = JSON.stringify(q?.correct_answer ?? "");
  const publishable = canPublish(q?.quality_status);

  return (
    <Dialog open={Boolean(q)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            {q ? `Pregunta #${q.question_number}` : "Pregunta"}
            {q && q.status === "draft" && <QualityBadge status={q.quality_status} />}
            {q && <QuestionTags question={q} />}
          </DialogTitle>
          <DialogDescription>
            {q ? `${q.task_title ?? "Sin tarea"} · ${formatLabel(q.format)}` : ""}
          </DialogDescription>
        </DialogHeader>

        {q && (
          <div className="space-y-4 text-sm">
            {q.cluster_scenario && (
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <p className="text-[11px] font-semibold uppercase text-muted-foreground">Escenario del caso</p>
                <p className="mt-1 whitespace-pre-line">{q.cluster_scenario}</p>
              </div>
            )}

            <p className="whitespace-pre-line font-medium">{q.stem}</p>

            <ul className="space-y-1.5">
              {options.map((opt, i) => {
                const id = String(opt["id"] ?? opt["key"] ?? String.fromCharCode(65 + i));
                const text = String(opt["text"] ?? opt["label"] ?? "");
                const isCorrect = correct.includes(`"${id}"`);
                return (
                  <li
                    key={id}
                    className={cn(
                      "rounded-md border px-3 py-2",
                      isCorrect ? "border-success bg-success-soft" : "border-border bg-card",
                    )}
                  >
                    <span className="font-semibold">{id}.</span> {text}
                    {isCorrect && (
                      <span className="ml-2 text-xs font-semibold text-success">Respuesta correcta</span>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="rounded-md border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">Explicación</p>
              <p className="mt-1 whitespace-pre-line">{q.explanation || "—"}</p>
            </div>

            {importConcerns.length > 0 && (
              <div className="rounded-md border border-warning/40 bg-warning-soft p-3 text-accent-foreground">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase">
                  <AlertTriangle className="h-3.5 w-3.5" /> Observaciones al importar
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {importConcerns.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            <QualityReportBlock report={q.quality_report} />

            {q.status !== "draft" && editable && (
              <p className="text-xs text-muted-foreground">Vuelve a borrador para editar.</p>
            )}

            {q.status === "draft" && !publishable && (
              <p className="text-xs text-muted-foreground">
                {q.quality_status === "pending"
                  ? "No se puede publicar hasta que termine la auditoría de calidad."
                  : "No se puede publicar: la pregunta no ha superado la auditoría de calidad."}
              </p>
            )}
          </div>
        )}

        {q && (
          <DialogFooter className="flex-wrap gap-2 sm:gap-2">
            {busy && !improving && <Loader2 className="h-4 w-4 animate-spin self-center text-muted-foreground" />}
            {q.status === "draft" && editable && (
              <>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => onImprove(q)}
                  className="gap-1.5"
                  title={hasPendingImprovement(q) ? "Abre la propuesta pendiente, sin coste" : undefined}
                >
                  {improving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  {improving ? "Analizando la pregunta…" : "Proponer mejora"}
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => onEdit(q)} className="gap-1.5">
                  <Pencil className="h-4 w-4" /> Editar
                </Button>
              </>
            )}
            {q.status === "draft" && (
              <>
                <Button variant="outline" disabled={busy} onClick={() => onReaudit(q)} className="gap-1.5">
                  <RefreshCw className="h-4 w-4" /> Reauditar
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => onReject(q)}>
                  Rechazar
                </Button>
                <Button disabled={busy || !publishable} onClick={() => onPublish(q)}>
                  Publicar
                </Button>
              </>
            )}
            {q.status === "published" && (
              <Button variant="outline" disabled={busy} onClick={() => onRetire(q)}>
                Retirar
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
