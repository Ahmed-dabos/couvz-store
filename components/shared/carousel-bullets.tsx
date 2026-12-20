"use client";

import { cn } from "@/lib/utils";

export type CarouselBulletsProps = {
  count: number;
  current: number;
  onSelect: (index: number) => void;
  itemKeys?: readonly string[];
  listLabel?: string;
  classNames?: {
    root?: string;
    active?: string;
    inactive?: string;
  };
};

export function CarouselBullets({
  count,
  current,
  onSelect,
  itemKeys,
  listLabel = "Slides",
  classNames,
}: CarouselBulletsProps) {
  return (
    <div
      aria-label={listLabel}
      className={cn("flex justify-center gap-3", classNames?.root)}
      role="tablist"
    >
      {Array.from({ length: count }, (_, index) => (
        <button
          aria-label={`Go to slide ${index + 1}`}
          aria-selected={current === index}
          className={cn(
            "size-2.5 cursor-pointer rounded-full transition-all duration-300",
            current === index
              ? cn(
                  "bg-brand-gold outline-brand-gold outline-1 outline-offset-3",
                  classNames?.active
                )
              : cn(" bg-white/50 hover:bg-white/70", classNames?.inactive)
          )}
          key={itemKeys?.[index] ?? `${listLabel}-${index}`}
          onClick={() => onSelect(index)}
          role="tab"
          type="button"
        />
      ))}
    </div>
  );
}
