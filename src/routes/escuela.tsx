import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/button";
import { SchoolContext } from "@/hooks/useSchool";
import { useSchoolMemberships } from "@/hooks/useSchoolMemberships";
import { canAccessSection, sectionFromPath } from "@/lib/schoolAccess";

const ORG_STORAGE_KEY = "school-panel-org";

export const Route = createFileRoute("/escuela")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Panel de escuela · Top PM Simulator" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Gestión de preguntas, revisión y alumnos para escuelas de formación PMP®.",
      },
      { property: "og:title", content: "Panel de escuela · Top PM Simulator" },
      { property: "og:description", content: "Espacio privado para escuelas de formación." },
    ],
  }),
  component: SchoolLayout,
});

function SchoolLayout() {
  return (
    <RequireAuth>
      <SchoolGate />
    </RequireAuth>
  );
}

function CenteredSpinner() {
  return (
    <div className="grid min-h-screen place-items-center bg-muted/40">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}

function SchoolGate() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { memberships, isLoading, error, refetch } = useSchoolMemberships();
  const [orgId, setOrgIdState] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ORG_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const current = memberships.find((m) => m.org_id === orgId) ?? memberships[0] ?? null;
  const denied = !isLoading && !error && memberships.length === 0;
  const wrongSection = Boolean(current) && !canAccessSection(current?.role, sectionFromPath(pathname));

  useEffect(() => {
    if (denied) void navigate({ to: "/dashboard", replace: true });
    else if (wrongSection) void navigate({ to: "/escuela/revision", replace: true });
  }, [denied, wrongSection, navigate]);

  const value = useMemo(
    () =>
      current
        ? {
            memberships,
            current,
            setOrgId: (id: string) => {
              setOrgIdState(id);
              try {
                window.localStorage.setItem(ORG_STORAGE_KEY, id);
              } catch {
                /* sin almacenamiento: la selección dura lo que la sesión */
              }
            },
          }
        : null,
    [memberships, current],
  );

  if (isLoading) return <CenteredSpinner />;

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/40 px-4">
        <div className="max-w-sm rounded-2xl border border-border bg-card p-6 text-center">
          <h1 className="text-base font-semibold">No se ha podido comprobar tu acceso</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Revisa tu conexión e inténtalo de nuevo.
          </p>
          <Button className="mt-4" onClick={() => void refetch()}>
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  if (!value || wrongSection) return <CenteredSpinner />;

  return (
    <SchoolContext.Provider value={value}>
      <Outlet />
    </SchoolContext.Provider>
  );
}
