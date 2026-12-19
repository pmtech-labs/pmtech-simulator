/** Etiquetas y formatos en español del Panel de escuela. */
const ROLE_LABELS: Record<string, string> = {
  school_admin: "Administrador",
  school_reviewer: "Revisor",
  student: "Alumno",
};

export function schoolRoleLabel(role: string | null | undefined): string {
  if (!role) return "—";
  return ROLE_LABELS[role] ?? role;
}

const JOB_STATUS_LABELS: Record<string, string> = {
  pending: "En cola",
  queued: "En cola",
  running: "En curso",
  processing: "En curso",
  completed: "Completado",
  partial: "Completado con fallos",
  failed: "Fallido",
};

export function jobStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  return JOB_STATUS_LABELS[status] ?? status;
}

export function isJobActive(status: string | null | undefined): boolean {
  return status === "pending" || status === "queued" || status === "running" || status === "processing";
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
