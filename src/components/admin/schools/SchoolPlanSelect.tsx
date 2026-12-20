import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney } from "@/lib/schoolContract";
import type { SchoolPlan } from "@/services/adminService";

const REGION_LABELS: Record<string, string> = { EU: "Europa", LATAM: "Latinoamérica" };

/** Selector de tramo agrupado por región, con precio por alumno y alumnos/año. */
export function SchoolPlanSelect({
  id,
  plans,
  value,
  onChange,
  placeholder = "Selecciona un tramo",
}: {
  id: string;
  plans: SchoolPlan[];
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
}) {
  const regions = Array.from(new Set(plans.map((p) => p.region)));
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {regions.map((region) => (
          <SelectGroup key={region}>
            <SelectLabel>{REGION_LABELS[region] ?? region}</SelectLabel>
            {plans
              .filter((p) => p.region === region)
              .map((p) => (
                <SelectItem key={p.code} value={p.code}>
                  {p.name} · {formatMoney(p.price_per_student_cents, p.currency)}/alumno ·{" "}
                  {p.students_per_year != null ? `${p.students_per_year} alumnos/año` : "alumnos a medida"}
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
