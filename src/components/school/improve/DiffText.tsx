import { diffSide, diffWords } from "@/lib/wordDiff";
import { cn } from "@/lib/utils";

/** Un lado de la comparación Actual | Propuesta, con las palabras que cambian resaltadas. */
export function DiffText({
  before,
  after,
  side,
  className,
}: {
  before: string;
  after: string;
  side: "before" | "after";
  className?: string;
}) {
  const segments = diffSide(diffWords(before, after), side);
  if (segments.length === 0) return <span className={cn("text-muted-foreground", className)}>—</span>;
  return (
    <span className={cn("whitespace-pre-line", className)}>
      {segments.map((s, i) =>
        s.kind === "same" ? (
          <span key={i}>{s.text}</span>
        ) : s.kind === "removed" ? (
          <del key={i} className="rounded-sm bg-destructive/15 text-destructive decoration-destructive/60">
            {s.text}
          </del>
        ) : (
          <ins key={i} className="rounded-sm bg-success-soft font-medium text-success no-underline">
            {s.text}
          </ins>
        ),
      )}
    </span>
  );
}
