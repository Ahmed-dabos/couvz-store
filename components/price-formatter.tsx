"use client";

const DEFAULT_CURRENCY = "EGP";

export type PriceFormatterMode = "prefix" | "suffix";

export interface PriceFormatterOptions {
  freeZeroLabel?: boolean;
  mode?: PriceFormatterMode;
}

interface PriceFormatterProps {
  className?: string;
  /** Symbol or code: before the amount when `mode` is `prefix`, after when `mode` is `suffix`. */
  currency?: string;
  options?: PriceFormatterOptions;
  price: number | string;
}

export function PriceFormatter({
  price,
  className,
  currency,
  options,
}: PriceFormatterProps) {
  const mode = options?.mode ?? "suffix";
  const freeZeroLabel = options?.freeZeroLabel ?? true;

  const n = Number(price);
  const formattedPrice = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

  const children =
    freeZeroLabel && n === 0
      ? "Free"
      : mode === "prefix"
        ? `${DEFAULT_CURRENCY}${formattedPrice}`
        : `${formattedPrice} ${DEFAULT_CURRENCY}`;

  return <span className={className}>{children}</span>;
}
