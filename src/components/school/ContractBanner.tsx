import { AlertTriangle } from "lucide-react";

import { contractNotice, formatDayMonthYear } from "@/lib/schoolContract";
import { cn } from "@/lib/utils";

/** Aviso de vencimiento del contrato, visible en todas las páginas de `/escuela`. */
export function ContractBanner({ expiresAt }: { expiresAt: string | null | undefined }) {
  const notice = contractNotice(expiresAt);
  if (!notice) return null;
  const expired = notice === "expired";

  return (
    <div
      role="alert"
      className={cn(
        "mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm font-medium",
        expired
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-warning/50 bg-warning-soft text-accent-foreground",
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        {expired
          ? "Tu contrato ha vencido: tus alumnos ya no tienen acceso y no puedes generar preguntas ni dar de alta alumnos."
          : `Tu contrato vence el ${formatDayMonthYear(expiresAt)}. Contacta con nosotros para renovarlo y que tus alumnos no pierdan el acceso.`}
      </p>
    </div>
  );
}
