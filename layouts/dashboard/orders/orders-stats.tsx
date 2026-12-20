import {
  CheckmarkCircle02Icon,
  Clock01Icon,
  CoinsSwapIcon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PriceFormatter } from "@/components/price-formatter";
import { getOrderStats } from "./orders.server";

interface StatCardProps {
  icon: IconSvgElement;
  iconBg: string;
  iconColor: string;
  label: string;
  value: React.ReactNode;
}

function StatCard({ icon, iconBg, iconColor, label, value }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-white p-4">
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
      >
        <HugeiconsIcon
          className={`size-5 ${iconColor}`}
          icon={icon}
          strokeWidth={1.75}
        />
      </span>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold leading-none tracking-tight">
          {value}
        </span>
      </div>
    </div>
  );
}

export async function OrderStats() {
  const stats = await getOrderStats();

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        icon={ShoppingBag02Icon}
        iconBg="bg-primary/8"
        iconColor="text-primary"
        label="Total Orders"
        value={stats.total.toLocaleString()}
      />
      <StatCard
        icon={CoinsSwapIcon}
        iconBg="bg-emerald-50"
        iconColor="text-emerald-600"
        label="Total Revenue"
        value={
          <PriceFormatter
            options={{ freeZeroLabel: false }}
            price={stats.revenue}
          />
        }
      />
      <StatCard
        icon={Clock01Icon}
        iconBg="bg-amber-50"
        iconColor="text-amber-500"
        label="Pending Payment"
        value={stats.pendingPayment.toLocaleString()}
      />
      <StatCard
        icon={CheckmarkCircle02Icon}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        label="Completed"
        value={stats.completed.toLocaleString()}
      />
    </div>
  );
}

export function OrderStatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          className="flex items-center gap-4 rounded-xl border bg-white p-4"
          key={i}
        >
          <div className="size-10 shrink-0 rounded-lg bg-neutral-100 animate-pulse" />
          <div className="flex flex-col gap-2 flex-1">
            <div className="h-3 w-20 rounded bg-neutral-100 animate-pulse" />
            <div className="h-5 w-14 rounded bg-neutral-100 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
