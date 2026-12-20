import type { SchoolQuestion } from "@/services/schoolService";

function Tag({ children, className }: { children: string; className: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}>
      {children}
    </span>
  );
}

export function hasPendingImprovement(q: SchoolQuestion): boolean {
  return q.quality_report?.improvement?.status === "pending";
}

/** Insignias «Importada» y «Propuesta pendiente» de una pregunta. */
export function QuestionTags({ question: q }: { question: SchoolQuestion }) {
  const imported = q.origin === "imported";
  const pending = q.status === "draft" && hasPendingImprovement(q);
  if (!imported && !pending) return null;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {imported && <Tag className="bg-secondary text-secondary-foreground">Importada</Tag>}
      {pending && <Tag className="bg-primary/15 text-primary">Propuesta pendiente</Tag>}
    </span>
  );
}
