import { useBranding } from "@/hooks/useBranding";
import { POWERED_BY } from "@/lib/branding";
import { cn } from "@/lib/utils";

/** «Con la tecnología de Top PM Simulator»: solo aparece con marca de escuela. */
export function PoweredBy({ className, always = false }: { className?: string; always?: boolean }) {
  const { branding } = useBranding();
  if (!branding && !always) return null;
  return <p className={cn("text-[11px] leading-relaxed text-muted-foreground", className)}>{POWERED_BY}</p>;
}
