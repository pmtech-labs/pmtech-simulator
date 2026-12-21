import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { LoginForm } from "@/components/auth/LoginForm";
import { BrandLockup } from "@/components/BrandLogo";

import { useAuth } from "@/hooks/useAuth";

interface LoginSearch {
  redirect?: string;
  plan?: string;
}

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    plan: typeof search.plan === "string" ? search.plan : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Iniciar sesión · Simulador PMP® ECO 2026" },
      {
        name: "description",
        content:
          "Accede a tu cuenta del simulador PMP® en español para continuar con tus simulaciones y tu diagnóstico de errores.",
      },
      { property: "og:title", content: "Iniciar sesión · Simulador PMP®" },
      { property: "og:description", content: "Accede a tu preparación PMP® calibrada al ECO 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { plan, redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { isAuthenticated, loading: sessionLoading } = useAuth();
  const destination = plan ? `/checkout?plan=${plan}` : (redirect ?? "/dashboard");

  useEffect(() => {
    if (!sessionLoading && isAuthenticated) {
      navigate({ to: destination, replace: true });
    }
  }, [sessionLoading, isAuthenticated, navigate, destination]);

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <BrandLockup size="lg" />
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h1 className="text-lg font-semibold">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Accede para continuar con tu preparación PMP®.
          </p>

          <LoginForm onSignedIn={() => void navigate({ to: destination, replace: true })} />

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
            <Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">
              ¿Olvidaste tu contraseña?
            </Link>
            <p className="text-muted-foreground">
              ¿Aún no tienes cuenta?{" "}
              <Link
                to="/registro"
                search={plan ? { plan } : {}}
                className="font-semibold text-foreground hover:underline"
              >
                Crear cuenta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
