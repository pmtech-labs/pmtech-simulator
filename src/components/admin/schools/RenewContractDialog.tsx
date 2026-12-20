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
import { ContractTermsFields } from "@/components/admin/schools/ContractTermsFields";
import {
  buildContractTerms,
  EMPTY_CONTRACT_TERMS,
  type ContractTermsState,
} from "@/lib/schoolContractForm";
import { patchAdminSchool, type SchoolActionResult, type SchoolPlan } from "@/services/adminService";

export function RenewContractDialog({
  open,
  orgId,
  plans,
  currentPlanCode,
  onClose,
  onDone,
}: {
  open: boolean;
  orgId: string;
  plans: SchoolPlan[];
  currentPlanCode: string | null;
  onClose: () => void;
  onDone: (result: SchoolActionResult) => void;
}) {
  const [terms, setTerms] = useState<ContractTermsState>(EMPTY_CONTRACT_TERMS);
  const [validation, setValidation] = useState<string | null>(null);

  const renew = useMutation({
    mutationFn: (payload: Parameters<typeof patchAdminSchool>[1]) => patchAdminSchool(orgId, payload),
    onSuccess: onDone,
  });
  const { reset } = renew;

  useEffect(() => {
    if (!open) return;
    setTerms({ ...EMPTY_CONTRACT_TERMS, planCode: currentPlanCode ?? "" });
    setValidation(null);
    reset();
  }, [open, currentPlanCode, reset]);

  const submit = () => {
    const built = buildContractTerms(terms, { planRequired: false, studentsRequired: false });
    if ("error" in built) return setValidation(built.error);
    setValidation(null);
    renew.mutate({ action: "renew", ...built.payload });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !renew.isPending && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Renovar contrato</DialogTitle>
          <DialogDescription>
            Crea un nuevo periodo de contrato. Deja vacíos los campos opcionales para mantener las condiciones del tramo.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!renew.isPending) submit();
          }}
        >
          <ContractTermsFields idPrefix="renew-school" plans={plans} value={terms} onChange={setTerms} planOptional />
          <FormError message={validation ?? (renew.error ? renew.error.message : null)} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={renew.isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={renew.isPending}>
              {renew.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Renovar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
