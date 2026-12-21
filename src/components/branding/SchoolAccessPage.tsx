import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import { LoginForm } from "@/components/auth/LoginForm";
import { BrandLockup } from "@/components/BrandLogo";
import { PoweredBy } from "@/components/branding/PoweredBy";
import { SchoolAccessSkeleton } from "@/components/branding/SchoolAccessSkeleton";
import { SchoolBrand } from "@/components/branding/SchoolBrand";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/hooks/useBranding";
import { brandName, type SchoolBranding } from "@/lib/branding";
import { isStaffRole } from "@/lib/schoolAccess";
import { myBrandingQuery, publicBrandingQuery, type BrandingLookup } from "@/services/brandingService";

/**
 * Acceso de una escuela (`/e/$slug` o la raíz de su subdominio): inicio de
 * sesión con su marca, sin enlaces a nuestra web. Tras entrar, el equipo va
 * al Panel de escuela y los alumnos a su panel.
 */
export function SchoolAccessPage({ lookup }: { lookup: BrandingLookup }) {
  const navigate = useNavigate();
  const { user, loading: sessionLoading } = useAuth();
  const { branding: contextualBranding, source } = useBranding();
  const school = useQuery(publicBrandingQuery(lookup));
  const mine = useQuery({ ...myBrandingQuery(user?.id ?? ""), enabled: Boolean(user) });

  const signedIn = Boolean(user);
  const roleResolved = !mine.isPending;
  const staff = isStaffRole(mine.data?.role);
  const expectedSource = "host" in lookup ? "host" : "slug";
  // El proveedor lee sessionStorage antes de pintar: la marca guardada se ve
  // desde el primer frame y la consulta la actualiza en segundo plano.
  const cachedSchool = source === expectedSource ? contextualBranding : null;
  const schoolData = school.isError ? null : school.data !== undefined ? school.data : cachedSchool;
  const waitingForSchool = school.isPending && school.data === undefined && !cachedSchool;

  useEffect(() => {
    if (!signedIn || !roleResolved) return;
    void navigate({ to: staff ? "/escuela" : "/dashboard", replace: true });
  }, [signedIn, roleResolved, staff, navigate]);

  const renderLogin = (branding: SchoolBranding | null) => (
    <>
      <div className="mb-6 flex h-12 items-center justify-center">
        {branding ? <SchoolBrand branding={branding} className="h-12" /> : <BrandLockup size="lg" />}
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h1 className="text-lg font-semibold">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {branding
            ? `Accede al simulador PMP® de ${brandName(branding)}.`
            : "Accede para continuar con tu preparación PMP®."}
        </p>
        <LoginForm />
        <div className="mt-4 border-t border-border pt-4 text-sm">
          <Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
      {branding && <PoweredBy always className="mt-5 text-center" />}
    </>
  );

  let content;
  if (signedIn) {
    content = (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" role="status">
        <Loader2 className="h-4 w-4 animate-spin" />
        Entrando…
      </div>
    );
  } else if (sessionLoading || waitingForSchool) {
    content = <SchoolAccessSkeleton />;
  } else if (school.isError) {
    // Un fallo o un tiempo de espera agotado nunca debe impedir el acceso.
    content = renderLogin(null);
  } else if (!schoolData) {
    content = (
      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <h1 className="text-lg font-semibold">Esta escuela no está disponible</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Comprueba la dirección que te ha dado tu escuela o entra por el acceso general.
        </p>
        <Link to="/login" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          Ir al acceso general
        </Link>
      </div>
    );
  } else {
    content = renderLogin(schoolData);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-sm" data-testid="school-access-content">{content}</div>
    </div>
  );
}
