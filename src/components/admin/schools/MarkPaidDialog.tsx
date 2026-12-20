import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { FormError } from "@/components/admin/schools/FormError";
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
import { Label } from "@/components/ui/label";
import { patchAdminSchool, type SchoolActionResult } from "@/services/adminService";

export function MarkPaidDialog({
  contractId,
  orgId,
  currentInvoiceRef,
  onClose,
  onDone,
}: {
  /** Contrato a marcar como pagado; null mantiene el diálogo cerrado. */
  contractId: string | null;
  orgId: string;
  currentInvoiceRef: string | null;
  onClose: () => void;
  onDone: (result: SchoolActionResult) => void;
}) {
  const [invoiceRef, setInvoiceRef] = useState("");

  const markPaid = useMutation({
    mutationFn: (id: string) =>
      patchAdminSchool(orgId, {
        action: "mark_paid",
        contract_id: id,
        ...(invoiceRef.trim() ? { invoice_ref: invoiceRef.trim() } : {}),
      }),
    onSuccess: onDone,
  });
  const { reset } = markPaid;

  useEffect(() => {
    if (!contractId) return;
    setInvoiceRef(currentInvoiceRef ?? "");
    reset();
  }, [contractId, currentInvoiceRef, reset]);

  return (
    <Dialog open={Boolean(contractId)} onOpenChange={(next) => !next && !markPaid.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Marcar como pagado</DialogTitle>
          <DialogDescription>El contrato pasará a «Pagado».</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (contractId && !markPaid.isPending) markPaid.mutate(contractId);
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="mark-paid-invoice">Referencia de factura (opcional)</Label>
            <Input id="mark-paid-invoice" value={invoiceRef} onChange={(e) => setInvoiceRef(e.target.value)} />
          </div>
          <FormError message={markPaid.error ? markPaid.error.message : null} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={markPaid.isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={markPaid.isPending}>
              {markPaid.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Marcar como pagado
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
