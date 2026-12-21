import { Eraser, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { SketchStroke } from "@/lib/examTools";
import { cn } from "@/lib/utils";

const WIDTH = 640;
const HEIGHT = 400;
const PEN_WIDTH = 2.5;
const ERASER_WIDTH = 22;

function paint(ctx: CanvasRenderingContext2D, stroke: SketchStroke, color: string, from = 0) {
  const { pts } = stroke;
  if (pts.length < 2) return;
  ctx.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = stroke.tool === "eraser" ? ERASER_WIDTH : PEN_WIDTH;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const start = Math.max(0, from);
  ctx.beginPath();
  ctx.moveTo(pts[start] ?? 0, pts[start + 1] ?? 0);
  if (pts.length - start === 2) ctx.lineTo((pts[start] ?? 0) + 0.01, pts[start + 1] ?? 0);
  for (let i = start + 2; i < pts.length; i += 2) ctx.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  ctx.stroke();
}

/** Dibujo a mano alzada: lápiz, borrador y limpiar. Los trazos viven en el estado del examen. */
export function SketchCanvas({
  strokes,
  onChange,
}: {
  strokes: SketchStroke[];
  onChange: (next: SketchStroke[]) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const current = useRef<SketchStroke | null>(null);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const color = getComputedStyle(canvas).color;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    for (const stroke of strokes) paint(ctx, stroke, color);
  }, [strokes]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      Math.round(((e.clientX - rect.left) * WIDTH) / Math.max(1, rect.width)),
      Math.round(((e.clientY - rect.top) * HEIGHT) / Math.max(1, rect.height)),
    ] as const;
  };

  const finish = () => {
    const stroke = current.current;
    current.current = null;
    if (stroke) onChange([...strokes, stroke]);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        {(
          [
            { id: "pen", label: "Lápiz", icon: Pencil },
            { id: "eraser", label: "Borrador", icon: Eraser },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tool === t.id}
            onClick={() => setTool(t.id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
              tool === t.id ? "border-primary bg-secondary text-secondary-foreground" : "border-border hover:bg-secondary",
            )}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange([])}
          disabled={!strokes.length}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-semibold hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" /> Limpiar
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        aria-label="Lienzo de dibujo a mano alzada"
        className={cn(
          "block aspect-[8/5] w-full touch-none rounded-md border border-border bg-card text-foreground",
          tool === "pen" ? "cursor-crosshair" : "cursor-cell",
        )}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const [x, y] = point(e);
          current.current = { tool, pts: [x, y] };
          const ctx = e.currentTarget.getContext("2d");
          if (ctx) paint(ctx, { tool, pts: [x, y, x, y] }, getComputedStyle(e.currentTarget).color);
        }}
        onPointerMove={(e) => {
          const stroke = current.current;
          if (!stroke) return;
          const [x, y] = point(e);
          const n = stroke.pts.length;
          const lastX = stroke.pts[n - 2] ?? x;
          const lastY = stroke.pts[n - 1] ?? y;
          if (Math.abs(x - lastX) + Math.abs(y - lastY) < 2) return;
          stroke.pts.push(x, y);
          const ctx = e.currentTarget.getContext("2d");
          if (ctx) paint(ctx, stroke, getComputedStyle(e.currentTarget).color, n - 2);
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
    </div>
  );
}
