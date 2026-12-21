import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SCHOOL_CARD } from "@/components/school/SchoolCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SchoolBrandingSettings } from "@/services/schoolService";

function CopyRow({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se ha podido copiar", { description: "Selecciona el enlace y cópialo a mano." });
    }
  };
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <code className="truncate rounded-md border border-border bg-muted px-2.5 py-2 text-xs">{url}</code>
        <Button type="button" variant="outline" size="sm" onClick={() => void copy()} aria-label={`Copiar ${label.toLowerCase()}`}>
          {copied ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
          Copiar
        </Button>
      </div>
    </div>
  );
}

/** Direcciones por las que entran los alumnos de la escuela. */
export function AccessLinks({ branding }: { branding: SchoolBrandingSettings }) {
  return (
    <section className={cn("space-y-3", SCHOOL_CARD)}>
      <div>
        <h2 className="text-sm font-semibold">Acceso de tus alumnos</h2>
        <p className="text-xs text-muted-foreground">
          Comparte esta dirección: verán la pantalla de acceso con tu marca.
        </p>
      </div>
      {branding.access_url && <CopyRow label="Dirección de acceso" url={branding.access_url} />}
      {branding.subdomain_url && <CopyRow label="Subdominio propio" url={branding.subdomain_url} />}
      {!branding.plan_allows_subdomain ? (
        <p className="text-xs text-muted-foreground">El subdominio propio está incluido en el tramo Pro.</p>
      ) : (
        !branding.subdomain_url && (
          <p className="text-xs text-muted-foreground">
            Pídenos tu subdominio (nombre.glacimonto.com) y lo activamos.
          </p>
        )
      )}
    </section>
  );
}
