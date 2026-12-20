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
import {
  patchAdminSchool,
  type AdminSchoolOrganization,
  type SchoolActionResult,
} from "@/services/adminService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nonNegativeInt(value: string): number | null {
  return /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
}

export function EditSchoolDialog({
  open,
  organization,
  onClose,
  onDone,
}: {
  open: boolean;
  organization: AdminSchoolOrganization;
  onClose: () => void;
  onDone: (result: SchoolActionResult | null) => void;
}) {
  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [quota, setQuota] = useState("");
  const [seats, setSeats] = useState("");
  const [improveQuota, setImproveQuota] = useState("");
  const [importQuota, setImportQuota] = useState("");
  const [validation, setValidation] = useState<string | null>(null);

  const update = useMutation({
    mutationFn: (payload: Parameters<typeof patchAdminSchool>[1]) => patchAdminSchool(organization.id, payload),
    onSuccess: onDone,
  });
  const { reset } = update;

  useEffect(() => {
    if (!open) return;
    setName(organization.name);
    setContactEmail(organization.contact_email ?? "");
    setQuota(organization.monthly_generation_quota != null ? String(organization.monthly_generation_quota) : "");
    setSeats(organization.seats_limit != null ? String(organization.seats_limit) : "");
    setImproveQuota(organization.monthly_improve_quota != null ? String(organization.monthly_improve_quota) : "");
    setImportQuota(organization.monthly_import_quota != null ? String(organization.monthly_import_quota) : "");
    setValidation(null);
    reset();
  }, [open, organization, reset]);

  const submit = () => {
    const changes: {
      name?: string;
      contact_email?: string;
      monthly_generation_quota?: number;
      seats_limit?: number;
      monthly_improve_quota?: number | null;
      monthly_import_quota?: number | null;
    } = {};

    const cleanName = name.trim();
    if (!cleanName) return setValidation("El nombre no puede quedar vacío.");
    if (cleanName !== organization.name) changes.name = cleanName;

    const cleanEmail = contactEmail.trim().toLowerCase();
    if (cleanEmail !== (organization.contact_email ?? "")) {
      if (!EMAIL_RE.test(cleanEmail)) return setValidation("Indica un email de contacto válido.");
      changes.contact_email = cleanEmail;
    }

    if (quota.trim() !== String(organization.monthly_generation_quota ?? "")) {
      const n = nonNegativeInt(quota);
      if (n === null) return setValidation("La cuota mensual debe ser un número entero.");
      changes.monthly_generation_quota = n;
    }

    if (seats.trim() !== String(organization.seats_limit ?? "")) {
      const n = nonNegativeInt(seats);
      if (n === null) return setValidation("Las plazas deben ser un número entero.");
      changes.seats_limit = n;
    }

    // Cuotas opcionales: vacío = la del tramo (se envía `null`).
    if (improveQuota.trim() !== String(organization.monthly_improve_quota ?? "")) {
      const n = improveQuota.trim() === "" ? null : nonNegativeInt(improveQuota);
      if (improveQuota.trim() !== "" && n === null) {
        return setValidation("La cuota mensual de mejoras debe ser un número entero o quedar vacía.");
      }
      changes.monthly_improve_quota = n;
    }

    if (importQuota.trim() !== String(organization.monthly_import_quota ?? "")) {
      const n = importQuota.trim() === "" ? null : nonNegativeInt(importQuota);
      if (importQuota.trim() !== "" && n === null) {
        return setValidation("La cuota mensual de importación debe ser un número entero o quedar vacía.");
      }
      changes.monthly_import_quota = n;
    }

    setValidation(null);
    if (Object.keys(changes).length === 0) return onDone(null);
    update.mutate({ action: "update", ...changes });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !update.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar escuela</DialogTitle>
          <DialogDescription>Solo se envían los campos que cambies.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!update.isPending) submit();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-school-name">Nombre</Label>
              <Input id="edit-school-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-school-email">Email de contacto</Label>
              <Input
                id="edit-school-email"
                type="email"
                autoComplete="off"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-school-quota">Cuota de generación mensual</Label>
              <Input id="edit-school-quota" inputMode="numeric" value={quota} onChange={(e) => setQuota(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-school-seats">Plazas contratadas</Label>
              <Input id="edit-school-seats" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-school-improve-quota">Cuota mensual de mejoras</Label>
              <Input
                id="edit-school-improve-quota"
                inputMode="numeric"
                placeholder="La del tramo"
                value={improveQuota}
                onChange={(e) => setImproveQuota(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Vacío = la del tramo.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-school-import-quota">Cuota mensual de importación</Label>
              <Input
                id="edit-school-import-quota"
                inputMode="numeric"
                placeholder="La del tramo"
                value={importQuota}
                onChange={(e) => setImportQuota(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Vacío = la del tramo.</p>
            </div>
          </div>
          <FormError message={validation ?? (update.error ? update.error.message : null)} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={update.isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Guardar cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
