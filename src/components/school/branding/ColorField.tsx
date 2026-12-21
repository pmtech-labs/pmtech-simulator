import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeHex } from "@/lib/branding";

/** Selector de color con campo hex y muestras. Vacío = color por defecto. */
export function ColorField({
  id,
  label,
  value,
  onChange,
  swatches,
  fallback,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  swatches: readonly string[];
  /** Color que enseña el selector cuando el campo está vacío. */
  fallback: string;
  hint?: string;
}) {
  const hex = normalizeHex(value);
  const invalid = value.trim() !== "" && !hex;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label}: selector de color`}
          value={hex ?? fallback}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1"
        />
        <Input
          id={id}
          value={value}
          placeholder="Por defecto"
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={invalid}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 font-mono uppercase placeholder:font-sans placeholder:normal-case"
        />
        {value.trim() !== "" && (
          <Button type="button" variant="ghost" size="icon" aria-label={`Quitar ${label.toLowerCase()}`} onClick={() => onChange("")}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {swatches.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={`Usar ${swatch}`}
            aria-pressed={hex === swatch}
            onClick={() => onChange(swatch)}
            style={{ backgroundColor: swatch }}
            className="h-6 w-6 rounded-full border border-border outline-hidden ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-foreground aria-pressed:ring-2 aria-pressed:ring-foreground"
          />
        ))}
      </div>
      {invalid ? (
        <p className="text-xs text-destructive">Escribe un color en formato #RRGGBB.</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
