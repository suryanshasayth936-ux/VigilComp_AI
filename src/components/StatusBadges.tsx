import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  ShieldAlert,
} from "lucide-react";
import type { ControlSeverity, ControlStatus, PolicyStatus } from "@/lib/types";

export function ControlStatusBadge({ status }: { status: ControlStatus }) {
  const map: Record<
    ControlStatus,
    { label: string; classes: string; Icon: typeof CheckCircle2 }
  > = {
    compliant: {
      label: "Compliant",
      classes:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      Icon: CheckCircle2,
    },
    in_progress: {
      label: "In Progress",
      classes:
        "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
      Icon: Clock3,
    },
    at_risk: {
      label: "At Risk",
      classes:
        "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
      Icon: AlertTriangle,
    },
    failing: {
      label: "Failing",
      classes:
        "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
      Icon: AlertCircle,
    },
  };

  const { label, classes, Icon } = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ControlSeverity }) {
  const map: Record<ControlSeverity, { label: string; classes: string }> = {
    critical: {
      label: "Critical",
      classes: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    },
    high: {
      label: "High",
      classes:
        "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30",
    },
    medium: {
      label: "Medium",
      classes:
        "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
    },
    low: {
      label: "Low",
      classes:
        "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
    },
  };

  const { label, classes } = map[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function PolicyStatusBadge({ status }: { status: PolicyStatus }) {
  const map: Record<PolicyStatus, { label: string; classes: string }> = {
    approved: {
      label: "Approved",
      classes:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    in_review: {
      label: "In Review",
      classes:
        "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
    },
    draft: {
      label: "Draft",
      classes:
        "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
    },
  };

  const { label, classes } = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}
    >
      {label}
    </span>
  );
}
