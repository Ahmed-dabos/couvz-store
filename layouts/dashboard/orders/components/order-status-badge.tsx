import {
  ArrowTurnBackwardIcon,
  Cancel01Icon,
  CheckmarkBadge01Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  CreditCardIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { OrderStatus } from "@/db/types/enum.types";
import { cn } from "@/lib/utils";

const CONFIG: Record<
  OrderStatus,
  { label: string; icon: any; className: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock01Icon,
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  pending_payment: {
    label: "Pending Payment",
    icon: CreditCardIcon,
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  captured: {
    label: "Captured",
    icon: CheckmarkCircle01Icon,
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  completed: {
    label: "Completed",
    icon: CheckmarkBadge01Icon,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  canceled: {
    label: "Canceled",
    icon: Cancel01Icon,
    className: "bg-red-50 text-red-600 border-red-200",
  },
  refunded: {
    label: "Refunded",
    icon: ArrowTurnBackwardIcon,
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus | null }) {
  const config = CONFIG[status ?? "pending"];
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
