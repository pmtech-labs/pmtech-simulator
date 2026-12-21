import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Estado vacío estándar del Panel de escuela. */
export function SchoolEmptyState({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-border bg-card px-4 py-8 text-center">
      {Icon && <Icon className="h-5 w-5 text-muted-foreground" aria-hidden />}
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="max-w-md text-sm text-muted-foreground">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
