import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Clases de la tarjeta estándar del Panel de escuela (para `<form>` y otros contenedores). */
export const SCHOOL_CARD = "rounded-lg border border-border bg-card p-4 sm:p-5";

/** Tarjeta estándar del Panel de escuela, con título y descripción opcionales. */
export function SchoolCard({
  title,
  description,
  actions,
  className,
  children,
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn(SCHOOL_CARD, className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {children && <div className={cn((title || description) && "mt-3")}>{children}</div>}
    </section>
  );
}
