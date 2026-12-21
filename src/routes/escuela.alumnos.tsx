import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Copy, Loader2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DataTable } from "@/components/admin/AdminShell";
import { SCHOOL_CARD } from "@/components/school/SchoolCard";
import { SchoolEmptyState } from "@/components/school/SchoolEmptyState";
import { SchoolShell } from "@/components/school/SchoolShell";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSchool } from "@/hooks/useSchool";
import { formatDate, formatDateTime, schoolRoleLabel } from "@/lib/schoolFormat";
import {
  addSchoolMember,
  getSchoolOverview,
  removeSchoolMember,
  schoolErrorMessage,
  type SchoolMember,
} from "@/services/schoolService";

export const Route = createFileRoute("/escuela/alumnos")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Alumnos y equipo · Panel de escuela" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Gestiona los alumnos y revisores de tu escuela." },
      { property: "og:title", content: "Alumnos y equipo · Panel de escuela" },
      { property: "og:description", content: "Gestiona los alumnos y revisores de tu escuela." },
    ],
  }),
  component: SchoolMembersPage,
});

type NewRole = "student" | "school_reviewer";

function SchoolMembersPage() {
  const { current } = useSchool();
  const orgId = current.org_id;
  const qc = useQueryClient();

  const [addOpen, setAddOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<NewRole>("student");
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [toRemove, setToRemove] = useState<SchoolMember | null>(null);

  const overview = useQuery({ queryKey: ["school-overview", orgId], queryFn: () => getSchoolOverview(orgId) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["school-overview", orgId] });

  const add = useMutation({
    mutationFn: () => addSchoolMember(orgId, { email: email.trim().toLowerCase(), role }),
    onSuccess: (result) => {
      setAddOpen(false);
      setEmail("");
      setRole("student");
      if (result.existing_user) {
        toast.success("Acceso concedido", {
          description: "Esta persona ya tenía cuenta y se le ha dado acceso a la escuela.",
        });
      } else if (!result.invite_link) {
        toast.success("Miembro añadido");
      }
      if (result.invite_link) setInviteLink(result.invite_link);
      void refresh();
    },
  });

  const remove = useMutation({
    mutationFn: (userId: string) => removeSchoolMember(orgId, userId),
    onSuccess: () => {
      toast.success("Miembro dado de baja");
      setToRemove(null);
      void refresh();
    },
    onError: (error) => {
      toast.error("No se ha podido dar de baja", { description: schoolErrorMessage(error) });
      setToRemove(null);
    },
  });

  const copyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se ha podido copiar. Selecciona el enlace y cópialo manualmente.");
    }
  };

  const seats = overview.data?.seats;
  const members = overview.data?.members ?? [];
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <SchoolShell
      title="Alumnos y equipo"
      description="Gestiona quién tiene acceso a tu escuela"
      actions={
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => {
            add.reset();
            setAddOpen(true);
          }}
        >
          <UserPlus className="h-4 w-4" /> Añadir
        </Button>
      }
    >
      <div className="space-y-6">
        <div className={SCHOOL_CARD}>
          {overview.isPending ? (
            <Skeleton className="h-5 w-72 max-w-full" />
          ) : (
            <p className="text-sm font-semibold">
              Plazas usadas este año de contrato: {seats?.used ?? "—"} de {seats?.limit ?? "—"}.
            </p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            Cada alta consume una plaza durante todo el año de contrato, aunque después se dé de baja al alumno.
          </p>
        </div>

        {overview.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : overview.error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No se ha podido cargar el equipo</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              {schoolErrorMessage(overview.error)}
              <Button size="sm" variant="outline" onClick={() => void overview.refetch()}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          members.length === 0 ? (
            <SchoolEmptyState
              icon={Users}
              title="Todavía no hay alumnos ni revisores"
              hint="Da de alta a tu primer alumno con el botón de arriba."
            />
          ) : (
          <DataTable
            head={
              <tr>
                <th className="px-3 py-2">Correo</th>
                <th className="px-3 py-2">Rol</th>
                <th className="px-3 py-2">Alta</th>
                <th className="px-3 py-2">Último acceso</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            }
          >
            {members.map((m) => (
              <tr key={m.user_id}>
                <td className="px-3 py-2">
                  <span className="break-all">{m.email ?? "—"}</span>
                  {m.pending_invite && (
                    <span className="ml-2 inline-flex whitespace-nowrap rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
                      Invitación pendiente
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2">{schoolRoleLabel(m.role)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{formatDate(m.created_at)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {m.last_sign_in_at ? formatDateTime(m.last_sign_in_at) : "Nunca"}
                </td>
                <td className="px-3 py-2 text-right">
                  <Button size="sm" variant="outline" onClick={() => setToRemove(m)}>
                    Dar de baja
                  </Button>
                </td>
              </tr>
            ))}
          </DataTable>
          )
        )}
      </div>

      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          if (!add.isPending) setAddOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Añadir a la escuela</DialogTitle>
            <DialogDescription>Indica el correo y el rol que tendrá en tu escuela.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (emailValid && !add.isPending) add.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="school-member-email">Correo electrónico</Label>
              <Input
                id="school-member-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@ejemplo.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="school-member-role">Rol</Label>
              <Select value={role} onValueChange={(v) => setRole(v as NewRole)}>
                <SelectTrigger id="school-member-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Alumno</SelectItem>
                  <SelectItem value="school_reviewer">Revisor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {add.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No se ha podido añadir</AlertTitle>
                <AlertDescription>{schoolErrorMessage(add.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" disabled={add.isPending} onClick={() => setAddOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!emailValid || add.isPending}>
                {add.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Añadir
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(inviteLink)} onOpenChange={(open) => !open && setInviteLink(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enlace de invitación</DialogTitle>
            <DialogDescription>Envía este enlace al alumno para que active su cuenta.</DialogDescription>
          </DialogHeader>
          <Input readOnly value={inviteLink ?? ""} onFocus={(e) => e.currentTarget.select()} aria-label="Enlace de invitación" />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setInviteLink(null)}>
              Cerrar
            </Button>
            <Button className="gap-1.5" onClick={() => void copyLink()}>
              <Copy className="h-4 w-4" /> Copiar enlace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(toRemove)} onOpenChange={(open) => !open && !remove.isPending && setToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Dar de baja a {toRemove?.email ?? "este miembro"}?</AlertDialogTitle>
            <AlertDialogDescription>
              Perderá el acceso a tu escuela. Su plaza seguirá contando como usada durante el año de contrato.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (toRemove) remove.mutate(toRemove.user_id);
              }}
            >
              {remove.isPending ? "Dando de baja…" : "Dar de baja"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SchoolShell>
  );
}
