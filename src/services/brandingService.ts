import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { withBrandingTimeout, type SchoolBranding } from "@/lib/branding";

/**
 * Lectura de la marca de una escuela (RPC públicas). La edición está en
 * `schoolService` (Edge Function `school_branding`).
 */

type LooseRpc = (
  fn: string,
  args?: Record<string, unknown>,
) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

// Estas RPC aún no están en los tipos generados de la base de datos.
function rpc(fn: string, args?: Record<string, unknown>) {
  return (supabase.rpc as unknown as LooseRpc).call(supabase, fn, args);
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function toBranding(value: unknown): SchoolBranding | null {
  const row: unknown = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") return null;
  const obj = row as Record<string, unknown>;
  const slug = text(obj["slug"]);
  const name = text(obj["name"]);
  if (!slug || !name) return null;
  return {
    slug,
    name,
    display_name: text(obj["display_name"]),
    logo_url: text(obj["logo_url"]),
    primary_color: text(obj["primary_color"]),
    accent_color: text(obj["accent_color"]),
    subdomain: text(obj["subdomain"]),
    org_id: text(obj["org_id"]),
    role: text(obj["role"]),
  };
}

export type BrandingLookup = { host: string } | { slug: string };

/** Marca de una escuela activa por subdominio o por slug; `null` si no está disponible. */
export async function getPublicSchoolBranding(lookup: BrandingLookup): Promise<SchoolBranding | null> {
  const { data, error } = await rpc(
    "public_school_branding",
    "host" in lookup ? { p_host: lookup.host } : { p_slug: lookup.slug },
  );
  if (error) throw new Error(error.message);
  return toBranding(data);
}

/** Marca de la escuela del usuario con sesión (equipo o alumno con licencia de escuela). */
export async function getMySchoolBranding(): Promise<SchoolBranding | null> {
  const { data, error } = await rpc("my_school_branding");
  if (error) throw new Error(error.message);
  return toBranding(data);
}

const STALE_MS = 5 * 60_000;

export function publicBrandingQuery(lookup: BrandingLookup) {
  return queryOptions({
    queryKey: ["branding", "public", "host" in lookup ? `host:${lookup.host}` : `slug:${lookup.slug}`],
    queryFn: () => withBrandingTimeout(getPublicSchoolBranding(lookup)),
    staleTime: STALE_MS,
    // El propio límite de 8 segundos ya ofrece un acceso alternativo; reintentar
    // aquí duplicaría la espera y prolongaría el esqueleto innecesariamente.
    retry: false,
  });
}

export function myBrandingQuery(userId: string) {
  return queryOptions({
    queryKey: ["branding", "mine", userId],
    queryFn: getMySchoolBranding,
    staleTime: STALE_MS,
    retry: 1,
  });
}
