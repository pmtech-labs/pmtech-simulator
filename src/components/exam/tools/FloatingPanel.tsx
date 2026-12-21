import { GripHorizontal, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const MARGIN = 8;

/** Ventana flotante no modal que se arrastra por la cabecera (ratón o dedo). */
export function FloatingPanel({
  title,
  side = "right",
  className,
  onClose,
  onKeyDown,
  children,
}: {
  title: string;
  side?: "left" | "right";
  className?: string;
  onClose: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const clamp = useCallback((x: number, y: number) => {
    const el = ref.current;
    const width = el?.offsetWidth ?? 0;
    const height = el?.offsetHeight ?? 0;
    return {
      x: Math.min(Math.max(MARGIN, x), Math.max(MARGIN, window.innerWidth - width - MARGIN)),
      y: Math.min(Math.max(MARGIN, y), Math.max(MARGIN, window.innerHeight - Math.min(height, 48) - MARGIN)),
    };
  }, []);

  useLayoutEffect(() => {
    const width = ref.current?.offsetWidth ?? 0;
    const x = side === "right" ? window.innerWidth - width - 24 : 24;
    setPos(clamp(x, 128));
  }, [clamp, side]);

  // El foco entra al panel en cuanto es visible, para poder usar el teclado.
  const placed = pos !== null;
  useEffect(() => {
    if (placed) ref.current?.focus();
  }, [placed]);

  useEffect(() => {
    const onResize = () => setPos((p) => (p ? clamp(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      aria-modal="false"
      tabIndex={-1}
      data-exam-tool
      onKeyDown={onKeyDown}
      style={{ left: pos?.x ?? 0, top: pos?.y ?? 0, visibility: pos ? "visible" : "hidden" }}
      className={cn(
        "fixed z-40 max-w-[calc(100vw-1rem)] rounded-lg border border-border bg-card text-foreground shadow-panel outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div
        className="flex cursor-move touch-none items-center gap-2 rounded-t-lg border-b border-border bg-secondary px-3 py-2 select-none"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button") || !pos) return;
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy));
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <GripHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Cerrar ${title.toLowerCase()}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </div>
  );
}
