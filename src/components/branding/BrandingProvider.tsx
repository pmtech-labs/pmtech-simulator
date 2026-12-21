import { useQuery } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/hooks/useAuth";
import { BrandingContext } from "@/hooks/useBranding";
import {
  brandCssVars,
  brandedTitle,
  brandName,
  brandingAppliesTo,
  isSchoolHost,
  slugFromPath,
  type BrandingSource,
  type SchoolBranding,
} from "@/lib/branding";
import { myBrandingQuery, publicBrandingQuery } from "@/services/brandingService";

const CACHE_KEY = "pmtech:school-branding";

interface CachedBranding {
  key: string;
  branding: SchoolBranding;
}

function readCache(): CachedBranding | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedBranding> | null;
    if (!parsed || typeof parsed.key !== "string" || !parsed.branding?.slug || !parsed.branding.name) return null;
    return { key: parsed.key, branding: parsed.branding };
  } catch {
    return null;
  }
}

function writeCache(value: CachedBranding | null) {
  try {
    if (value) window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(value));
    else window.sessionStorage.removeItem(CACHE_KEY);
  } catch {
    /* sin almacenamiento: solo se pierde la protección contra parpadeos */
  }
}

/**
 * Resuelve la marca de la pantalla actual y la aplica al tema. Prioridad:
 * subdominio de escuela → `/e/$slug` → escuela del usuario con sesión → por defecto.
 */
export function BrandingProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, loading: authLoading } = useAuth();
  const [host, setHost] = useState<string | null>(null);
  const [cached, setCached] = useState<CachedBranding | null>(null);

  // El host y lo guardado solo existen en el navegador: se leen tras hidratar.
  useLayoutEffect(() => {
    setHost(window.location.hostname);
    setCached(readCache());
  }, []);

  const schoolHost = host && isSchoolHost(host) ? host : null;
  const slug = schoolHost ? null : slugFromPath(pathname);
  const userId = !schoolHost && !slug ? (user?.id ?? null) : null;

  const source: BrandingSource | null = schoolHost ? "host" : slug ? "slug" : userId ? "session" : null;
  const key = schoolHost ? `host:${schoolHost}` : slug ? `slug:${slug}` : userId ? `user:${userId}` : null;

  const publicQuery = useQuery({
    ...publicBrandingQuery(schoolHost ? { host: schoolHost } : { slug: slug ?? "" }),
    enabled: Boolean(schoolHost || slug),
  });
  const mineQuery = useQuery({ ...myBrandingQuery(userId ?? ""), enabled: Boolean(userId) });

  const fresh = source === "session" ? mineQuery.data : source ? publicQuery.data : undefined;
  const freshFailed = source === "session" ? mineQuery.isError : source ? publicQuery.isError : false;
  // Mientras se comprueba la sesión, se mantiene la última marca de usuario guardada.
  const sessionPending = host !== null && !schoolHost && !slug && authLoading;

  let resolved: SchoolBranding | null = null;
  let resolvedSource = source;
  if (fresh !== undefined) resolved = fresh;
  else if (freshFailed) resolved = null;
  else if (cached && key && cached.key === key) resolved = cached.branding;
  else if (cached && sessionPending && cached.key.startsWith("user:")) {
    resolved = cached.branding;
    resolvedSource = "session";
  }

  useEffect(() => {
    if (host === null) return;
    if (key && fresh !== undefined) writeCache(fresh ? { key, branding: fresh } : null);
    else if (key && freshFailed) writeCache(null);
    else if (!key && !sessionPending) writeCache(null);
  }, [host, key, fresh, freshFailed, sessionPending]);

  const branding = resolved && brandingAppliesTo(pathname, resolvedSource) ? resolved : null;
  const primary = branding?.primary_color ?? null;
  const accent = branding?.accent_color ?? null;
  const logoUrl = branding?.logo_url ?? null;
  const name = branding ? brandName(branding) : null;

  useLayoutEffect(() => {
    const vars = brandCssVars({ primary_color: primary, accent_color: accent });
    const names = Object.keys(vars);
    if (names.length === 0) return;
    const style = document.documentElement.style;
    names.forEach((n) => style.setProperty(n, vars[n] ?? ""));
    return () => names.forEach((n) => style.removeProperty(n));
  }, [primary, accent]);

  // Título de la pestaña: el nombre de la escuela en lugar del nuestro.
  useEffect(() => {
    if (!name) return;
    let original = document.title;
    const apply = () => {
      const next = brandedTitle(document.title, name);
      if (next !== document.title) {
        original = document.title;
        document.title = next;
      }
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (document.title === brandedTitle(original, name)) document.title = original;
    };
  }, [name]);

  // Icono de la pestaña: el logo de la escuela; sin logo se queda el nuestro.
  useEffect(() => {
    if (!logoUrl) return;
    const links = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"]'),
    );
    const previous = links.map((link) => ({
      link,
      href: link.getAttribute("href"),
      type: link.getAttribute("type"),
      sizes: link.getAttribute("sizes"),
    }));
    links.forEach((link) => {
      link.setAttribute("href", logoUrl);
      link.removeAttribute("type");
      link.removeAttribute("sizes");
    });
    return () => {
      previous.forEach(({ link, href, type, sizes }) => {
        if (href) link.setAttribute("href", href);
        if (type) link.setAttribute("type", type);
        if (sizes) link.setAttribute("sizes", sizes);
      });
    };
  }, [logoUrl]);

  const value = useMemo(
    () => ({ branding, source: branding ? resolvedSource : null }),
    [branding, resolvedSource],
  );

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}
