import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

import { DiffText } from "@/components/school/improve/DiffText";
import type { QuestionContent } from "@/lib/questionContent";
import { cn } from "@/lib/utils";

function Column({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-md border border-border bg-card p-3">
      <p className="mb-1 text-[11px] font-semibold uppercase text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function Pair({ title, before, after }: { title: string; before: string; after: string }) {
  return (
    <section>
      <h3 className="mb-1.5 text-xs font-semibold">{title}</h3>
      <div className="grid gap-2 md:grid-cols-2">
        <Column label="Actual">
          <DiffText before={before} after={after} side="before" />
        </Column>
        <Column label="Propuesta">
          <DiffText before={before} after={after} side="after" />
        </Column>
      </div>
    </section>
  );
}

function OptionRow({ id, correct, children }: { id: string; correct: boolean; children: ReactNode }) {
  return (
    <li className={cn("rounded-md border px-2.5 py-1.5", correct ? "border-success bg-success-soft" : "border-border")}>
      <span className="font-semibold">{id}.</span> {children}
      {correct && <span className="ml-2 whitespace-nowrap text-xs font-semibold text-success">Correcta</span>}
    </li>
  );
}

/** Comparación Actual | Propuesta de enunciado, opciones, explicación y escenario. */
export function ImprovementCompare({
  original,
  proposed,
  currentScenario,
  proposedScenario,
}: {
  original: QuestionContent;
  proposed: QuestionContent;
  currentScenario: string | null;
  proposedScenario: string | null;
}) {
  const proposedById = new Map(proposed.options.map((o) => [o.id, o.text]));
  const originalById = new Map(original.options.map((o) => [o.id, o.text]));

  return (
    <div className="space-y-4 text-sm">
      {proposedScenario && (
        <section className="space-y-1.5">
          <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-accent-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Esta propuesta también cambia el <strong>escenario compartido del caso</strong>. Si la aceptas, el nuevo
              escenario se aplicará a todas las preguntas de ese caso.
            </p>
          </div>
          <Pair title="Escenario del caso" before={currentScenario ?? ""} after={proposedScenario} />
        </section>
      )}

      <Pair title="Enunciado" before={original.stem} after={proposed.stem} />

      <section>
        <h3 className="mb-1.5 text-xs font-semibold">Opciones</h3>
        <div className="grid gap-2 md:grid-cols-2">
          <Column label="Actual">
            <ul className="space-y-1.5">
              {original.options.map((o) => (
                <OptionRow key={o.id} id={o.id} correct={original.correct_answer.includes(o.id)}>
                  <DiffText before={o.text} after={proposedById.get(o.id) ?? o.text} side="before" />
                </OptionRow>
              ))}
            </ul>
          </Column>
          <Column label="Propuesta">
            <ul className="space-y-1.5">
              {proposed.options.map((o) => (
                <OptionRow key={o.id} id={o.id} correct={proposed.correct_answer.includes(o.id)}>
                  <DiffText before={originalById.get(o.id) ?? ""} after={o.text} side="after" />
                </OptionRow>
              ))}
            </ul>
          </Column>
        </div>
      </section>

      <Pair title="Explicación" before={original.explanation} after={proposed.explanation} />
    </div>
  );
}
