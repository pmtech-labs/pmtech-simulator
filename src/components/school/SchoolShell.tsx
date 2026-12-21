import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ClipboardCheck, LayoutDashboard, LogOut, Palette, Sparkles, Upload, Users } from "lucide-react";
import type { ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PoweredBy } from "@/components/branding/PoweredBy";
import { SchoolBrand } from "@/components/branding/SchoolBrand";
import { ContractBanner } from "@/components/school/ContractBanner";
import { useBranding } from "@/hooks/useBranding";
import { useSchool } from "@/hooks/useSchool";
import { canAccessSection, type SchoolSection } from "@/lib/schoolAccess";
import { schoolRoleLabel } from "@/lib/schoolFormat";
import { cn } from "@/lib/utils";
import { signOutCandidate } from "@/services/authService";

const SCHOOL_NAV = [
  { to: "/escuela", section: "resumen", label: "Resumen", icon: LayoutDashboard },
  { to: "/escuela/generar", section: "generar", label: "Generar preguntas", icon: Sparkles },
  { to: "/escuela/revision", section: "revision", label: "Revisión", icon: ClipboardCheck },
  { to: "/escuela/importar", section: "importar", label: "Importar banco", icon: Upload },
  { to: "/escuela/alumnos", section: "alumnos", label: "Alumnos y equipo", icon: Users },
  { to: "/escuela/marca", section: "marca", label: "Marca", icon: Palette },
] as const satisfies readonly { to: string; section: SchoolSection; label: string; icon: unknown }[];

/** Marco común del Panel de escuela: navegación por rol y selector de escuela. */
export function SchoolShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { memberships, current, setOrgId } = useSchool();
  const { branding } = useBranding();
  // La marca solo se muestra si es la de la escuela activa en el panel.
  const brand = branding && (!branding.org_id || branding.org_id === current.org_id) ? branding : null;
  const schoolName = current.organization?.name ?? "Escuela";
  const items = SCHOOL_NAV.filter((item) => canAccessSection(current.role, item.section));

  return (
    <div className="min-h-screen bg-muted/40 text-foreground lg:flex">
      <aside className="border-b border-border bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="px-4 py-4">
          {brand?.logo_url && <SchoolBrand branding={brand} onDark className="mb-3 h-9" />}
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sidebar-foreground/70">
            Panel de escuela
          </p>
          <p className="truncate text-sm font-semibold text-sidebar-foreground">{schoolName}</p>
          <p className="truncate text-[11px] text-sidebar-foreground/70">{schoolRoleLabel(current.role)}</p>
        </div>

        {memberships.length > 1 && (
          <div className="px-3 pb-3">
            <Select value={current.org_id} onValueChange={setOrgId}>
              <SelectTrigger aria-label="Cambiar de escuela" className="h-9 w-full bg-card text-xs">
                <SelectValue placeholder="Selecciona una escuela" />
              </SelectTrigger>
              <SelectContent>
                {memberships.map((m) => (
                  <SelectItem key={m.org_id} value={m.org_id}>
                    {m.organization?.name ?? "Escuela"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {items.map((item) => {
            const active = item.to === "/escuela" ? pathname === "/escuela" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden px-3 pb-4 lg:mt-auto lg:block">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Volver al simulador
          </Link>
          <PoweredBy className="mt-2 px-3 text-sidebar-foreground/70" />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{title}</h1>
            {description && <p className="truncate text-xs text-muted-foreground">{description}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-secondary lg:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Simulador
            </Link>
            <button
              onClick={() => void signOutCandidate()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-secondary"
            >
              <LogOut className="h-3.5 w-3.5" /> Salir
            </button>
          </div>
        </header>
        <main className="px-4 py-5 sm:px-6">
          <ContractBanner expiresAt={current.organization?.license_expires_at} />
          {children}
        </main>
        <footer className="px-4 pb-5 sm:px-6 lg:hidden">
          <PoweredBy />
        </footer>
      </div>
    </div>
  );
}
