"use client";

import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FulfillmentStatus, OrderStatus } from "@/db/types/enum.types";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { formatLabel } from "@/lib/utils";
import {
  updateFulfillmentStatusAction,
  updateOrderStatusAction,
} from "../orders.server";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "pending_payment",
  "captured",
  "completed",
  "canceled",
  "refunded",
];

const FULFILLMENT_STATUSES: FulfillmentStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "ready",
  "shipped",
  "delivered",
  "canceled",
  "returned",
  "fulfilled",
];

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState<OrderStatus>(currentStatus);
  const { openDialog } = useConfirmDialog();

  const handleChange = async (next: OrderStatus) => {
    openDialog({
      title: "Update Order Status",
      description: "Are you sure you want to update the order status?",
      variant: "warning",
      confirm: "Update Order Status",
      toastMessages: {
        loading: "Updating order status...",
        success: "Order status updated",
        error: "Failed to update order status",
      },
      onConfirm: async () => {
        setLoading(true);
        setValue(next);
        const res = await updateOrderStatusAction(orderId, next);
        if (res.success) {
          toast.success("Order status updated");
        } else {
          toast.error(res.error ?? "Failed to update status");
          setValue(currentStatus);
        }
        setLoading(false);
      },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Select
        disabled={loading}
        onValueChange={(v) => handleChange(v as OrderStatus)}
        value={value}
      >
        <SelectTrigger className="w-full">
          {loading ? (
            <HugeiconsIcon
              className="size-4 animate-spin"
              icon={Loading03Icon}
              strokeWidth={2}
            />
          ) : (
            <SelectValue />
          )}
        </SelectTrigger>
        <SelectContent>
          {ORDER_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {formatLabel(s)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const fulfillmentStockPosition = (s: FulfillmentStatus) =>
  s === "confirmed" ? -1 : 0;

export function FulfillmentStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: FulfillmentStatus;
}) {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState<FulfillmentStatus>(currentStatus);
  const { openDialog } = useConfirmDialog();

  const handleChange = async (next: FulfillmentStatus) => {
    const delta =
      fulfillmentStockPosition(next) - fulfillmentStockPosition(value);

    const stockTitle =
      delta === -1
        ? "This will deduct stock — confirm status change"
        : delta === 1
          ? "This will restore stock — confirm status change"
          : "Update Fulfillment Status";

    const stockDescription =
      delta === -1
        ? "Confirming this order will reduce inventory by the ordered quantities."
        : delta === 1
          ? "Marking this order as returned will add the ordered quantities back to inventory."
          : "Are you sure you want to update the fulfillment status?";

    openDialog({
      title: stockTitle,
      description: stockDescription,
      variant: "warning",
      confirm: "Confirm",
      toastMessages: {
        loading: "Updating fulfillment status...",
        success: "Fulfillment status updated",
        error: "Failed to update fulfillment status",
      },
      onConfirm: async () => {
        setLoading(true);
        const prev = value;
        setValue(next);
        const res = await updateFulfillmentStatusAction(orderId, next);
        if (res.success) {
          toast.success("Fulfillment status updated");
        } else {
          toast.error(res.error ?? "Failed to update fulfillment status");
          setValue(prev);
        }
        setLoading(false);
      },
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Select
        disabled={loading}
        onValueChange={(v) => handleChange(v as FulfillmentStatus)}
        value={value}
      >
        <SelectTrigger className="w-full">
          {loading ? (
            <HugeiconsIcon
              className="size-4 animate-spin"
              icon={Loading03Icon}
              strokeWidth={2}
            />
          ) : (
            <SelectValue />
          )}
        </SelectTrigger>
        <SelectContent>
          {FULFILLMENT_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {formatLabel(s)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
