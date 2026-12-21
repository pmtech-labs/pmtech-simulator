import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import { LoginForm } from "@/components/auth/LoginForm";
import { PoweredBy } from "@/components/branding/PoweredBy";
import { SchoolBrand } from "@/components/branding/SchoolBrand";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { brandName } from "@/lib/branding";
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
  const school = useQuery(publicBrandingQuery(lookup));
  const mine = useQuery({ ...myBrandingQuery(user?.id ?? ""), enabled: Boolean(user) });

  const signedIn = Boolean(user);
  const roleResolved = !mine.isPending;
  const staff = isStaffRole(mine.data?.role);

  useEffect(() => {
    if (!signedIn || !roleResolved) return;
    void navigate({ to: staff ? "/escuela" : "/dashboard", replace: true });
  }, [signedIn, roleResolved, staff, navigate]);

  let content;
  if (school.isPending || sessionLoading || signedIn) {
    content = (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" role="status">
        <Loader2 className="h-4 w-4 animate-spin" />
        {signedIn ? "Entrando…" : "Cargando…"}
      </div>
    );
  } else if (school.isError) {
    content = (
      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <h1 className="text-lg font-semibold">No se ha podido cargar el acceso</h1>
        <p className="mt-1 text-sm text-muted-foreground">Revisa tu conexión e inténtalo de nuevo.</p>
        <Button className="mt-4" onClick={() => void school.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  } else if (!school.data) {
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
    content = (
      <>
        <div className="mb-6 flex justify-center">
          <SchoolBrand branding={school.data} className="h-12" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h1 className="text-lg font-semibold">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Accede al simulador PMP® de {brandName(school.data)}.
          </p>
          <LoginForm />
          <div className="mt-4 border-t border-border pt-4 text-sm">
            <Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>
        <PoweredBy always className="mt-5 text-center" />
      </>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">{content}</div>
    </div>
  );
}
