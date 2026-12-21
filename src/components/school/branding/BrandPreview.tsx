import { ArrowRight, Check } from "lucide-react";
import type { CSSProperties } from "react";

import { SchoolBrand } from "@/components/branding/SchoolBrand";
import { brandCssVars, DEFAULT_BRAND_VARS, POWERED_BY } from "@/lib/branding";
import { cn } from "@/lib/utils";

const OPTIONS = [
  "Escalar el problema al patrocinador de inmediato",
  "Analizar el impacto con el equipo y proponer opciones",
  "Añadir el cambio al alcance sin más trámite",
];

/** Vista previa de cómo verá el alumno la marca (sin guardar nada). */
export function BrandPreview({
  name,
  logoUrl,
  primary,
  accent,
}: {
  name: string;
  logoUrl: string | null;
  primary: string | null;
  accent: string | null;
}) {
  const vars = {
    ...DEFAULT_BRAND_VARS,
    ...brandCssVars({ primary_color: primary, accent_color: accent }),
  } as CSSProperties;

  return (
    <div
      style={vars}
      data-testid="brand-preview"
      className="theme-light overflow-hidden rounded-xl border border-border bg-background text-foreground"
    >
      <div className="flex items-center justify-between gap-3 bg-sidebar px-4 py-3">
        <SchoolBrand
          branding={{ name, display_name: null, logo_url: logoUrl }}
          onDark
          className="h-8"
        />
        <span className="shrink-0 rounded-md bg-sidebar-accent px-2 py-1 text-[11px] font-semibold text-sidebar-accent-foreground">
          Panel
        </span>
      </div>

      <div className="space-y-3 p-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-semibold text-primary">Pregunta 12 de 180</p>
          <p className="mt-1 text-sm font-medium leading-relaxed">
            Un interesado clave pide un cambio importante a mitad de la iteración. ¿Qué debe hacer primero el director
            del proyecto?
          </p>
          <ul className="mt-3 space-y-2">
            {OPTIONS.map((option, i) => {
              const selected = i === 1;
              return (
                <li
                  key={option}
                  className={cn(
                    "flex items-start gap-2 rounded-md border px-3 py-2 text-sm",
                    selected ? "border-primary bg-primary/10 font-medium" : "border-border",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                      selected ? "border-primary bg-primary text-primary-foreground" : "border-input",
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                  </span>
                  <span className="min-w-0">{option}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">
              Siguiente <ArrowRight className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-primary underline underline-offset-4">Ver explicación</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Simulacro completo</p>
            <p className="text-xs text-muted-foreground">180 preguntas · 240 minutos</p>
          </div>
          <span className="inline-flex rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground">
            Empezar simulacro
          </span>
        </div>

        <p className="text-center text-[11px] text-muted-foreground">{POWERED_BY}</p>
      </div>
    </div>
  );
}
