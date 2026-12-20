import { SchoolPlanSelect } from "@/components/admin/schools/SchoolPlanSelect";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney } from "@/lib/schoolContract";
import type { ContractTermsState } from "@/lib/schoolContractForm";
import type { SchoolPlan } from "@/services/adminService";

/** Campos comunes de un contrato: tramo, meses, alumnos, precio negociado y estado de pago. */
export function ContractTermsFields({
  idPrefix,
  plans,
  value,
  onChange,
  planOptional = false,
}: {
  idPrefix: string;
  plans: SchoolPlan[];
  value: ContractTermsState;
  onChange: (next: ContractTermsState) => void;
  planOptional?: boolean;
}) {
  const plan = plans.find((p) => p.code === value.planCode) ?? null;
  const studentsRequired = Boolean(plan) && plan?.students_per_year == null;
  const currencyName = plan?.currency === "USD" ? "dólares" : plan?.currency === "EUR" ? "euros" : "euros o dólares";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-plan`}>Tramo{planOptional ? " (opcional)" : ""}</Label>
        <SchoolPlanSelect
          id={`${idPrefix}-plan`}
          plans={plans}
          value={value.planCode}
          onChange={(planCode) => onChange({ ...value, planCode })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-months`}>Meses</Label>
        <Input
          id={`${idPrefix}-months`}
          inputMode="numeric"
          value={value.months}
          onChange={(e) => onChange({ ...value, months: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-students`}>
          Nº de alumnos{studentsRequired ? "" : " (opcional)"}
        </Label>
        <Input
          id={`${idPrefix}-students`}
          inputMode="numeric"
          value={value.students}
          onChange={(e) => onChange({ ...value, students: e.target.value })}
          placeholder={plan?.students_per_year != null ? String(plan.students_per_year) : ""}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-price`}>Precio por alumno en {currencyName} (opcional)</Label>
        <Input
          id={`${idPrefix}-price`}
          inputMode="decimal"
          value={value.price}
          onChange={(e) => onChange({ ...value, price: e.target.value })}
          placeholder={plan ? (plan.price_per_student_cents / 100).toFixed(2).replace(".", ",") : ""}
        />
        <p className="text-xs text-muted-foreground">
          {plan
            ? `Déjalo vacío para usar el precio del tramo: ${formatMoney(plan.price_per_student_cents, plan.currency)}.`
            : "Solo si has negociado un precio distinto al del tramo."}
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-payment`}>Estado de pago</Label>
        <Select
          value={value.paymentStatus}
          onValueChange={(v) => onChange({ ...value, paymentStatus: v === "paid" ? "paid" : "pending" })}
        >
          <SelectTrigger id={`${idPrefix}-payment`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pendiente</SelectItem>
            <SelectItem value="paid">Pagado</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
