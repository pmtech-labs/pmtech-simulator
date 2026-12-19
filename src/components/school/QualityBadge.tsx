import { cn } from "@/lib/utils";

const QUALITY: Record<string, { label: string; className: string }> = {
  passed: { label: "Superada", className: "bg-success-soft text-success" },
  flagged: { label: "Revisar con atención", className: "bg-warning-soft text-accent-foreground" },
  failed: { label: "Bloqueada", className: "bg-destructive/10 text-destructive" },
  pending: { label: "En auditoría", className: "bg-muted text-muted-foreground" },
};

/** Insignia del resultado de la auditoría de calidad de una pregunta. */
export function QualityBadge({ status }: { status: string | null | undefined }) {
  const meta = QUALITY[status ?? "pending"] ?? { label: status ?? "—", className: "bg-muted text-muted-foreground" };
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold",
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}
