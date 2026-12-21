import { supabase } from "@/integrations/supabase/client";
import type { QuestionContent, QuestionOption } from "@/lib/questionContent";
import { isStaffRole, type SchoolStaffRole } from "@/lib/schoolAccess";
import type { ImportItem } from "@/lib/schoolImport";

/**
 * Capa de servicios del Panel de escuela (`/escuela/*`).
 * Llama a las Edge Functions con el JWT del usuario (lo adjunta el cliente de
 * Supabase) y envía siempre `org_id`. No usa las server functions de
 * `src/lib/admin*.functions.ts`, que exigen administrador de plataforma.
 */

export class SchoolApiError extends Error {
  status: number | null;
  /** Cuerpo JSON de la respuesta de error, si lo había (p. ej. `suggestion`). */
  details: Record<string, unknown> | null;
  constructor(message: string, status: number | null, details: Record<string, unknown> | null = null) {
    super(message);
    this.name = "SchoolApiError";
    this.status = status;
    this.details = details;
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

function parseDetails(text: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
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
    let details: Record<string, unknown> | null = null;
    const ctx = (error as { context?: unknown }).context;
    if (ctx instanceof Response) {
      status = ctx.status;
      try {
        const text = await ctx.text();
        message = extractMessage(text) ?? message;
        details = parseDetails(text);
      } catch {
        /* nos quedamos con el mensaje original */
      }
    }
    throw new SchoolApiError(message || "Error al contactar con el servidor", status, details);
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
  ai_quota: { improve_remaining_this_month: number | null; import_remaining_this_month: number | null };
  members: SchoolMember[];
}

export async function getSchoolOverview(orgId: string): Promise<SchoolOverview> {
  const payload = asRecord(await callSchool<unknown>("school_members", orgId));
  const seats = asRecord(payload["seats"]);
  const quota = asRecord(payload["generation_quota"]);
  const aiQuota = asRecord(payload["ai_quota"]);
  const members = Array.isArray(payload["members"]) ? (payload["members"] as SchoolMember[]) : [];
  const org = payload["organization"];
  return {
    organization: org && typeof org === "object" ? (org as Partial<SchoolOrganization>) : null,
    seats: { used: asNumber(seats["used"]) ?? 0, limit: asNumber(seats["limit"]) },
    generation_quota: {
      monthly: asNumber(quota["monthly"]),
      remaining_this_month: asNumber(quota["remaining_this_month"]),
    },
    ai_quota: {
      improve_remaining_this_month: asNumber(aiQuota["improve_remaining_this_month"]),
      import_remaining_this_month: asNumber(aiQuota["import_remaining_this_month"]),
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
  /** Última propuesta de mejora de la IA, si la hay. */
  improvement?: { status?: string | null } | null;
  /** Observaciones registradas al importar la pregunta. */
  import_concerns?: unknown;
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
  origin?: string | null;
  import_id?: string | null;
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
  params: {
    status: string;
    page: number;
    qualityStatus?: string | undefined;
    origin?: string | undefined;
    importId?: string | undefined;
  },
): Promise<SchoolQuestionPage> {
  const payload = await callSchool<unknown>("admin_questions", orgId, {
    query: {
      status: params.status,
      page: params.page,
      page_size: SCHOOL_PAGE_SIZE,
      quality_status: params.qualityStatus,
      origin: params.origin,
      import_id: params.importId,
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

/* --------------------------- Propuestas de mejora --------------------------- */

export type ImprovementStatus = "pending" | "no_changes" | "not_recoverable" | "failed";

export interface QuestionImprovement {
  status: string;
  issues: string[];
  difficulty_estimate: number | null;
  proposed: QuestionContent | null;
  proposed_scenario: string | null;
  error: string | null;
}

export interface ProposeResult {
  improvement: QuestionImprovement;
  original: QuestionContent;
  charged: boolean;
  improve_remaining: number | null;
}

export interface AcceptResult {
  quality_status: string | null;
  audit: { agrees?: boolean | null; ambiguous?: unknown; issues?: unknown } | null;
  findings: QualityFinding[];
  scenario_applied: boolean;
}

function asStrings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v) => v !== null && v !== undefined && v !== "").map((v) => String(v));
  if (typeof value === "string" && value.trim()) return [value];
  return [];
}

function asText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function asContent(value: unknown): QuestionContent | null {
  if (!value || typeof value !== "object") return null;
  const o = value as Record<string, unknown>;
  const options: QuestionOption[] = Array.isArray(o["options"])
    ? o["options"].map((raw, i) => {
        const opt = asRecord(raw);
        return { id: String(opt["id"] ?? String.fromCharCode(65 + i)), text: String(opt["text"] ?? "") };
      })
    : [];
  return {
    stem: typeof o["stem"] === "string" ? o["stem"] : "",
    options,
    correct_answer: asStrings(o["correct_answer"]),
    explanation: typeof o["explanation"] === "string" ? o["explanation"] : "",
  };
}

/** Propuestas de mejora que le quedan a la escuela este mes. */
export async function getImproveRemaining(orgId: string): Promise<number | null> {
  const payload = asRecord(await callSchool<unknown>("question_improve", orgId));
  return asNumber(payload["improve_remaining"]);
}

/**
 * Pide a la IA una propuesta de mejora (20-60 s). Si la pregunta ya tiene una
 * pendiente y no se fuerza, la devuelve sin coste.
 */
export async function proposeImprovement(
  orgId: string,
  input: { questionId: string; force?: boolean | undefined; instructions?: string | undefined },
): Promise<ProposeResult> {
  const payload = asRecord(
    await callSchool<unknown>("question_improve", orgId, {
      method: "POST",
      body: {
        action: "propose",
        question_id: input.questionId,
        ...(input.force ? { force: true } : {}),
        ...(input.instructions?.trim() ? { instructions: input.instructions.trim() } : {}),
      },
    }),
  );
  const imp = asRecord(payload["improvement"]);
  return {
    improvement: {
      status: typeof imp["status"] === "string" ? imp["status"] : "failed",
      issues: asStrings(imp["issues"]),
      difficulty_estimate: asNumber(imp["difficulty_estimate"]),
      proposed: asContent(imp["proposed"]),
      proposed_scenario: asText(imp["proposed_scenario"]),
      error: asText(imp["error"]),
    },
    original: asContent(payload["original"]) ?? { stem: "", options: [], correct_answer: [], explanation: "" },
    charged: payload["charged"] === true,
    improve_remaining: asNumber(payload["improve_remaining"]),
  };
}

/** Acepta la propuesta pendiente o guarda una versión editada (10-30 s: se vuelve a auditar). */
export async function acceptImprovement(
  orgId: string,
  questionId: string,
  edited?: QuestionContent | undefined,
): Promise<AcceptResult> {
  const payload = asRecord(
    await callSchool<unknown>("question_improve", orgId, {
      method: "POST",
      body: { action: "accept", question_id: questionId, ...(edited ? { edited } : {}) },
    }),
  );
  const audit = payload["audit"];
  return {
    quality_status: asText(payload["quality_status"]),
    audit: audit && typeof audit === "object" ? (audit as AcceptResult["audit"]) : null,
    findings: Array.isArray(payload["findings"]) ? (payload["findings"] as QualityFinding[]) : [],
    scenario_applied: payload["scenario_applied"] === true,
  };
}

export async function discardImprovement(orgId: string, questionId: string): Promise<void> {
  await callSchool<unknown>("question_improve", orgId, {
    method: "POST",
    body: { action: "discard", question_id: questionId },
  });
}

/* ---------------------------- Importación de banco -------------------------- */

export interface SchoolImportSummary {
  id: string;
  filename: string | null;
  received: number | null;
  inserted: number | null;
  skipped: number | null;
  status: string | null;
  created_at: string | null;
  finished_at: string | null;
}

export interface ImportSkip {
  row: number | null;
  reason: string;
}

export interface ImportWarning {
  row: number | null;
  concerns: string[];
}

export interface SchoolImportsResult {
  import_remaining: number | null;
  max_items_per_request: number | null;
  imports: SchoolImportSummary[];
}

export interface SchoolImportDetail {
  import: SchoolImportSummary;
  skipped: ImportSkip[];
  warnings: ImportWarning[];
  quality: { pending: number; passed: number; flagged: number; failed: number };
  total_questions: number | null;
}

export interface ImportBatchResult {
  import_id: string | null;
  received: number;
  inserted: number;
  skipped: ImportSkip[];
  warnings: ImportWarning[];
  import_remaining: number | null;
}

function toImportSummary(value: unknown): SchoolImportSummary {
  const o = asRecord(value);
  return {
    id: String(o["id"] ?? ""),
    filename: asText(o["filename"]),
    received: asNumber(o["received"]),
    inserted: asNumber(o["inserted"]),
    skipped: Array.isArray(o["skipped"]) ? o["skipped"].length : asNumber(o["skipped"]),
    status: asText(o["status"]),
    created_at: asText(o["created_at"]),
    finished_at: asText(o["finished_at"]),
  };
}

function toSkips(value: unknown): ImportSkip[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const o = asRecord(raw);
    return { row: asNumber(o["row"]), reason: typeof o["reason"] === "string" ? o["reason"] : "—" };
  });
}

function toWarnings(value: unknown): ImportWarning[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const o = asRecord(raw);
    return { row: asNumber(o["row"]), concerns: asStrings(o["concerns"]) };
  });
}

export async function listSchoolImports(orgId: string): Promise<SchoolImportsResult> {
  const payload = asRecord(await callSchool<unknown>("school_import", orgId));
  return {
    import_remaining: asNumber(payload["import_remaining"]),
    max_items_per_request: asNumber(payload["max_items_per_request"]),
    imports: Array.isArray(payload["imports"]) ? payload["imports"].map(toImportSummary) : [],
  };
}

export async function getSchoolImport(orgId: string, importId: string): Promise<SchoolImportDetail> {
  const payload = asRecord(await callSchool<unknown>("school_import", orgId, { query: { import_id: importId } }));
  const report = asRecord(asRecord(payload["import"])["report"]);
  const quality = asRecord(payload["quality"]);
  return {
    import: toImportSummary(payload["import"]),
    skipped: toSkips(report["skipped"]),
    warnings: toWarnings(report["warnings"]),
    quality: {
      pending: asNumber(quality["pending"]) ?? 0,
      passed: asNumber(quality["passed"]) ?? 0,
      flagged: asNumber(quality["flagged"]) ?? 0,
      failed: asNumber(quality["failed"]) ?? 0,
    },
    total_questions: asNumber(payload["total_questions"]),
  };
}

/** Envía un lote (máximo 25 preguntas; puede tardar hasta 60 s). */
export async function postSchoolImportBatch(
  orgId: string,
  input: { importId: string | null; filename: string; items: ImportItem[] },
): Promise<ImportBatchResult> {
  const payload = asRecord(
    await callSchool<unknown>("school_import", orgId, {
      method: "POST",
      body: {
        ...(input.importId ? { import_id: input.importId } : {}),
        filename: input.filename,
        items: input.items,
      },
    }),
  );
  return {
    import_id: asText(payload["import_id"]),
    received: asNumber(payload["received"]) ?? input.items.length,
    inserted: asNumber(payload["inserted"]) ?? 0,
    skipped: toSkips(payload["skipped"]),
    warnings: toWarnings(payload["warnings"]),
    import_remaining: asNumber(payload["import_remaining"]),
  };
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

/* ---------------------------------- Marca ---------------------------------- */

export interface SchoolBrandingSettings {
  org_id: string;
  name: string;
  slug: string;
  display_name: string | null;
  logo_url: string | null;
  primary_color: string | null;
  primary_foreground: string | null;
  accent_color: string | null;
  accent_foreground: string | null;
  updated_at: string | null;
  access_url: string | null;
  subdomain: string | null;
  subdomain_url: string | null;
  plan_allows_subdomain: boolean;
}

export type SchoolBrandingPatch =
  | { display_name?: string | null; primary_color?: string | null; accent_color?: string | null }
  | { reset: true }
  | { remove_logo: true };

function brandText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function toBrandingSettings(orgId: string, value: unknown): SchoolBrandingSettings {
  const outer = asRecord(value);
  const obj = asRecord(outer["branding"] ?? outer);
  return {
    org_id: brandText(obj["org_id"]) ?? orgId,
    name: brandText(obj["name"]) ?? "",
    slug: brandText(obj["slug"]) ?? "",
    display_name: brandText(obj["display_name"]),
    logo_url: brandText(obj["logo_url"]),
    primary_color: brandText(obj["primary_color"]),
    primary_foreground: brandText(obj["primary_foreground"]),
    accent_color: brandText(obj["accent_color"]),
    accent_foreground: brandText(obj["accent_foreground"]),
    updated_at: brandText(obj["updated_at"]),
    access_url: brandText(obj["access_url"]),
    subdomain: brandText(obj["subdomain"]),
    subdomain_url: brandText(obj["subdomain_url"]),
    plan_allows_subdomain: obj["plan_allows_subdomain"] === true,
  };
}

export async function getSchoolBranding(orgId: string): Promise<SchoolBrandingSettings> {
  return toBrandingSettings(orgId, await callSchool<unknown>("school_branding", orgId));
}

/** Guarda nombre visible y colores, vuelve a la marca por defecto o quita el logo. */
export async function patchSchoolBranding(orgId: string, patch: SchoolBrandingPatch): Promise<void> {
  await callSchool<unknown>("school_branding", orgId, { method: "PATCH", body: patch });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new SchoolApiError("No se ha podido leer el fichero.", null));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.readAsDataURL(file);
  });
}

/** Sube el logo de la escuela (PNG, JPEG o WebP, máximo 512 KB). */
export async function uploadSchoolLogo(orgId: string, file: File): Promise<void> {
  await callSchool<unknown>("school_branding", orgId, {
    method: "POST",
    body: { filename: file.name, content_type: file.type, data_base64: await fileToBase64(file) },
  });
}

/** Color alternativo que propone el backend cuando el principal no tiene contraste AA (422). */
export function brandingSuggestion(error: unknown): string | null {
  if (!(error instanceof SchoolApiError) || error.status !== 422) return null;
  const suggestion = error.details?.["suggestion"];
  return typeof suggestion === "string" && suggestion.trim() ? suggestion : null;
}
