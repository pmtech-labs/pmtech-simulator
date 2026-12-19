import { Loader2, RefreshCw } from "lucide-react";

import { QualityBadge } from "@/components/school/QualityBadge";
import { QualityReportBlock } from "@/components/school/QualityReportBlock";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
}: Props) {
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

            <QualityReportBlock report={q.quality_report} />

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
          <DialogFooter className="gap-2 sm:gap-2">
            {busy && <Loader2 className="h-4 w-4 animate-spin self-center text-muted-foreground" />}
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
