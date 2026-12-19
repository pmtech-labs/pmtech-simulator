import { createContext, useContext } from "react";

import type { SchoolMembership } from "@/services/schoolService";

export interface SchoolContextValue {
  /** Escuelas donde el usuario es administrador o revisor. */
  memberships: SchoolMembership[];
  /** Escuela activa en el panel. */
  current: SchoolMembership;
  setOrgId: (orgId: string) => void;
}

export const SchoolContext = createContext<SchoolContextValue | null>(null);

/** Escuela activa y rol del usuario dentro de `/escuela/*`. */
export function useSchool(): SchoolContextValue {
  const value = useContext(SchoolContext);
  if (!value) throw new Error("useSchool solo puede usarse dentro de /escuela");
  return value;
}
