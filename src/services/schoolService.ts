import { supabase } from "@/integrations/supabase/client";
import { isStaffRole, type SchoolStaffRole } from "@/lib/schoolAccess";

/**
 * Capa de servicios del Panel de escuela (`/escuela/*`).
 * Llama a las Edge Functions con el JWT del usuario (lo adjunta el cliente de
 * Supabase) y envía siempre `org_id`. No usa las server functions de
 * `src/lib/admin*.functions.ts`, que exigen administrador de plataforma.
 */

export class SchoolApiError extends Error {
  status: number | null;
  constructor(message: string, status: number | null) {
    super(message);
    this.name = "SchoolApiError";
    this.status = status;
  }
}

/** Mensaje legible de cualquier error del panel. */
export function schoolErrorMessage(error: unknown, fallback = "Ha ocurrido un error. Inténtalo de nuevo."): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function schoolErrorStatus(error: unknown): number | null {
  return error instanceof SchoolApiError ? error.status : null;
}

type QueryParams = Record<string, string | number | boolean | undefined | null>;

function qs(params: QueryParams) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  });
  const s = search.toString();
  return s ? `?${s}` : "";
}

function extractMessage(text: string): string | null {
  if (!text) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      const err = obj["error"];
      if (typeof err === "string") return err;
      if (err && typeof err === "object") {
        const inner = (err as Record<string, unknown>)["message"];
        if (typeof inner === "string") return inner;
      }
      const msg = obj["message"];
      if (typeof msg === "string") return msg;
    }
    return null;
  } catch {
    return text;
  }
}

async function callSchool<T>(
  name: string,
  orgId: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    query?: QueryParams;
    body?: Record<string, unknown>;
  } = {},
): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(
    `${name}${qs({ org_id: orgId, ...(options.query ?? {}) })}`,
    {
      method: options.method ?? "GET",
      ...(options.body !== undefined ? { body: { org_id: orgId, ...options.body } } : {}),
    },
  );

  if (error) {
    let message = error.message;
    let status: number | null = null;
    const ctx = (error as { context?: unknown }).context;
    if (ctx instanceof Response) {
      status = ctx.status;
      try {
        message = extractMessage(await ctx.text()) ?? message;
      } catch {
        /* nos quedamos con el mensaje original */
      }
    }
    throw new SchoolApiError(message || "Error al contactar con el servidor", status);
  }
  return data as T;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/* -------------------------------- Membresía -------------------------------- */

export interface SchoolOrganization {
  id: string;
  name: string;
  slug: string;
  seats_limit: number;
  monthly_generation_quota: number;
  license_expires_at: string;
  branding: unknown;
  school_plan_code?: string | null;
  contract_starts_at?: string | null;
}

export interface SchoolMembership {
  org_id: string;
  role: SchoolStaffRole;
  organization: SchoolOrganization | null;
}

/** Escuelas en las que el usuario es administrador o revisor (lectura por RLS). */
export async function listMySchoolMemberships(userId: string): Promise<SchoolMembership[]> {
  const { data, error } = await supabase
    .from("org_members")
    .select("org_id, role")
    .eq("user_id", userId);
  if (error) throw new SchoolApiError(error.message, null);

  const staff: { org_id: string; role: SchoolStaffRole }[] = [];
  for (const row of data ?? []) {
    if (isStaffRole(row.role)) staff.push({ org_id: row.org_id, role: row.role });
  }
  if (staff.length === 0) return [];

  const { data: orgs } = await supabase
    .from("organizations")
    .select(
      "id, name, slug, seats_limit, monthly_generation_quota, license_expires_at, branding, school_plan_code, contract_starts_at",
    )
    .in(
      "id",
      staff.map((s) => s.org_id),
    );
  const byId = new Map<string, SchoolOrganization>();
  for (const o of orgs ?? []) byId.set(o.id, o);

  return staff.map((s) => ({ ...s, organization: byId.get(s.org_id) ?? null }));
}

/** Nombre del tramo contratado (`school_plans`, legible por el usuario). */
export async function getSchoolPlanName(code: string): Promise<string | null> {
  const { data, error } = await supabase.from("school_plans").select("name").eq("code", code).maybeSingle();
  if (error) throw new SchoolApiError(error.message, null);
  return data?.name ?? null;
}

/* ---------------------------- Alumnos y equipo ----------------------------- */

export interface SchoolMember {
  user_id: string;
  email: string | null;
  role: string;
  created_at?: string | null;
  last_sign_in_at?: string | null;
  pending_invite?: boolean | null;
}

export interface SchoolOverview {
  organization: Partial<SchoolOrganization> | null;
  seats: { used: number; limit: number | null };
  generation_quota: { monthly: number | null; remaining_this_month: number | null };
  members: SchoolMember[];
}

export async function getSchoolOverview(orgId: string): Promise<SchoolOverview> {
  const payload = asRecord(await callSchool<unknown>("school_members", orgId));
  const seats = asRecord(payload["seats"]);
  const quota = asRecord(payload["generation_quota"]);
  const members = Array.isArray(payload["members"]) ? (payload["members"] as SchoolMember[]) : [];
  const org = payload["organization"];
  return {
    organization: org && typeof org === "object" ? (org as Partial<SchoolOrganization>) : null,
    seats: { used: asNumber(seats["used"]) ?? 0, limit: asNumber(seats["limit"]) },
    generation_quota: {
      monthly: asNumber(quota["monthly"]),
      remaining_this_month: asNumber(quota["remaining_this_month"]),
    },
    members,
  };
}

export interface AddMemberResult {
  invite_link?: string | null;
  existing_user?: boolean | null;
}

export async function addSchoolMember(
  orgId: string,
  input: { email: string; role: "student" | "school_reviewer" },
): Promise<AddMemberResult> {
  const payload = await callSchool<unknown>("school_members", orgId, { method: "POST", body: input });
  return asRecord(payload) as AddMemberResult;
}

export async function removeSchoolMember(orgId: string, userId: string): Promise<void> {
  await callSchool<unknown>("school_members", orgId, { method: "DELETE", query: { user_id: userId } });
}

/* ------------------------------- Generación -------------------------------- */

export interface SchoolGenerationJob {
  id: string;
  count_requested: number;
  count_generated: number | null;
  count_failed: number | null;
  status: string;
  created_at: string;
  task_titles?: string[] | null;
  error_message?: string | null;
}

export interface SchoolJobsResult {
  jobs: SchoolGenerationJob[];
  remainingThisMonth: number | null;
}

export async function listSchoolJobs(orgId: string): Promise<SchoolJobsResult> {
  const payload = await callSchool<unknown>("admin_generation_jobs", orgId);
  if (Array.isArray(payload)) return { jobs: payload as SchoolGenerationJob[], remainingThisMonth: null };
  const obj = asRecord(payload);
  const data = obj["data"];
  return {
    jobs: Array.isArray(data) ? (data as SchoolGenerationJob[]) : [],
    remainingThisMonth: asNumber(asRecord(obj["quota"])["remaining_this_month"]),
  };
}

export type SchoolApproach = "predictive" | "agile" | "hybrid";
export type SchoolFormat = "mc_single" | "mc_multi" | "mixed";

export interface CreateSchoolJobInput {
  task_ids: string[];
  /** Se omite para «mezcla». */
  approach?: SchoolApproach;
  format: SchoolFormat;
  count_requested: number;
  difficulty_min: number;
  difficulty_max: number;
}

/** Nunca se envía `connector_id`: el modelo lo decide la plataforma. */
export async function createSchoolJob(orgId: string, input: CreateSchoolJobInput): Promise<unknown> {
  return callSchool<unknown>("admin_generation_jobs", orgId, { method: "POST", body: { ...input } });
}

/* -------------------------------- Preguntas -------------------------------- */

export interface QualityFinding {
  message?: string;
  severity?: string;
}

export interface QualityAudit {
  agrees?: boolean | null;
  confidence?: number | null;
  answer?: unknown;
  ambiguous_between?: unknown;
  issues?: unknown;
  skipped?: unknown;
  error?: unknown;
}

export interface QualityReport {
  findings?: QualityFinding[] | null;
  audit?: QualityAudit | null;
}

export interface SchoolQuestion {
  id: string;
  question_number: number;
  stem: string;
  options: unknown;
  correct_answer: unknown;
  explanation: string | null;
  status: string;
  format: string;
  task_title?: string | null;
  domain_name?: string | null;
  cluster_scenario?: string | null;
  quality_status?: string | null;
  quality_report?: QualityReport | null;
}

export interface SchoolQuestionPage {
  rows: SchoolQuestion[];
  total: number;
}

function toQuestionPage(payload: unknown): SchoolQuestionPage {
  if (Array.isArray(payload)) return { rows: payload as SchoolQuestion[], total: payload.length };
  const obj = asRecord(payload);
  const raw = obj["data"] ?? obj["rows"] ?? obj["items"];
  const rows = Array.isArray(raw) ? (raw as SchoolQuestion[]) : [];
  return { rows, total: asNumber(obj["total"]) ?? rows.length };
}

export const SCHOOL_PAGE_SIZE = 20;

export async function listSchoolQuestions(
  orgId: string,
  params: { status: string; page: number; qualityStatus?: string | undefined },
): Promise<SchoolQuestionPage> {
  const payload = await callSchool<unknown>("admin_questions", orgId, {
    query: {
      status: params.status,
      page: params.page,
      page_size: SCHOOL_PAGE_SIZE,
      quality_status: params.qualityStatus,
    },
  });
  return toQuestionPage(payload);
}

/** Número de preguntas de la escuela en un estado (usa `total`). */
export async function countSchoolQuestions(orgId: string, status: string): Promise<number> {
  const payload = await callSchool<unknown>("admin_questions", orgId, { query: { status, limit: 1 } });
  return toQuestionPage(payload).total;
}

export async function updateSchoolQuestionStatus(
  orgId: string,
  questionIds: string[],
  status: "published" | "rejected" | "retired",
  reason?: string | undefined,
): Promise<unknown> {
  return callSchool<unknown>("admin_questions", orgId, {
    method: "PATCH",
    body: {
      question_ids: questionIds,
      status,
      ...(reason?.trim() ? { reason: reason.trim() } : {}),
    },
  });
}

export async function reauditSchoolQuestions(orgId: string, questionIds: string[]): Promise<unknown> {
  return callSchool<unknown>("quality_audit", orgId, { method: "POST", body: { question_ids: questionIds } });
}

/* ------------------------------- Catálogo ECO ------------------------------ */

export interface SchoolEcoDomain {
  id: string;
  code: string;
  name: string;
}

export interface SchoolEcoTask {
  id: string;
  domain_id: string | null;
  task_number: number;
  title: string;
}

export async function listSchoolEcoCatalog(): Promise<{ domains: SchoolEcoDomain[]; tasks: SchoolEcoTask[] }> {
  const [domains, tasks] = await Promise.all([
    supabase.from("eco_domains").select("id, code, name").order("sort_order"),
    supabase.from("eco_tasks").select("id, domain_id, task_number, title").order("sort_order"),
  ]);
  if (domains.error) throw new SchoolApiError(domains.error.message, null);
  if (tasks.error) throw new SchoolApiError(tasks.error.message, null);
  return { domains: domains.data ?? [], tasks: tasks.data ?? [] };
}
