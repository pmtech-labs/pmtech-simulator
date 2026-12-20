import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

/** Muestra el enlace de invitación del administrador de la escuela. */
export function InviteLinkDialog({ link, onClose }: { link: string | null; onClose: () => void }) {
  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se ha podido copiar. Selecciona el enlace y cópialo manualmente.");
    }
  };

  return (
    <Dialog open={Boolean(link)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enlace de invitación</DialogTitle>
          <DialogDescription>
            Envía este enlace al administrador de la escuela para que active su cuenta.
          </DialogDescription>
        </DialogHeader>
        <Input readOnly value={link ?? ""} onFocus={(e) => e.currentTarget.select()} aria-label="Enlace de invitación" />
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button className="gap-1.5" onClick={() => void copy()}>
            <Copy className="h-4 w-4" /> Copiar enlace de invitación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
