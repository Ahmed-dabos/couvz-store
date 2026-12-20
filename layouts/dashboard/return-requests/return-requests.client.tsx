"use client";

import { Suspense, useState } from "react";
import { toast } from "sonner";
import { FacetedFilter } from "@/components/dashboard/filters/faceted-filter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateReturnRequestStatusAction } from "@/layouts/return-request/components/return-request.server";
import { formatLabel } from "@/lib/utils";

const STATUSES = [
  "pending",
  "approved",
  "rejected",
  "completed",
  "canceled",
] as const;
type Status = (typeof STATUSES)[number];

const STATUS_COLORS: Record<Status, string> = {
  pending: "text-amber-600",
  approved: "text-emerald-600",
  rejected: "text-red-600",
  completed: "text-blue-600",
  canceled: "text-neutral-500",
};

export function ReturnRequestStatusSelect({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: Status;
}) {
  const [value, setValue] = useState<Status>(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleChange = async (next: Status) => {
    const prev = value;
    setValue(next);
    setLoading(true);
    const res = await updateReturnRequestStatusAction(id, next);
    if (res.success) {
      toast.success("Status updated");
    } else {
      toast.error(res.error ?? "Failed to update status");
      setValue(prev);
    }
    setLoading(false);
  };

  return (
    <Select
      disabled={loading}
      onValueChange={(v) => handleChange(v as Status)}
      value={value}
    >
      <SelectTrigger className={`h-7 w-28 text-xs ${STATUS_COLORS[value]}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => (
          <SelectItem className="text-xs" key={s} value={s}>
            {formatLabel(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const statusOptions = STATUSES.map((s) => ({
  label: formatLabel(s),
  value: s,
}));

export function ReturnRequestsControls() {
  return (
    <div className="w-full py-4">
      <div className="flex w-full flex-wrap items-center gap-2">
        <Suspense>
          <FacetedFilter
            field="status"
            options={statusOptions}
            placeholder="Status"
          />
        </Suspense>
      </div>
    </div>
  );
}
