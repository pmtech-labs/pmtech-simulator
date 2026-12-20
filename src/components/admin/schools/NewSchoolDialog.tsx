import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { ContractTermsFields } from "@/components/admin/schools/ContractTermsFields";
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
import { slugify } from "@/lib/schoolContract";
import {
  buildContractTerms,
  EMPTY_CONTRACT_TERMS,
  type ContractTermsState,
} from "@/lib/schoolContractForm";
import {
  createAdminSchool,
  type SchoolActionResult,
  type SchoolPlan,
} from "@/services/adminService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewSchoolDialog({
  open,
  plans,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  plans: SchoolPlan[];
  onOpenChange: (open: boolean) => void;
  onCreated: (result: SchoolActionResult, name: string) => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [invoiceRef, setInvoiceRef] = useState("");
  const [terms, setTerms] = useState<ContractTermsState>(EMPTY_CONTRACT_TERMS);
  const [validation, setValidation] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setSlug("");
    setSlugTouched(false);
    setAdminEmail("");
    setInvoiceRef("");
    setTerms(EMPTY_CONTRACT_TERMS);
    setValidation(null);
  };

  const create = useMutation({
    mutationFn: createAdminSchool,
    onSuccess: (result, variables) => {
      onCreated(result, variables.name);
      reset();
    },
  });

  const close = () => {
    reset();
    create.reset();
    onOpenChange(false);
  };

  const submit = () => {
    create.reset();
    const cleanName = name.trim();
    const cleanSlug = slugify(slug);
    if (!cleanName) return setValidation("Indica el nombre de la escuela.");
    if (!cleanSlug) return setValidation("Indica un identificador válido.");
    if (!EMAIL_RE.test(adminEmail.trim())) return setValidation("Indica un email de administrador válido.");

    const plan = plans.find((p) => p.code === terms.planCode);
    const built = buildContractTerms(
      { ...terms, months: terms.months.trim() || "12" },
      { planRequired: true, studentsRequired: Boolean(plan) && plan?.students_per_year == null },
    );
    if ("error" in built) return setValidation(built.error);
    const { plan_code, months, ...rest } = built.payload;
    if (!plan_code) return setValidation("Selecciona un tramo.");

    setValidation(null);
    create.mutate({
      name: cleanName,
      slug: cleanSlug,
      admin_email: adminEmail.trim().toLowerCase(),
      plan_code,
      months: months ?? 12,
      ...rest,
      ...(invoiceRef.trim() ? { invoice_ref: invoiceRef.trim() } : {}),
      redirect_to: `${window.location.origin}/escuela`,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (create.isPending) return;
        if (next) onOpenChange(true);
        else close();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Nueva escuela</DialogTitle>
          <DialogDescription>
            Se crea la escuela con su primer contrato y se invita a su administrador.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!create.isPending) submit();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-school-name">Nombre</Label>
              <Input
                id="new-school-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-school-slug">Identificador</Label>
              <Input
                id="new-school-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                onBlur={() => setSlug((s) => slugify(s))}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="new-school-admin-email">Email del administrador</Label>
              <Input
                id="new-school-admin-email"
                type="email"
                autoComplete="off"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="nombre@escuela.com"
              />
            </div>
          </div>

          <ContractTermsFields idPrefix="new-school" plans={plans} value={terms} onChange={setTerms} />

          <div className="space-y-1.5">
            <Label htmlFor="new-school-invoice">Referencia de factura (opcional)</Label>
            <Input id="new-school-invoice" value={invoiceRef} onChange={(e) => setInvoiceRef(e.target.value)} />
          </div>

          <FormError message={validation ?? (create.error ? create.error.message : null)} />

          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" disabled={create.isPending} onClick={close}>
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Crear escuela
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
