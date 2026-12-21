import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Coffee, Flag, Lock } from "lucide-react";
import { useState } from "react";

import { OptionList } from "@/components/exam/OptionList";
import { Calculator } from "@/components/exam/tools/Calculator";
import { ExamToolbar } from "@/components/exam/tools/ExamToolbar";
import { HighlightableText } from "@/components/exam/tools/HighlightableText";
import { Whiteboard } from "@/components/exam/tools/Whiteboard";
import { useExamTools } from "@/hooks/useExamTools";
import { cn } from "@/lib/utils";

const DEMO_STEM =
  "El proyecto lleva gastados 48.000 € (AC) y ha completado trabajo por valor de 40.000 € (EV). ¿Cuál es el índice de desempeño del costo (CPI)?";
const DEMO_OPTIONS = [
  { id: "A", label: "0,83: el proyecto gasta más de lo que produce." },
  { id: "B", label: "1,20: el proyecto gasta menos de lo previsto." },
  { id: "C", label: "8.000 €: es la variación del costo." },
  { id: "D", label: "No se puede calcular sin el valor planificado (PV)." },
];

const STEPS = [
  {
    title: "La pantalla del examen",
    body: "Arriba verás el nombre del examen, el tiempo restante y el número de pregunta; puedes ocultar cualquiera de los dos. Abajo están «Anterior» y «Siguiente». El botón «Navegador» abre el mapa de preguntas de la sección.",
  },
  {
    title: "Marcar y revisar la sección",
    body: "Si dudas, pulsa «Marcar para revisar» y sigue. Al final de cada sección aparece la pantalla de revisión, con las preguntas respondidas, sin responder y marcadas. Desde ahí puedes repasar todas, solo las que están sin responder o solo las marcadas.",
  },
  {
    title: "Calculadora y pizarra",
    body: "La calculadora sirve para las fórmulas de valor ganado (CPI, SPI, EAC, VAC…) y se vacía al cerrarla. La pizarra guarda tus notas y dibujos durante todo el examen. Las dos son ventanas que puedes arrastrar. Pruébalas aquí.",
  },
  {
    title: "Resaltar, tachar y tamaño del texto",
    body: "Selecciona texto del enunciado y pulsa «Resaltar». Para descartar una opción, usa su botón de tachar o el clic derecho: tachar no la deselecciona ni impide elegirla. Con A− y A+ cambias el tamaño del texto.",
  },
  {
    title: "Secciones, descansos y cierre",
    body: "El examen se divide en secciones. Al cerrar una sección ya no puedes volver a sus preguntas. Entre secciones puedes tomar un descanso opcional de 10 minutos, durante el cual el reloj se detiene. Si el tiempo llega a cero, el examen se entrega solo.",
  },
] as const;

/** Maqueta estática de las barras del examen (solo ilustrativa). */
function ScreenDemo() {
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-border text-xs">
      <div className="flex items-center justify-between gap-2 bg-primary px-3 py-2 font-semibold text-primary-foreground">
        <span className="truncate">Simulacro PMP® — Sección 2 de 3</span>
        <span className="num shrink-0">02:14:36 · 75 de 180</span>
      </div>
      <div className="space-y-2 bg-card px-3 py-4">
        <div className="h-2 w-11/12 rounded bg-muted" />
        <div className="h-2 w-9/12 rounded bg-muted" />
        <div className="mt-3 h-6 rounded border border-border" />
        <div className="h-6 rounded border border-border" />
      </div>
      <div className="flex items-center justify-between gap-2 bg-primary px-3 py-2 font-semibold text-primary-foreground">
        <span>Navegador</span>
        <span>← Anterior · Siguiente →</span>
      </div>
    </div>
  );
}

function FlagDemo() {
  const [flagged, setFlagged] = useState<Record<number, boolean>>({ 74: true });
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card text-sm">
      {[73, 74, 75].map((n) => (
        <li key={n} className="flex items-center gap-3 px-3 py-2">
          <span className="num w-8 font-semibold">{n}</span>
          <span
            className={cn(
              "rounded px-2 py-0.5 text-xs font-semibold",
              n === 75 ? "bg-danger-soft text-destructive" : "bg-secondary text-secondary-foreground",
            )}
          >
            {n === 75 ? "Sin responder" : "Respondida"}
          </span>
          <button
            type="button"
            aria-pressed={Boolean(flagged[n])}
            aria-label={flagged[n] ? `Quitar marca de la pregunta ${n}` : `Marcar la pregunta ${n}`}
            onClick={() => setFlagged((f) => ({ ...f, [n]: !f[n] }))}
            className="ml-auto grid h-8 w-8 place-items-center rounded-md border border-border hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <Flag className={cn("h-4 w-4", flagged[n] && "fill-accent text-accent")} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Pregunta de ejemplo con las herramientas reales del examen. */
function ToolsDemo() {
  const tools = useExamTools();
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div
      className="rounded-lg border border-border bg-card"
      style={{ "--exam-scale": tools.scale } as React.CSSProperties}
    >
      <ExamToolbar tools={tools} className="border-b border-border px-2 py-1" />
      <div className="space-y-3 p-3">
        <HighlightableText
          hlKey="demo:stem"
          text={DEMO_STEM}
          ranges={tools.state.highlights["demo:stem"]}
          className="exam-text-sm font-medium"
        />
        <OptionList
          options={DEMO_OPTIONS}
          selected={selected}
          onToggle={(id) => setSelected([id])}
          struck={tools.state.struck["demo"]}
          strikeMode={tools.strikeMode}
          onStrike={(id) => tools.toggleStrike("demo", id)}
        />
      </div>
      {tools.calcOpen && <Calculator onClose={() => tools.setCalcOpen(false)} />}
      {tools.boardOpen && (
        <Whiteboard
          notes={tools.state.notes}
          strokes={tools.state.strokes}
          onNotes={tools.setNotes}
          onStrokes={tools.setStrokes}
          onClose={() => tools.setBoardOpen(false)}
        />
      )}
    </div>
  );
}

function SectionsDemo() {
  const cell = "flex flex-1 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-semibold";
  return (
    <div aria-hidden className="flex flex-col gap-1.5 sm:flex-row sm:items-stretch">
      <span className={cn(cell, "border-border bg-secondary text-secondary-foreground")}>
        <Lock className="h-3.5 w-3.5" /> Sección 1
      </span>
      <span className={cn(cell, "border-border bg-warning-soft text-accent-foreground")}>
        <Coffee className="h-3.5 w-3.5" /> Descanso 10 min
      </span>
      <span className={cn(cell, "border-primary bg-card")}>Sección 2</span>
      <span className={cn(cell, "border-border bg-warning-soft text-accent-foreground")}>
        <Coffee className="h-3.5 w-3.5" /> Descanso 10 min
      </span>
      <span className={cn(cell, "border-border bg-card")}>Sección 3</span>
    </div>
  );
}

/**
 * Tutorial previo al simulacro. No consume tiempo: el examen no se crea (ni el
 * reloj arranca) hasta que el alumno pulsa «Empezar examen» o «Saltar tutorial».
 */
export function ExamTutorial({
  examName,
  onStart,
}: {
  examName: string;
  onStart: (skipNextTime: boolean) => void;
}) {
  const [step, setStep] = useState(0);
  const [skipNextTime, setSkipNextTime] = useState(false);
  const current = STEPS[step] ?? STEPS[0];
  const last = step === STEPS.length - 1;

  return (
    <div className="flex min-h-screen flex-col bg-card">
      <header className="bg-primary px-4 py-3 text-primary-foreground sm:px-6">
        <p className="text-sm font-semibold">Tutorial · {examName}</p>
        <p className="text-xs text-primary-foreground/85">
          El tiempo del examen no empieza a contar hasta que pulses «Empezar examen».
        </p>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        <div>
          <p className="num text-xs font-semibold text-muted-foreground" aria-live="polite">
            Paso {step + 1} de {STEPS.length}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">{current.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{current.body}</p>
        </div>

        {step === 0 && <ScreenDemo />}
        {step === 1 && <FlagDemo />}
        {(step === 2 || step === 3) && <ToolsDemo />}
        {step === 4 && <SectionsDemo />}
      </main>

      <footer className="border-t border-border bg-card px-4 py-3 sm:px-6">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={skipNextTime}
              onChange={(e) => setSkipNextTime(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            No volver a mostrar
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard"
              className="rounded-md px-2 py-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              Volver al panel
            </Link>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onStart(skipNextTime)}
                className="inline-flex h-10 items-center rounded-md border border-border px-3 text-sm font-semibold hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                Saltar tutorial
              </button>
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                disabled={step === 0}
                aria-label="Paso anterior"
                className="inline-flex h-10 items-center gap-1 rounded-md border border-border px-3 text-sm font-semibold hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Anterior</span>
              </button>
              {last ? (
                <button
                  type="button"
                  onClick={() => onStart(skipNextTime)}
                  className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
                >
                  Empezar examen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex h-10 items-center gap-1 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
                >
                  Siguiente <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
