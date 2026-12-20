import { toCents } from "@/lib/schoolContract";

/** Estado del formulario de condiciones de contrato (alta y renovación). */
export interface ContractTermsState {
  planCode: string;
  months: string;
  students: string;
  price: string;
  paymentStatus: "pending" | "paid";
}

export interface ContractTermsPayload {
  plan_code?: string;
  months?: number;
  students?: number;
  price_per_student_cents?: number;
  payment_status: "pending" | "paid";
}

export const EMPTY_CONTRACT_TERMS: ContractTermsState = {
  planCode: "",
  months: "12",
  students: "",
  price: "",
  paymentStatus: "pending",
};

function positiveInt(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const n = Number(value.trim());
  return n > 0 ? n : null;
}

/**
 * Valida las condiciones y devuelve el cuerpo a enviar, o el mensaje de error.
 * El nº de alumnos solo es obligatorio si el tramo no fija alumnos por año.
 */
export function buildContractTerms(
  state: ContractTermsState,
  options: { studentsRequired: boolean; planRequired: boolean },
): { payload: ContractTermsPayload } | { error: string } {
  if (options.planRequired && !state.planCode) return { error: "Selecciona un tramo." };

  const payload: ContractTermsPayload = { payment_status: state.paymentStatus };
  if (state.planCode) payload.plan_code = state.planCode;

  if (state.months.trim()) {
    const months = positiveInt(state.months);
    if (months === null) return { error: "Los meses deben ser un número entero mayor que 0." };
    payload.months = months;
  }

  if (state.students.trim()) {
    const students = positiveInt(state.students);
    if (students === null) return { error: "El número de alumnos debe ser un entero mayor que 0." };
    payload.students = students;
  } else if (options.studentsRequired) {
    return { error: "Este tramo no fija alumnos por año: indica el número de alumnos." };
  }

  if (state.price.trim()) {
    const cents = toCents(state.price);
    if (cents === null) return { error: "El precio por alumno no es un importe válido (por ejemplo, 45 o 45,50)." };
    payload.price_per_student_cents = cents;
  }

  return { payload };
}
