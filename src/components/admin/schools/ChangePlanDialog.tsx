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
import { SchoolPlanSelect } from "@/components/admin/schools/SchoolPlanSelect";
import { Label } from "@/components/ui/label";
import { patchAdminSchool, type SchoolActionResult, type SchoolPlan } from "@/services/adminService";

export function ChangePlanDialog({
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
  const [planCode, setPlanCode] = useState("");

  const change = useMutation({
    mutationFn: () => patchAdminSchool(orgId, { action: "change_plan", plan_code: planCode }),
    onSuccess: onDone,
  });
  const { reset } = change;

  useEffect(() => {
    if (!open) return;
    setPlanCode(currentPlanCode ?? "");
    reset();
  }, [open, currentPlanCode, reset]);

  const unchanged = !planCode || planCode === currentPlanCode;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !change.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cambiar de tramo</DialogTitle>
          <DialogDescription>Elige el nuevo tramo de la escuela.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!unchanged && !change.isPending) change.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="change-plan-select">Tramo</Label>
            <SchoolPlanSelect id="change-plan-select" plans={plans} value={planCode} onChange={setPlanCode} />
          </div>
          <FormError message={change.error ? change.error.message : null} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={change.isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={unchanged || change.isPending}>
              {change.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Cambiar de tramo
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
