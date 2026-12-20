"use client";

import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  onQuantityChange: (quantity: number) => void;
  disabled?: boolean;
  className?: string;
}

export function QuantitySelector({
  quantity,
  maxQuantity,
  onQuantityChange,
  disabled = false,
  className,
}: QuantitySelectorProps) {
  const handleDecrease = () => {
    if (quantity > 1 && !disabled) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxQuantity && !disabled) {
      onQuantityChange(quantity + 1);
    }
  };

  const canDecrease = quantity > 1 && !disabled;
  const canIncrease = quantity < maxQuantity && !disabled;

  return (
    <div
      className={cn(
        "flex h-9 flex-row items-center rounded-full border border-neutral-200 dark:border-neutral-700",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <Button
        aria-label="Decrease quantity"
        className={cn(
          "h-full min-w-[36px] max-w-[36px] flex-none items-center justify-center rounded-full p-2 transition-all duration-200 hover:border-neutral-800 hover:opacity-80",
          !canDecrease && "cursor-not-allowed opacity-50"
        )}
        disabled={!canDecrease}
        onClick={handleDecrease}
        size="sm"
        type="button"
        variant="ghost"
      >
        <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
      </Button>

      <div className="flex-1 text-center">
        <span className="text-sm font-medium">{quantity}</span>
      </div>

      <Button
        aria-label="Increase quantity"
        className={cn(
          "h-full min-w-[36px] max-w-[36px] flex-none items-center justify-center rounded-full p-2 transition-all duration-200 hover:border-neutral-800 hover:opacity-80",
          !canIncrease && "cursor-not-allowed opacity-50"
        )}
        disabled={!canIncrease}
        onClick={handleIncrease}
        size="sm"
        type="button"
        variant="ghost"
      >
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
      </Button>
    </div>
  );
}
