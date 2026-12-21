/**
 * Marca blanca por escuela: reglas de dónde se aplica y cálculo de colores.
 * Sin dependencias (testeable).
 */

export interface SchoolBranding {
  slug: string;
  name: string;
  display_name: string | null;
  logo_url: string | null;
  primary_color: string | null;
  accent_color: string | null;
  subdomain: string | null;
  /** Solo en `my_school_branding()`. */
  org_id?: string | null;
  role?: string | null;
}

export const PLATFORM_NAME = "Top PM Simulator";
export const POWERED_BY = "Con la tecnología de Top PM Simulator";
export const SCHOOL_DOMAIN_SUFFIX = ".glacimonto.com";
const PLATFORM_HOST = "toppmsimulator.glacimonto.com";
/** Subdominios propios que no son de ninguna escuela. */
const RESERVED_SUBDOMAINS = new Set(["www", "toppmsimulator"]);

export const LOGO_MAX_BYTES = 512 * 1024;
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const DISPLAY_NAME_MAX = 60;
export const PUBLIC_BRANDING_TIMEOUT_MS = 8_000;

/** Limita la espera de la marca pública sin bloquear el resto de la aplicación. */
export async function withBrandingTimeout<T>(
  promise: PromiseLike<T>,
  timeoutMs = PUBLIC_BRANDING_TIMEOUT_MS,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("La consulta de marca ha superado el tiempo máximo.")), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** Nombre que ve el alumno: el nombre visible o, si no hay, el de la escuela. */
export function brandName(branding: Pick<SchoolBranding, "display_name" | "name">): string {
  return branding.display_name?.trim() || branding.name;
}

/** `true` si el host es un subdominio de escuela (`nombre.glacimonto.com`). */
export function isSchoolHost(hostname: string | null | undefined): boolean {
  const host = (hostname ?? "").trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  if (!host.endsWith(SCHOOL_DOMAIN_SUFFIX) || host === PLATFORM_HOST) return false;
  const label = host.slice(0, -SCHOOL_DOMAIN_SUFFIX.length);
  return label.length > 0 && !label.includes(".") && !RESERVED_SUBDOMAINS.has(label);
}

/** Slug de la página de acceso `/e/$slug`, o `null` en cualquier otra ruta. */
export function slugFromPath(pathname: string): string | null {
  const match = /^\/e\/([^/]+)\/?$/.exec(pathname);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export type BrandingSource = "host" | "slug" | "session";

/** Pantallas de la aplicación (lo que usa un alumno o el equipo de una escuela). */
const APP_PREFIXES = [
  "/dashboard",
  "/aprendizaje",
  "/examen",
  "/practica",
  "/historial",
  "/progreso",
  "/glosario",
  "/instrucciones",
  "/tutorial-examen",
  "/perfil",
  "/escuela",
  "/e",
  "/reset-password",
];

function hasPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * La marca de escuela nunca se aplica en `/admin`. Las páginas públicas
 * (inicio, partners, precios, acceso general…) solo la llevan cuando se entra
 * por el subdominio de la escuela.
 */
export function brandingAppliesTo(pathname: string, source: BrandingSource | null): boolean {
  if (!source) return false;
  if (hasPrefix(pathname, "/admin")) return false;
  if (source === "host") return true;
  return APP_PREFIXES.some((prefix) => hasPrefix(pathname, prefix));
}

/** Título de la pestaña con el nombre de la escuela en lugar del nuestro. */
export function brandedTitle(title: string, name: string): string {
  if (!name || title.includes(name)) return title;
  if (title.includes(PLATFORM_NAME)) return title.split(PLATFORM_NAME).join(name);
  return title ? `${title} · ${name}` : name;
}

/** Subdominio válido (solo la etiqueta, sin `.glacimonto.com`) o `null`. */
export function normalizeSubdomain(value: string): string | null {
  let label = value.trim().toLowerCase();
  if (label.endsWith(SCHOOL_DOMAIN_SUFFIX)) label = label.slice(0, -SCHOOL_DOMAIN_SUFFIX.length);
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) return null;
  return RESERVED_SUBDOMAINS.has(label) ? null : label;
}

/** Etiqueta del subdominio, venga guardado como «nombre» o como «nombre.glacimonto.com». */
export function subdomainLabel(value: string | null | undefined): string {
  const label = (value ?? "").trim().toLowerCase();
  return label.endsWith(SCHOOL_DOMAIN_SUFFIX) ? label.slice(0, -SCHOOL_DOMAIN_SUFFIX.length) : label;
}

/* --------------------------------- Colores --------------------------------- */

const WHITE = "#ffffff";
const BLACK = "#000000";
/** Texto «casi negro» sobre colores claros. */
export const NEAR_BLACK = "#111827";
/** Aproximación del sidebar por defecto, para escuelas que solo cambian el acento. */
const DEFAULT_SIDEBAR = "#0f2f6b";

type Rgb = [number, number, number];

/** `#RRGGBB` en minúsculas, o `null` si no es un color hex válido. */
export function normalizeHex(value: string | null | undefined): string | null {
  const raw = (value ?? "").trim().toLowerCase();
  const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(raw);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  const long = /^#?([0-9a-f]{6})$/.exec(raw);
  return long ? `#${long[1]}` : null;
}

function toRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("")}`;
}

/** Mezcla `a` con `b`; `amount` = proporción de `b` (0-1). */
export function mixHex(a: string, b: string, amount: number): string {
  const ca = toRgb(a);
  const cb = toRgb(b);
  return toHex([0, 1, 2].map((i) => ca[i]! + (cb[i]! - ca[i]!) * amount) as Rgb);
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre dos colores hex (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** El color principal debe tener contraste AA con texto blanco. */
export function hasAaWithWhite(hex: string): boolean {
  return contrastRatio(hex, WHITE) >= 4.5;
}

/** Color de texto sobre `background`: blanco si cumple AA; si no, casi negro. */
export function readableOn(background: string): string {
  if (contrastRatio(background, WHITE) >= 4.5) return WHITE;
  return contrastRatio(background, NEAR_BLACK) >= contrastRatio(background, WHITE) ? NEAR_BLACK : WHITE;
}

/** Acerca `color` a `toward` hasta lograr el contraste mínimo con `against`. */
export function ensureContrast(color: string, against: string, min: number, toward: string): string {
  let current = color;
  for (let step = 1; step <= 20 && contrastRatio(current, against) < min; step += 1) {
    current = mixHex(color, toward, step / 20);
  }
  return current;
}

/**
 * Variables CSS que sobrescribe la marca de una escuela. Los colores de
 * correcto/incorrecto (`--success`, `--destructive`) nunca cambian.
 */
export function brandCssVars(colors: {
  primary_color?: string | null;
  accent_color?: string | null;
}): Record<string, string> {
  const primary = normalizeHex(colors.primary_color);
  const accent = normalizeHex(colors.accent_color);
  const vars: Record<string, string> = {};
  let sidebar = DEFAULT_SIDEBAR;

  if (primary) {
    // Sidebar: versión más oscura del principal; su fila activa, algo más clara.
    sidebar = ensureContrast(mixHex(primary, BLACK, 0.3), WHITE, 9, BLACK);
    vars["--primary"] = primary;
    vars["--primary-foreground"] = readableOn(primary);
    vars["--ring"] = primary;
    vars["--sidebar"] = sidebar;
    vars["--sidebar-foreground"] = mixHex(sidebar, WHITE, 0.9);
    vars["--sidebar-accent"] = mixHex(sidebar, WHITE, 0.16);
    vars["--sidebar-accent-foreground"] = WHITE;
    vars["--sidebar-border"] = mixHex(sidebar, WHITE, 0.22);
    vars["--sidebar-ring"] = mixHex(primary, WHITE, 0.45);
  }

  if (accent) {
    const onSidebar = ensureContrast(accent, sidebar, 3, WHITE);
    vars["--accent"] = accent;
    vars["--accent-foreground"] = readableOn(accent);
    // Tinta de acento para texto sobre fondos claros.
    vars["--accent-ink"] = ensureContrast(accent, WHITE, 7, BLACK);
    vars["--sidebar-primary"] = onSidebar;
    vars["--sidebar-primary-foreground"] = readableOn(onSidebar);
  }

  return vars;
}

/** Valores de la marca por defecto (los de `:root` en `styles.css`). */
export const DEFAULT_BRAND_VARS: Record<string, string> = {
  "--primary": "oklch(0.436 0.17 259)",
  "--primary-foreground": "oklch(0.99 0.004 259)",
  "--ring": "oklch(0.436 0.17 259)",
  "--accent": "oklch(0.76 0.156 50)",
  "--accent-foreground": "oklch(0.28 0.08 50)",
  "--accent-ink": "oklch(0.28 0.08 50)",
  "--sidebar": "oklch(0.3 0.12 259)",
  "--sidebar-foreground": "oklch(0.93 0.015 259)",
  "--sidebar-primary": "oklch(0.76 0.156 50)",
  "--sidebar-primary-foreground": "oklch(0.24 0.06 50)",
  "--sidebar-accent": "oklch(0.38 0.14 259)",
  "--sidebar-accent-foreground": "oklch(0.98 0.005 259)",
  "--sidebar-border": "oklch(0.4 0.13 259)",
  "--sidebar-ring": "oklch(0.6 0.12 259)",
};
