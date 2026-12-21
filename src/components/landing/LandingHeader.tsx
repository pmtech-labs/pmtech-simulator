import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { BrandHorizontal } from "@/components/BrandLogo";
import { AuthNavStatus } from "@/components/AuthNavStatus";
import { TryFreeButton } from "@/components/TryFreeButton";
import { HeaderNav, MobileNav } from "@/components/landing/HeaderNav";
import { useBranding } from "@/hooks/useBranding";
import { brandName, PLATFORM_NAME } from "@/lib/branding";

/**
 * Cabecera unificada para la home y las landings de marketing.
 * Garantiza el mismo padding, max-width y comportamiento responsive.
 */
export function LandingHeader({ onHome = false }: { onHome?: boolean }) {
  const [open, setOpen] = useState(false);
  const { branding } = useBranding();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-8 lg:px-10">
        <Link to="/" className="flex min-w-0 items-center rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring xl:shrink-0 2xl:mr-4" aria-label={`${branding ? brandName(branding) : PLATFORM_NAME}, inicio`}>
          <BrandHorizontal className="h-8 w-auto sm:h-11" />
        </Link>



        <div className="hidden items-center gap-4 xl:flex 2xl:gap-6">
          <HeaderNav onHome={onHome} />
          <div className="flex items-center gap-3">
            <AuthNavStatus />
            <TryFreeButton />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3 xl:hidden">
          <TryFreeButton showIcon={false} />
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[75vh] overflow-y-auto border-t border-border bg-card px-4 py-4 xl:hidden">
          <MobileNav onHome={onHome} onNavigate={() => setOpen(false)} />
          <div className="mt-5 w-fit">
            <AuthNavStatus onClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </header>
  );
}
