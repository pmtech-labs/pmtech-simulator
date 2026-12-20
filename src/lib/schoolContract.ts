/**
 * Reglas de contrato de escuelas: vencimiento, importes y KPIs
 * (sin dependencias, testeable).
 */
const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 365 * DAY_MS;

/** Días que faltan para el vencimiento (negativo si ya venció). */
export function daysUntil(expiresAt: string | null | undefined, now: Date = new Date()): number | null {
  if (!expiresAt) return null;
  const end = new Date(expiresAt).getTime();
  if (Number.isNaN(end)) return null;
  return Math.ceil((end - now.getTime()) / DAY_MS);
}

/** En rojo cuando quedan menos de 30 días o ya está vencido. */
export function isExpiryCritical(daysLeft: number | null | undefined): boolean {
  return daysLeft !== null && daysLeft !== undefined && daysLeft < 30;
}

export type ContractNotice = "expired" | "expiring" | null;

/** Aviso del panel de escuela: vencido, o 30 días o menos para vencer. */
export function contractNotice(expiresAt: string | null | undefined, now: Date = new Date()): ContractNotice {
  if (!expiresAt) return null;
  const end = new Date(expiresAt).getTime();
  if (Number.isNaN(end)) return null;
  if (end <= now.getTime()) return "expired";
  return end - now.getTime() <= 30 * DAY_MS ? "expiring" : null;
}

/** Fecha DD/MM/AAAA. */
export function formatDayMonthYear(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** Identificador en minúsculas, sin tildes y con guiones. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Convierte «45», «45,5» o «45.50» en céntimos. Devuelve null si no es un importe válido. */
export function toCents(input: string): number | null {
  const clean = input.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export function formatMoney(cents: number | null | undefined, currency: string | null | undefined): string {
  if (cents === null || cents === undefined || !currency) return "—";
  try {
    return new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

const PAYMENT_LABELS: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  void: "Anulado",
  voided: "Anulado",
};

export function paymentStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  return PAYMENT_LABELS[status] ?? status;
}

const ORG_STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  suspended: "Suspendida",
  expired: "Vencida",
};

export function orgStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  return ORG_STATUS_LABELS[status] ?? status;
}

export interface SchoolKpiInput {
  status?: string | null;
  seats_used?: number | null;
  contract_starts_at?: string | null;
  last_contract_total_cents?: number | null;
  last_contract_currency?: string | null;
  last_contract_payment_status?: string | null;
}

export interface SchoolKpis {
  activeSchools: number;
  students: number;
  /** Céntimos por moneda; nunca se convierten ni se suman entre monedas. */
  pendingByCurrency: Record<string, number>;
  paidLast12MonthsByCurrency: Record<string, number>;
}

export function summarizeSchools(schools: SchoolKpiInput[], now: Date = new Date()): SchoolKpis {
  const kpis: SchoolKpis = {
    activeSchools: 0,
    students: 0,
    pendingByCurrency: {},
    paidLast12MonthsByCurrency: {},
  };
  for (const s of schools) {
    if (s.status === "active") kpis.activeSchools += 1;
    kpis.students += s.seats_used ?? 0;
    const cents = s.last_contract_total_cents;
    const currency = s.last_contract_currency;
    if (!cents || !currency) continue;
    if (s.last_contract_payment_status === "pending") {
      kpis.pendingByCurrency[currency] = (kpis.pendingByCurrency[currency] ?? 0) + cents;
    } else if (s.last_contract_payment_status === "paid") {
      const start = s.contract_starts_at ? new Date(s.contract_starts_at).getTime() : Number.NaN;
      const recent = Number.isNaN(start) || now.getTime() - start <= YEAR_MS;
      if (recent) {
        kpis.paidLast12MonthsByCurrency[currency] = (kpis.paidLast12MonthsByCurrency[currency] ?? 0) + cents;
      }
    }
  }
  return kpis;
}
