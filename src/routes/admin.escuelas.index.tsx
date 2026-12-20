import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminShell, DataTable } from "@/components/admin/AdminShell";
import { InviteLinkDialog } from "@/components/admin/schools/InviteLinkDialog";
import { NewSchoolDialog } from "@/components/admin/schools/NewSchoolDialog";
import { PaymentStatusBadge } from "@/components/admin/schools/PaymentStatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminEmail } from "@/hooks/useAdminEmail";
import {
  daysUntil,
  formatDayMonthYear,
  formatMoney,
  isExpiryCritical,
  orgStatusLabel,
  summarizeSchools,
} from "@/lib/schoolContract";
import { cn } from "@/lib/utils";
import { listAdminSchools, type AdminSchoolRow } from "@/services/adminService";

export const Route = createFileRoute("/admin/escuelas/")({
  component: AdminSchoolsPage,
});

function moneyLines(byCurrency: Record<string, number>): string[] {
  const currencies = Array.from(new Set(["EUR", "USD", ...Object.keys(byCurrency)]));
  return currencies.map((c) => formatMoney(byCurrency[c] ?? 0, c));
}

function KpiCard({ label, lines, hint, loading }: { label: string; lines: string[]; hint?: string; loading: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-7 w-24" />
      ) : (
        <div className="mt-1 space-y-0.5">
          {lines.map((line) => (
            <p key={line} className={cn("font-semibold tabular-nums", lines.length > 1 ? "text-lg" : "text-2xl")}>
              {line}
            </p>
          ))}
        </div>
      )}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function expiryText(daysLeft: number | null): string {
  if (daysLeft === null) return "";
  if (daysLeft < 0) return `Vencido hace ${Math.abs(daysLeft)} ${Math.abs(daysLeft) === 1 ? "día" : "días"}`;
  if (daysLeft === 0) return "Vence hoy";
  return `Quedan ${daysLeft} ${daysLeft === 1 ? "día" : "días"}`;
}

function SchoolRow({ school }: { school: AdminSchoolRow }) {
  const navigate = useNavigate();
  const daysLeft = school.days_left ?? daysUntil(school.license_expires_at);
  const critical = isExpiryCritical(daysLeft);

  return (
    <tr
      className="cursor-pointer hover:bg-muted/50"
      onClick={() => void navigate({ to: "/admin/escuelas/$orgId", params: { orgId: school.org_id } })}
    >
      <td className="px-3 py-2">
        <Link
          to="/admin/escuelas/$orgId"
          params={{ orgId: school.org_id }}
          className="font-medium text-foreground hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {school.name}
        </Link>
        <p className="text-xs text-muted-foreground">
          {school.slug}
          {school.status !== "active" && ` · ${orgStatusLabel(school.status)}`}
        </p>
      </td>
      <td className="px-3 py-2">
        {school.plan_name ?? school.plan_code ?? "—"}
        {school.region && <p className="text-xs text-muted-foreground">{school.region}</p>}
      </td>
      <td className="whitespace-nowrap px-3 py-2 tabular-nums">
        {school.seats_used ?? 0} / {school.seats_limit ?? "—"}
      </td>
      <td className="whitespace-nowrap px-3 py-2 tabular-nums">
        {school.generation_used_month ?? 0} / {school.monthly_generation_quota ?? "—"}
      </td>
      <td className="whitespace-nowrap px-3 py-2">
        <span className={cn(critical && "font-semibold text-destructive")}>
          {formatDayMonthYear(school.license_expires_at)}
        </span>
        <p className={cn("text-xs", critical ? "font-medium text-destructive" : "text-muted-foreground")}>
          {expiryText(daysLeft)}
        </p>
      </td>
      <td className="whitespace-nowrap px-3 py-2">
        <span className="mr-2 tabular-nums">
          {formatMoney(school.last_contract_total_cents, school.last_contract_currency)}
        </span>
        <PaymentStatusBadge status={school.last_contract_payment_status} />
      </td>
    </tr>
  );
}

function AdminSchoolsPage() {
  const email = useAdminEmail();
  const qc = useQueryClient();
  const [newOpen, setNewOpen] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const list = useQuery({ queryKey: ["admin-schools"], queryFn: listAdminSchools });
  const schools = list.data?.schools ?? [];
  const kpis = summarizeSchools(schools);

  return (
    <AdminShell
      title="Escuelas"
      description="Contratos, plazas y cobros de las escuelas de formación"
      email={email}
      actions={
        <Button size="sm" className="gap-1.5" disabled={!list.data} onClick={() => setNewOpen(true)}>
          <Plus className="h-4 w-4" /> Nueva escuela
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard label="Escuelas activas" lines={[String(kpis.activeSchools)]} loading={list.isPending} />
          <KpiCard label="Alumnos dados de alta" lines={[String(kpis.students)]} loading={list.isPending} />
          <KpiCard
            label="Pendiente de cobro"
            lines={moneyLines(kpis.pendingByCurrency)}
            loading={list.isPending}
          />
          <KpiCard
            label="Ingreso contratado (12 meses)"
            lines={moneyLines(kpis.paidLast12MonthsByCurrency)}
            hint="Contratos pagados"
            loading={list.isPending}
          />
        </div>

        {list.isPending ? (
          <Skeleton className="h-48 w-full" />
        ) : list.error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No se han podido cargar las escuelas</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              {list.error.message}
              <Button size="sm" variant="outline" onClick={() => void list.refetch()}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <DataTable
            empty={schools.length === 0}
            head={
              <tr>
                <th className="px-3 py-2">Escuela</th>
                <th className="px-3 py-2">Tramo</th>
                <th className="px-3 py-2">Plazas</th>
                <th className="px-3 py-2">Generación del mes</th>
                <th className="px-3 py-2">Vencimiento</th>
                <th className="px-3 py-2">Último contrato</th>
              </tr>
            }
          >
            {schools.map((s) => (
              <SchoolRow key={s.org_id} school={s} />
            ))}
          </DataTable>
        )}
      </div>

      <NewSchoolDialog
        open={newOpen}
        plans={list.data?.plans ?? []}
        onOpenChange={setNewOpen}
        onCreated={(result, name) => {
          setNewOpen(false);
          toast.success(`Escuela «${name}» creada`, {
            ...(result.existingUser
              ? { description: "El administrador ya tenía cuenta y se le ha dado acceso." }
              : {}),
          });
          if (result.inviteLink) setInviteLink(result.inviteLink);
          void qc.invalidateQueries({ queryKey: ["admin-schools"] });
        }}
      />
      <InviteLinkDialog link={inviteLink} onClose={() => setInviteLink(null)} />
    </AdminShell>
  );
}
