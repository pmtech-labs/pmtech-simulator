import { useMutation } from "@tanstack/react-query";

import { AcceptResultPanel } from "@/components/school/improve/AcceptResultPanel";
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
import { toQuestionContent, type QuestionContent } from "@/lib/questionContent";
import { acceptImprovement, schoolErrorMessage, type SchoolQuestion } from "@/services/schoolService";

/** Edición manual de una pregunta en borrador (sin IA ni coste). */
export function QuestionEditDialog({
  orgId,
  question,
  onClose,
  onChanged,
}: {
  orgId: string;
  question: SchoolQuestion;
  onClose: () => void;
  onChanged: () => void;
}) {
  const current = toQuestionContent(question);
  const save = useMutation({
    mutationFn: (edited: QuestionContent) => acceptImprovement(orgId, question.id, edited),
    onSuccess: () => onChanged(),
  });

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar la pregunta #{question.question_number}</DialogTitle>
          <DialogDescription>
            Edición manual, sin IA ni coste. Al guardar, la pregunta vuelve a pasar la auditoría de calidad.
          </DialogDescription>
        </DialogHeader>
        {save.data ? (
          <>
            <AcceptResultPanel result={save.data} />
            <DialogFooter>
              <Button onClick={onClose}>Cerrar</Button>
            </DialogFooter>
          </>
        ) : (
          <QuestionEditForm
            base={current}
            initial={current}
            pending={save.isPending}
            error={save.error ? schoolErrorMessage(save.error) : null}
            submitLabel="Guardar cambios"
            onSubmit={(edited) => save.mutate(edited)}
            onCancel={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
