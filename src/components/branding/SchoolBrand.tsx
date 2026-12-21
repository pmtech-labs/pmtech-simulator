import { brandName, type SchoolBranding } from "@/lib/branding";
import { cn } from "@/lib/utils";

/**
 * Marca de una escuela: su logo y su nombre visible, o solo el nombre si no
 * tiene logo. `className` fija la altura, como en los logos propios.
 */
export function SchoolBrand({
  branding,
  onDark = false,
  className,
}: {
  branding: Pick<SchoolBranding, "name" | "display_name" | "logo_url">;
  onDark?: boolean;
  className?: string;
}) {
  const name = brandName(branding);
  return (
    <span className={cn("inline-flex min-w-0 max-w-full items-center gap-2.5", className, "w-auto")}>
      {branding.logo_url && (
        <img
          src={branding.logo_url}
          alt=""
          className={cn(
            "h-full max-h-12 w-auto max-w-28 shrink-0 object-contain",
            // Los logos suelen ser oscuros: sobre el menú se muestran en una placa blanca.
            onDark && "rounded-md bg-white p-1",
          )}
        />
      )}
      <span
        className={cn(
          "min-w-0 truncate font-display text-sm font-semibold leading-tight",
          onDark ? "text-sidebar-foreground" : "text-foreground",
        )}
      >
        {name}
      </span>
    </span>
  );
}
