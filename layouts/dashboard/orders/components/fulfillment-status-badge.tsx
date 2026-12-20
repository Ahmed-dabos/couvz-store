import {
  ArrowTurnBackwardIcon,
  Cancel01Icon,
  Clock01Icon,
  DeliveryTruck01Icon,
  Home01Icon,
  PackageIcon,
  Settings01Icon,
  TaskDone01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { FulfillmentStatus } from "@/db/types/enum.types";
import { cn } from "@/lib/utils";

const CONFIG: Record<
  FulfillmentStatus,
  { label: string; icon: any; className: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock01Icon,
    className: "bg-neutral-100 text-neutral-600 border-neutral-200",
  },
  confirmed: {
    label: "Confirmed",
    icon: Tick02Icon,
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  processing: {
    label: "Processing",
    icon: Settings01Icon,
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  ready: {
    label: "Ready",
    icon: PackageIcon,
    className: "bg-violet-50 text-violet-700 border-violet-200",
  },
  shipped: {
    label: "Shipped",
    icon: DeliveryTruck01Icon,
    className: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  delivered: {
    label: "Delivered",
    icon: Home01Icon,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  canceled: {
    label: "Canceled",
    icon: Cancel01Icon,
    className: "bg-red-50 text-red-600 border-red-200",
  },
  returned: {
    label: "Returned",
    icon: ArrowTurnBackwardIcon,
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  fulfilled: {
    label: "Fulfilled",
    icon: TaskDone01Icon,
    className: "bg-green-50 text-green-700 border-green-200",
  },
};

export function FulfillmentStatusBadge({
  status,
}: {
  status: FulfillmentStatus;
}) {
  const config = CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        config.className
      )}
    >
      <HugeiconsIcon
        className="size-3 shrink-0"
        icon={config.icon}
        strokeWidth={2}
      />
      {config.label}
    </span>
  );
}
