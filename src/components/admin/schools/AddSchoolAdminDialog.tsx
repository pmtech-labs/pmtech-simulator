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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AddSchoolAdminDialog({
  open,
  orgId,
  onClose,
  onDone,
}: {
  open: boolean;
  orgId: string;
  onClose: () => void;
  onDone: (result: SchoolActionResult) => void;
}) {
  const [email, setEmail] = useState("");

  const add = useMutation({
    mutationFn: () =>
      patchAdminSchool(orgId, {
        action: "add_admin",
        email: email.trim().toLowerCase(),
        redirect_to: `${window.location.origin}/escuela`,
      }),
    onSuccess: onDone,
  });
  const { reset } = add;

  useEffect(() => {
    if (!open) return;
    setEmail("");
    reset();
  }, [open, reset]);

  const valid = EMAIL_RE.test(email.trim());

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !add.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Añadir administrador</DialogTitle>
          <DialogDescription>Tendrá acceso completo al panel de esta escuela.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid && !add.isPending) add.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="add-school-admin-email">Email</Label>
            <Input
              id="add-school-admin-email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@escuela.com"
            />
          </div>
          <FormError message={add.error ? add.error.message : null} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={add.isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valid || add.isPending}>
              {add.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Añadir administrador
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
