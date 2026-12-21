import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Info } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AdminShell, DataTable } from "@/components/admin/AdminShell";
import { AddSchoolAdminDialog } from "@/components/admin/schools/AddSchoolAdminDialog";
import { ChangePlanDialog } from "@/components/admin/schools/ChangePlanDialog";
import { EditSchoolDialog } from "@/components/admin/schools/EditSchoolDialog";
import { InviteLinkDialog } from "@/components/admin/schools/InviteLinkDialog";
import { MarkPaidDialog } from "@/components/admin/schools/MarkPaidDialog";
import { PaymentStatusBadge } from "@/components/admin/schools/PaymentStatusBadge";
import { RenewContractDialog } from "@/components/admin/schools/RenewContractDialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminEmail } from "@/hooks/useAdminEmail";
import {
  daysUntil,
  formatDayMonthYear,
  formatMoney,
  isExpiryCritical,
  orgStatusLabel,
} from "@/lib/schoolContract";
import { formatDateTime, schoolRoleLabel } from "@/lib/schoolFormat";
import { SCHOOL_DOMAIN_SUFFIX, subdomainLabel } from "@/lib/branding";
import { cn } from "@/lib/utils";
import {
  getAdminSchool,
  listAdminSchools,
  patchAdminSchool,
  type AdminSchoolContract,
  type SchoolAction,
  type SchoolActionResult,
} from "@/services/adminService";

export const Route = createFileRoute("/admin/escuelas/$orgId")({
  component: AdminSchoolDetailPage,
});

type OpenDialog = "renew" | "change_plan" | "edit" | "add_admin" | null;

interface PendingConfirm {
  action: Extract<SchoolAction, { action: "void" | "suspend" | "reactivate" }>;
  title: string;
  description: string;
  confirmLabel: string;
  success: string;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium">{children}</dd>
    </div>
  );
}

function ColorValue({ value }: { value: string | null | undefined }) {
  if (!value) return <>Por defecto</>;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-4 w-4 shrink-0 rounded-full border border-border" style={{ backgroundColor: value }} />
      <span className="font-mono uppercase">{value}</span>
    </span>
  );
}

function AdminSchoolDetailPage() {
  const { orgId } = Route.useParams();
  const email = useAdminEmail();
  const qc = useQueryClient();

  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [toPay, setToPay] = useState<AdminSchoolContract | null>(null);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const detail = useQuery({ queryKey: ["admin-school", orgId], queryFn: () => getAdminSchool(orgId) });
  const catalog = useQuery({ queryKey: ["admin-schools"], queryFn: listAdminSchools });
  const plans = catalog.data?.plans ?? [];

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-school", orgId] });
    void qc.invalidateQueries({ queryKey: ["admin-schools"] });
  };

  /** Cierra diálogos, refresca y muestra nota o enlace de invitación si el backend los devuelve. */
  const handleDone = (message: string) => (result: SchoolActionResult | null) => {
    setDialog(null);
    setToPay(null);
    if (!result) {
      toast.info("No hay cambios que guardar");
      return;
    }
    toast.success(message, {
      ...(result.existingUser ? { description: "Esta persona ya tenía cuenta y se le ha dado acceso." } : {}),
    });
    if (result.note) setNote(result.note);
    if (result.inviteLink) setInviteLink(result.inviteLink);
    refresh();
  };

  const confirmAction = useMutation({
    mutationFn: (pending: PendingConfirm) => patchAdminSchool(orgId, pending.action),
    onSuccess: (result, pending) => {
      setConfirm(null);
      toast.success(pending.success);
      if (result.note) setNote(result.note);
      refresh();
    },
    onError: (error) => {
      setConfirm(null);
      toast.error("No se ha podido completar la acción", { description: error.message });
    },
  });

  const org = detail.data?.organization ?? null;
  const contracts = detail.data?.contracts ?? [];
  const members = detail.data?.members ?? [];
  const planName = (code: string | null | undefined) =>
    code ? (plans.find((p) => p.code === code)?.name ?? code) : "—";
  const daysLeft = daysUntil(org?.license_expires_at);
  const critical = isExpiryCritical(daysLeft);
  const suspended = org?.status === "suspended";

  return (
    <AdminShell
      title={org?.name ?? "Escuela"}
      description="Detalle de la escuela"
      email={email}
      actions={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link to="/admin/escuelas">
            <ArrowLeft className="h-4 w-4" /> Escuelas
          </Link>
        </Button>
      }
    >
      {detail.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : detail.error || !org ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No se ha podido cargar la escuela</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            {detail.error ? detail.error.message : "La escuela no existe o no está disponible."}
            <Button size="sm" variant="outline" onClick={() => void detail.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          {note && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Nota</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center gap-3">
                {note}
                <Button size="sm" variant="outline" onClick={() => setNote(null)}>
                  Entendido
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <section className="rounded-lg border border-border bg-card p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Datos de la escuela</h2>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setDialog("renew")}>
                  Renovar
                </Button>
                <Button size="sm" variant="outline" onClick={() => setDialog("change_plan")}>
                  Cambiar de tramo
                </Button>
                <Button size="sm" variant="outline" onClick={() => setDialog("edit")}>
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setConfirm(
                      suspended
                        ? {
                            action: { action: "reactivate" },
                            title: `¿Reactivar ${org.name}?`,
                            description: "La escuela y sus alumnos recuperarán el acceso.",
                            confirmLabel: "Reactivar",
                            success: "Escuela reactivada",
                          }
                        : {
                            action: { action: "suspend" },
                            title: `¿Suspender ${org.name}?`,
                            description:
                              "La escuela y sus alumnos perderán el acceso hasta que la reactives.",
                            confirmLabel: "Suspender",
                            success: "Escuela suspendida",
                          },
                    )
                  }
                >
                  {suspended ? "Reactivar" : "Suspender"}
                </Button>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Field label="Identificador">{org.slug}</Field>
              <Field label="Estado">
                <span className={cn(org.status !== "active" && "text-destructive")}>{orgStatusLabel(org.status)}</span>
              </Field>
              <Field label="Email de contacto">{org.contact_email || "—"}</Field>
              <Field label="Tramo">{planName(org.school_plan_code)}</Field>
              <Field label="Periodo de contrato">
                {formatDayMonthYear(org.contract_starts_at)} → {formatDayMonthYear(org.license_expires_at)}
              </Field>
              <Field label="Vencimiento">
                <span className={cn(critical && "text-destructive")}>
                  {daysLeft === null
                    ? "—"
                    : daysLeft < 0
                      ? `Vencido hace ${Math.abs(daysLeft)} días`
                      : `Quedan ${daysLeft} días`}
                </span>
              </Field>
              <Field label="Plazas usadas / contratadas">
                {detail.data.seats_used} / {org.seats_limit ?? "—"}
              </Field>
              <Field label="Cuota de generación mensual">{org.monthly_generation_quota ?? "—"}</Field>
              <Field label="Cuota mensual de mejoras">{org.monthly_improve_quota ?? "La del tramo"}</Field>
              <Field label="Cuota mensual de importación">{org.monthly_import_quota ?? "La del tramo"}</Field>
            </dl>
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-1 text-sm font-semibold">Marca de la escuela</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Solo lectura: la escuela la cambia desde su panel. El subdominio se edita en «Editar».
            </p>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Field label="Logo">
                {org.logo_url ? (
                  <img
                    src={org.logo_url}
                    alt={`Logo de ${org.name}`}
                    className="h-10 max-w-32 rounded border border-border bg-white object-contain p-1"
                  />
                ) : (
                  "Sin logo"
                )}
              </Field>
              <Field label="Nombre visible">{org.display_name || "El de la escuela"}</Field>
              <Field label="Color principal">
                <ColorValue value={org.primary_color} />
              </Field>
              <Field label="Color de acento">
                <ColorValue value={org.accent_color} />
              </Field>
              <Field label="Subdominio">
                {org.subdomain ? `${subdomainLabel(org.subdomain)}${SCHOOL_DOMAIN_SUFFIX}` : "Sin subdominio"}
              </Field>
            </dl>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold">Contratos</h2>
            <DataTable
              empty={contracts.length === 0}
              head={
                <tr>
                  <th className="px-3 py-2">Periodo</th>
                  <th className="px-3 py-2">Tramo</th>
                  <th className="px-3 py-2">Alumnos</th>
                  <th className="px-3 py-2">Precio/alumno</th>
                  <th className="px-3 py-2">Total</th>
                  <th className="px-3 py-2">Estado de pago</th>
                  <th className="px-3 py-2">Ref. factura</th>
                  <th className="px-3 py-2 text-right">Acciones</th>
                </tr>
              }
            >
              {contracts.map((c) => (
                <tr key={c.id}>
                  <td className="whitespace-nowrap px-3 py-2">
                    {formatDayMonthYear(c.period_start)} → {formatDayMonthYear(c.period_end)}
                  </td>
                  <td className="px-3 py-2">{c.plan_name ?? planName(c.plan_code)}</td>
                  <td className="px-3 py-2 tabular-nums">{c.students_included ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    {formatMoney(c.price_per_student_cents, c.currency)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-medium tabular-nums">
                    {formatMoney(c.total_cents, c.currency)}
                  </td>
                  <td className="px-3 py-2">
                    <PaymentStatusBadge status={c.payment_status} />
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{c.invoice_ref || "—"}</td>
                  <td className="px-3 py-2 text-right">
                    {c.payment_status === "pending" && (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => setToPay(c)}>
                          Marcar como pagado
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setConfirm({
                              action: { action: "void", contract_id: c.id },
                              title: "¿Anular este contrato?",
                              description: `Se anulará el contrato del ${formatDayMonthYear(c.period_start)} al ${formatDayMonthYear(c.period_end)} por ${formatMoney(c.total_cents, c.currency)}.`,
                              confirmLabel: "Anular",
                              success: "Contrato anulado",
                            })
                          }
                        >
                          Anular
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </DataTable>
          </section>

          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Miembros ({members.length})</h2>
              <Button size="sm" variant="outline" onClick={() => setDialog("add_admin")}>
                Añadir administrador
              </Button>
            </div>
            <DataTable
              empty={members.length === 0}
              head={
                <tr>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Rol</th>
                  <th className="px-3 py-2">Último acceso</th>
                </tr>
              }
            >
              {members.map((m, i) => (
                <tr key={m.user_id ?? `${m.email ?? "miembro"}-${i}`}>
                  <td className="px-3 py-2">
                    <span className="break-all">{m.email ?? "—"}</span>
                    {m.pending_invite && (
                      <span className="ml-2 inline-flex whitespace-nowrap rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
                        Invitación pendiente
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">{schoolRoleLabel(m.role)}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {m.last_sign_in_at ? formatDateTime(m.last_sign_in_at) : "Nunca"}
                  </td>
                </tr>
              ))}
            </DataTable>
          </section>

          <RenewContractDialog
            open={dialog === "renew"}
            orgId={orgId}
            plans={plans}
            currentPlanCode={org.school_plan_code ?? null}
            onClose={() => setDialog(null)}
            onDone={handleDone("Contrato renovado")}
          />
          <ChangePlanDialog
            open={dialog === "change_plan"}
            orgId={orgId}
            plans={plans}
            currentPlanCode={org.school_plan_code ?? null}
            onClose={() => setDialog(null)}
            onDone={handleDone("Tramo actualizado")}
          />
          <EditSchoolDialog
            open={dialog === "edit"}
            organization={org}
            onClose={() => setDialog(null)}
            onDone={handleDone("Escuela actualizada")}
          />
          <AddSchoolAdminDialog
            open={dialog === "add_admin"}
            orgId={orgId}
            onClose={() => setDialog(null)}
            onDone={handleDone("Administrador añadido")}
          />
          <MarkPaidDialog
            contractId={toPay?.id ?? null}
            orgId={orgId}
            currentInvoiceRef={toPay?.invoice_ref ?? null}
            onClose={() => setToPay(null)}
            onDone={handleDone("Contrato marcado como pagado")}
          />
        </div>
      )}

      <InviteLinkDialog link={inviteLink} onClose={() => setInviteLink(null)} />

      <AlertDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && !confirmAction.isPending && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirm?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirmAction.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={confirmAction.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (confirm) confirmAction.mutate(confirm);
              }}
            >
              {confirmAction.isPending ? "Aplicando…" : confirm?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  );
}
