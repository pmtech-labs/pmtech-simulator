import { ImageUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { LOGO_MAX_BYTES, LOGO_TYPES } from "@/lib/branding";

/** Motivo por el que un fichero no vale como logo, o `null` si es válido. */
export function logoFileError(file: Pick<File, "type" | "size">): string | null {
  if (!(LOGO_TYPES as readonly string[]).includes(file.type)) return "El logo debe ser una imagen PNG, JPEG o WebP.";
  if (file.size > LOGO_MAX_BYTES) return "El logo no puede superar los 512 KB.";
  return null;
}

/** Selección de logo con vista previa y validación de tipo y tamaño. */
export function LogoField({
  previewUrl,
  pendingName,
  disabled,
  onSelect,
  onRemove,
}: {
  /** Logo que se ve ahora: el elegido sin guardar o el ya guardado. */
  previewUrl: string | null;
  /** Nombre del fichero elegido y aún sin guardar. */
  pendingName: string | null;
  disabled: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <Label htmlFor="brand-logo">Logo</Label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid h-16 w-28 shrink-0 place-items-center rounded-md border border-dashed border-input bg-card p-2">
          {previewUrl ? (
            <img src={previewUrl} alt="Logo actual" className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="text-xs text-muted-foreground">Sin logo</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            id="brand-logo"
            type="file"
            accept={LOGO_TYPES.join(",")}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const problem = logoFileError(file);
              setError(problem);
              if (!problem) onSelect(file);
            }}
          />
          <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
            <ImageUp className="mr-1.5 h-4 w-4" />
            {previewUrl ? "Cambiar logo" : "Subir logo"}
          </Button>
          {previewUrl && (
            <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={onRemove}>
              <Trash2 className="mr-1.5 h-4 w-4" />
              Quitar logo
            </Button>
          )}
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {pendingName
            ? `«${pendingName}» se subirá al guardar.`
            : "PNG, JPEG o WebP, máximo 512 KB. Mejor con fondo transparente."}
        </p>
      )}
    </div>
  );
}
