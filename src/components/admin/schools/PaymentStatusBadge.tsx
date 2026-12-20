import { paymentStatusLabel } from "@/lib/schoolContract";
import { cn } from "@/lib/utils";

/** «Pendiente» en ámbar, «Pagado» en verde y «Anulado» en gris. */
export function PaymentStatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="text-xs text-muted-foreground">—</span>;
  const tone =
    status === "pending"
      ? "bg-warning-soft text-accent-foreground"
      : status === "paid"
        ? "bg-success-soft text-success"
        : "bg-muted text-muted-foreground";
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", tone)}>
      {paymentStatusLabel(status)}
    </span>
  );
}
