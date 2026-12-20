import { useMutation } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AcceptResultPanel } from "@/components/school/improve/AcceptResultPanel";
import { ImprovementCompare } from "@/components/school/improve/ImprovementCompare";
import { IssueList } from "@/components/school/improve/IssueList";
import { QuestionEditForm } from "@/components/school/improve/QuestionEditForm";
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
import { Textarea } from "@/components/ui/textarea";
import type { QuestionContent } from "@/lib/questionContent";
import {
  acceptImprovement,
  discardImprovement,
  schoolErrorMessage,
  type ProposeResult,
  type SchoolQuestion,
} from "@/services/schoolService";

type View = "result" | "edit" | "another";

export const NOT_RECOVERABLE_REASON = "El planteamiento no es recuperable según el revisor IA.";

/**
 * Resultado de «Proponer mejora» para una pregunta: comparación con la
 * propuesta y acciones. El componente se monta de nuevo con cada propuesta.
 */
export function ImprovementDialog({
  orgId,
  question,
  result,
  proposing,
  onClose,
  onRequestVersion,
  onRetry,
  onReject,
  onChanged,
}: {
  orgId: string;
  question: SchoolQuestion;
  result: ProposeResult;
  /** Hay una nueva propuesta en curso para esta pregunta. */
  proposing: boolean;
  onClose: () => void;
  onRequestVersion: (instructions: string) => void;
  onRetry: () => void;
  onReject: (reason: string) => void;
  /** La pregunta ha cambiado: hay que refrescar la cola. */
  onChanged: () => void;
}) {
  const [view, setView] = useState<View>("result");
  const [instructions, setInstructions] = useState("");
  const { improvement, original } = result;
  const proposed = improvement.status === "pending" ? improvement.proposed : null;

  const accept = useMutation({
    mutationFn: (edited?: QuestionContent) => acceptImprovement(orgId, question.id, edited),
    onSuccess: () => onChanged(),
  });

  const discard = useMutation({
    mutationFn: () => discardImprovement(orgId, question.id),
    onSuccess: () => {
      toast.success("Propuesta descartada");
      onChanged();
      onClose();
    },
    onError: (error) => toast.error("No se ha podido descartar la propuesta", { description: schoolErrorMessage(error) }),
  });

  const busy = accept.isPending || discard.isPending || proposing;
  const acceptError = accept.error ? schoolErrorMessage(accept.error) : null;

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Propuesta de mejora · Pregunta #{question.question_number}</DialogTitle>
          <DialogDescription>
            {result.charged
              ? "Esta propuesta ha consumido 1 de tus propuestas de mejora del mes."
              : "Consultar esta propuesta no ha consumido cuota."}
            {improvement.difficulty_estimate != null ? ` Dificultad estimada: ${improvement.difficulty_estimate}/5.` : ""}
          </DialogDescription>
        </DialogHeader>

        {proposing ? (
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 p-4 text-sm" role="status">
            <Loader2 className="h-4 w-4 animate-spin" /> Analizando la pregunta… puede tardar hasta un minuto.
          </div>
        ) : accept.data ? (
          <>
            <AcceptResultPanel result={accept.data} />
            <DialogFooter>
              <Button onClick={onClose}>Cerrar</Button>
            </DialogFooter>
          </>
        ) : proposed && view === "edit" ? (
          <QuestionEditForm
            base={original}
            initial={proposed}
            pending={accept.isPending}
            error={acceptError}
            submitLabel="Guardar y aceptar"
            onSubmit={(edited) => accept.mutate(edited)}
            onCancel={() => setView("result")}
          />
        ) : proposed && view === "another" ? (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              onRequestVersion(instructions);
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="improve-instructions">Indicaciones para la IA (opcional)</Label>
              <Textarea
                id="improve-instructions"
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Por ejemplo: acorta el enunciado y haz los distractores más plausibles"
              />
              <p className="text-xs text-muted-foreground">
                Pedir otra versión sustituye la propuesta actual y consume 1 propuesta de mejora.
              </p>
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={() => setView("result")}>
                Volver
              </Button>
              <Button type="submit">Pedir otra versión</Button>
            </DialogFooter>
          </form>
        ) : proposed ? (
          <>
            <IssueList title="Qué mejora" issues={improvement.issues} />
            <ImprovementCompare
              original={original}
              proposed={proposed}
              currentScenario={question.cluster_scenario ?? null}
              proposedScenario={improvement.proposed_scenario}
            />
            {acceptError && (
              <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {acceptError}
              </p>
            )}
            {accept.isPending && (
              <p className="text-xs text-muted-foreground" role="status">
                Guardando y volviendo a pasar la auditoría de calidad… puede tardar hasta 30 segundos.
              </p>
            )}
            <DialogFooter className="flex-wrap gap-2 sm:gap-2">
              <Button variant="ghost" disabled={busy} onClick={() => discard.mutate()} className="sm:mr-auto">
                {discard.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Descartar
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => setView("another")}>
                Pedir otra versión
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => setView("edit")}>
                Editar y aceptar
              </Button>
              <Button disabled={busy} onClick={() => accept.mutate(undefined)}>
                {accept.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Aceptar
              </Button>
            </DialogFooter>
          </>
        ) : improvement.status === "no_changes" ? (
          <>
            <p className="rounded-md border border-border bg-card p-3 text-sm font-medium">
              El revisor IA no ve mejoras necesarias.
            </p>
            <IssueList title="Observaciones" issues={improvement.issues} />
            <DialogFooter>
              <Button onClick={onClose}>Cerrar</Button>
            </DialogFooter>
          </>
        ) : improvement.status === "not_recoverable" ? (
          <>
            <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">
              El planteamiento no es recuperable: recomendamos rechazarla.
            </p>
            <IssueList title="Motivos" issues={improvement.issues} />
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={onClose}>
                Cerrar
              </Button>
              <Button
                variant="destructive"
                onClick={() => onReject([NOT_RECOVERABLE_REASON, ...improvement.issues].join(" "))}
              >
                Rechazar la pregunta
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {improvement.error ?? "No se ha podido generar la propuesta de mejora."}
            </p>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={onClose}>
                Cerrar
              </Button>
              <Button onClick={onRetry} className="gap-1.5">
                <RefreshCw className="h-4 w-4" /> Reintentar
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
