import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, AlertTriangle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { SCHOOL_CARD } from "@/components/school/SchoolCard";
import { AccessLinks } from "@/components/school/branding/AccessLinks";
import { BrandPreview } from "@/components/school/branding/BrandPreview";
import { ColorField } from "@/components/school/branding/ColorField";
import { LogoField } from "@/components/school/branding/LogoField";
import { SchoolShell } from "@/components/school/SchoolShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSchool } from "@/hooks/useSchool";
import { cn } from "@/lib/utils";
import { DISPLAY_NAME_MAX, hasAaWithWhite, normalizeHex } from "@/lib/branding";
import {
  brandingSuggestion,
  getSchoolBranding,
  patchSchoolBranding,
  schoolErrorMessage,
  uploadSchoolLogo,
  type SchoolBrandingSettings,
} from "@/services/schoolService";

export const Route = createFileRoute("/escuela/marca")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Marca · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Logo, nombre y colores con los que tus alumnos ven el simulador." },
      { property: "og:title", content: "Marca · Panel de escuela" },
      { property: "og:description", content: "Logo, nombre y colores con los que tus alumnos ven el simulador." },
    ],
  }),
  component: SchoolBrandPage,
});

const DEFAULT_PRIMARY = "#004aac";
const DEFAULT_ACCENT = "#f59e42";
const PRIMARY_SWATCHES = ["#004aac", "#1e3a8a", "#0f766e", "#166534", "#7c2d12", "#9f1239", "#6d28d9", "#111827"];
const ACCENT_SWATCHES = ["#f59e42", "#facc15", "#22d3ee", "#34d399", "#fb7185", "#a78bfa", "#0ea5e9", "#1f2937"];

function SchoolBrandPage() {
  const { current } = useSchool();
  const orgId = current.org_id;
  const qc = useQueryClient();

  const branding = useQuery({
    queryKey: ["school-branding", orgId],
    queryFn: () => getSchoolBranding(orgId),
  });

  return (
    <SchoolShell title="Marca" description="Logo, nombre y colores con los que tus alumnos ven el simulador">
      {branding.isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : branding.isError ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No se ha podido cargar la marca</AlertTitle>
          <AlertDescription>
            <p>{schoolErrorMessage(branding.error)}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => void branding.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <BrandEditor
          key={orgId}
          orgId={orgId}
          saved={branding.data}
          onSaved={async () => {
            await Promise.all([
              qc.invalidateQueries({ queryKey: ["school-branding", orgId] }),
              qc.invalidateQueries({ queryKey: ["branding"] }),
            ]);
          }}
        />
      )}
    </SchoolShell>
  );
}

function BrandEditor({
  orgId,
  saved,
  onSaved,
}: {
  orgId: string;
  saved: SchoolBrandingSettings;
  onSaved: () => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(saved.display_name ?? "");
  const [primary, setPrimary] = useState(saved.primary_color ?? "");
  const [accent, setAccent] = useState(saved.accent_color ?? "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [validation, setValidation] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"reset" | "remove_logo" | null>(null);

  useEffect(() => {
    if (!logoFile) return setLogoPreview(null);
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const save = useMutation({
    mutationFn: async (values: { display_name: string | null; primary_color: string | null; accent_color: string | null }) => {
      if (logoFile) {
        await uploadSchoolLogo(orgId, logoFile);
        setLogoFile(null);
      }
      await patchSchoolBranding(orgId, values);
    },
    onSuccess: async () => {
      toast.success("Marca guardada");
      await onSaved();
    },
    // Si el logo llegó a subirse antes del error, la vista se pone al día.
    onError: () => void onSaved(),
  });

  const special = useMutation({
    mutationFn: (kind: "reset" | "remove_logo") =>
      patchSchoolBranding(orgId, kind === "reset" ? { reset: true } : { remove_logo: true }),
    onSuccess: async (_data, kind) => {
      setLogoFile(null);
      save.reset();
      setValidation(null);
      if (kind === "reset") {
        setDisplayName("");
        setPrimary("");
        setAccent("");
      }
      toast.success(kind === "reset" ? "Has vuelto a la marca por defecto" : "Logo quitado");
      await onSaved();
    },
    onError: (error) => toast.error("No se ha podido completar", { description: schoolErrorMessage(error) }),
  });

  const busy = save.isPending || special.isPending;
  const primaryHex = normalizeHex(primary);
  const accentHex = normalizeHex(accent);
  const suggestion = brandingSuggestion(save.error);
  const lowContrast = primaryHex !== null && !hasAaWithWhite(primaryHex);

  const submit = () => {
    const name = displayName.trim();
    if (name.length > DISPLAY_NAME_MAX) return setValidation(`El nombre visible admite ${DISPLAY_NAME_MAX} caracteres como máximo.`);
    if (primary.trim() && !primaryHex) return setValidation("El color principal debe tener el formato #RRGGBB.");
    if (accent.trim() && !accentHex) return setValidation("El color de acento debe tener el formato #RRGGBB.");
    setValidation(null);
    save.mutate({ display_name: name || null, primary_color: primaryHex, accent_color: accentHex });
  };

  const errorMessage = validation ?? (save.error ? schoolErrorMessage(save.error) : null);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div className="space-y-6">
        <form
          className={cn("space-y-5", SCHOOL_CARD)}
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) submit();
          }}
        >
          <LogoField
            previewUrl={logoPreview ?? saved.logo_url}
            pendingName={logoFile?.name ?? null}
            disabled={busy}
            onSelect={setLogoFile}
            onRemove={() => (logoFile ? setLogoFile(null) : setConfirm("remove_logo"))}
          />

          <div className="space-y-1.5">
            <Label htmlFor="brand-display-name">Nombre visible</Label>
            <Input
              id="brand-display-name"
              value={displayName}
              maxLength={DISPLAY_NAME_MAX}
              placeholder={saved.name}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Opcional. Si lo dejas vacío se usa «{saved.name}». {displayName.trim().length}/{DISPLAY_NAME_MAX}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ColorField
              id="brand-primary"
              label="Color principal"
              value={primary}
              onChange={setPrimary}
              swatches={PRIMARY_SWATCHES}
              fallback={DEFAULT_PRIMARY}
              hint="Botones, enlaces y menú. Debe leerse bien con texto blanco."
            />
            <ColorField
              id="brand-accent"
              label="Color de acento"
              value={accent}
              onChange={setAccent}
              swatches={ACCENT_SWATCHES}
              fallback={DEFAULT_ACCENT}
              hint="Llamadas a la acción destacadas."
            />
          </div>

          {lowContrast && !suggestion && (
            <p className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-accent-ink">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Este color principal es demasiado claro para llevar texto blanco. Al guardar te propondremos uno parecido
              que sí se lea bien.
            </p>
          )}

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No se ha podido guardar</AlertTitle>
              <AlertDescription>
              <p>{errorMessage}</p>
              {suggestion && !validation && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2 gap-2 text-foreground"
                  onClick={() => {
                    setPrimary(suggestion);
                    save.reset();
                  }}
                >
                  <span className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: suggestion }} />
                  Usar color sugerido ({suggestion.toUpperCase()})
                </Button>
              )}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button type="submit" disabled={busy}>
              {save.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Guardar
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirm("reset")}>
              Volver a la marca por defecto
            </Button>
          </div>
        </form>

        <AccessLinks branding={saved} />
      </div>

      <section className="space-y-2 lg:sticky lg:top-20">
        <h2 className="text-sm font-semibold">Vista previa</h2>
        <p className="text-xs text-muted-foreground">Así lo verán tus alumnos. Nada cambia hasta que guardes.</p>
        <BrandPreview
          name={displayName.trim() || saved.name}
          logoUrl={logoPreview ?? saved.logo_url}
          primary={primaryHex}
          accent={accentHex}
        />
      </section>

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "remove_logo" ? "¿Quitar el logo?" : "¿Volver a la marca por defecto?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "remove_logo"
                ? "Tus alumnos verán el nombre de la escuela en texto."
                : "Se quitan el nombre visible y los colores de tu escuela. El logo se conserva."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirm) special.mutate(confirm);
                setConfirm(null);
              }}
            >
              {confirm === "remove_logo" ? "Quitar logo" : "Volver a la marca por defecto"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
