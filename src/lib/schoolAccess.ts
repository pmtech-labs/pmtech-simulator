/**
 * Reglas de acceso y límites del Panel de escuela (sin dependencias, testeable).
 */
export type SchoolRole = "school_admin" | "school_reviewer" | "student";
export type SchoolStaffRole = "school_admin" | "school_reviewer";
export type SchoolSection = "resumen" | "generar" | "revision" | "alumnos" | "importar" | "marca";

/** Máximo de preguntas por lote de generación. */
export const MAX_BATCH_SIZE = 25;

export function isStaffRole(role: string | null | undefined): role is SchoolStaffRole {
  return role === "school_admin" || role === "school_reviewer";
}

/** El revisor solo ve Revisión; el administrador de escuela ve todo. */
export function canAccessSection(role: string | null | undefined, section: SchoolSection): boolean {
  if (role === "school_admin") return true;
  if (role === "school_reviewer") return section === "revision";
  return false;
}

/** Sección a la que corresponde una ruta `/escuela/*`. */
export function sectionFromPath(pathname: string): SchoolSection {
  if (pathname.startsWith("/escuela/generar")) return "generar";
  if (pathname.startsWith("/escuela/revision")) return "revision";
  if (pathname.startsWith("/escuela/alumnos")) return "alumnos";
  if (pathname.startsWith("/escuela/importar")) return "importar";
  if (pathname.startsWith("/escuela/marca")) return "marca";
  return "resumen";
}

/** Nunca más de 25 por lote ni más que la cuota restante del mes. */
export function maxBatchSize(remaining: number | null | undefined): number {
  if (remaining === null || remaining === undefined || Number.isNaN(remaining)) return MAX_BATCH_SIZE;
  return Math.max(0, Math.min(MAX_BATCH_SIZE, Math.floor(remaining)));
}

/** «Publicar» queda desactivado si la auditoría falló o sigue en curso. */
export function canPublish(qualityStatus: string | null | undefined): boolean {
  return qualityStatus !== "failed" && qualityStatus !== "pending";
}
