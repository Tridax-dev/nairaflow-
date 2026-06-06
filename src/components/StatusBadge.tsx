import type { JobStatus } from "@/lib/types";

const STYLES: Record<JobStatus, string> = {
  AWAITING_PAYMENT: "bg-warning/10 text-warning-foreground ring-warning/30",
  OPEN: "bg-primary-soft text-primary ring-primary/30",
  IN_PROGRESS: "bg-blue-50 text-blue-700 ring-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  DISPUTED: "bg-amber-50 text-amber-700 ring-amber-200",
  REFUNDED: "bg-slate-100 text-slate-600 ring-slate-200",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200",
};

const LABELS: Record<JobStatus, string> = {
  AWAITING_PAYMENT: "Awaiting Payment",
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  DISPUTED: "Dispute Open",
  REFUNDED: "Refunded",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ring-1 ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  );
}
