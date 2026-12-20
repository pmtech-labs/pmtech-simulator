import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { validateEditedContent, type QuestionContent } from "@/lib/questionContent";

/**
 * Formulario de edición de una pregunta. Los ids de las opciones no se pueden
 * cambiar y se mantiene el número de respuestas correctas de `base`.
 */
export function QuestionEditForm({
  base,
  initial,
  pending,
  error,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  base: QuestionContent;
  initial: QuestionContent;
  pending: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (edited: QuestionContent) => void;
  onCancel: () => void;
}) {
  const [stem, setStem] = useState(initial.stem);
  const [options, setOptions] = useState(initial.options);
  const [correct, setCorrect] = useState(initial.correct_answer);
  const [explanation, setExplanation] = useState(initial.explanation);
  const [validation, setValidation] = useState<string | null>(null);

  const required = base.correct_answer.length;
  const single = required === 1;

  const toggle = (id: string) => {
    setCorrect((prev) => {
      if (single) return [id];
      return prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id];
    });
  };

  const submit = () => {
    const edited: QuestionContent = {
      stem: stem.trim(),
      options: options.map((o) => ({ id: o.id, text: o.text.trim() })),
      correct_answer: options.map((o) => o.id).filter((id) => correct.includes(id)),
      explanation: explanation.trim(),
    };
    const problem = validateEditedContent(base, edited);
    setValidation(problem);
    if (!problem) onSubmit(edited);
  };

  const message = validation ?? error;

  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending) submit();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="q-edit-stem">Enunciado</Label>
        <Textarea id="q-edit-stem" rows={5} value={stem} onChange={(e) => setStem(e.target.value)} />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Opciones</legend>
        <p className="text-xs text-muted-foreground">
          {single
            ? "Marca la respuesta correcta (exactamente 1)."
            : `Marca las respuestas correctas (exactamente ${required}).`}{" "}
          Las letras de las opciones no se pueden cambiar.
        </p>
        {options.map((o) => (
          <div key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2">
            <div className="flex items-center gap-1.5 pt-2">
              <Checkbox
                id={`q-edit-correct-${o.id}`}
                aria-label={`Opción ${o.id} correcta`}
                checked={correct.includes(o.id)}
                onCheckedChange={() => toggle(o.id)}
              />
              <Label htmlFor={`q-edit-correct-${o.id}`} className="w-4 font-semibold">
                {o.id}
              </Label>
            </div>
            <Textarea
              aria-label={`Texto de la opción ${o.id}`}
              rows={2}
              value={o.text}
              onChange={(e) =>
                setOptions((prev) => prev.map((p) => (p.id === o.id ? { ...p, text: e.target.value } : p)))
              }
            />
          </div>
        ))}
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="q-edit-explanation">Explicación</Label>
        <Textarea
          id="q-edit-explanation"
          rows={5}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
        />
      </div>

      {message && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {pending && (
          <span className="mr-auto text-xs text-muted-foreground">
            Guardando y volviendo a pasar la auditoría de calidad… puede tardar hasta 30 segundos.
          </span>
        )}
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
