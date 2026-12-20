/** Lista de observaciones de la IA sobre una pregunta. */
export function IssueList({ title, issues }: { title: string; issues: string[] }) {
  if (issues.length === 0) return null;
  return (
    <div className="rounded-md border border-border bg-muted/40 p-3">
      <p className="text-[11px] font-semibold uppercase text-muted-foreground">{title}</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm">
        {issues.map((issue, i) => (
          <li key={i}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}
