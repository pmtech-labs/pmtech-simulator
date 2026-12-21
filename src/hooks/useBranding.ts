import { createContext, useContext } from "react";

import type { BrandingSource, SchoolBranding } from "@/lib/branding";

export interface BrandingContextValue {
  /** Marca de escuela vigente en la pantalla actual; `null` = nuestra marca. */
  branding: SchoolBranding | null;
  source: BrandingSource | null;
}

export const BrandingContext = createContext<BrandingContextValue>({ branding: null, source: null });

/** Marca (de escuela o por defecto) que debe mostrar la pantalla actual. */
export function useBranding(): BrandingContextValue {
  return useContext(BrandingContext);
}
