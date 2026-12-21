import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SHORTCUTS: [string, string][] = [
  ["A · B · C · D · E", "Elegir la opción"],
  ["←  /  →", "Pregunta anterior / siguiente"],
  ["F", "Marcar o desmarcar para revisar"],
  ["Alt + C  (o Mayús + C)", "Abrir o cerrar la calculadora"],
  ["P", "Abrir o cerrar la pizarra"],
  ["Clic derecho en una opción", "Tacharla o destacharla"],
  ["?", "Mostrar esta lista"],
];

export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Atajos de teclado</DialogTitle>
          <DialogDescription>
            Funcionan mientras no estés escribiendo en la pizarra ni usando la calculadora. La tecla
            C sola elige la opción C, por eso la calculadora usa Alt + C.
          </DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-border text-sm">
          {SHORTCUTS.map(([keys, action]) => (
            <div key={keys} className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-3 py-2">
              <dt className="num font-semibold">{keys}</dt>
              <dd className="text-muted-foreground">{action}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
