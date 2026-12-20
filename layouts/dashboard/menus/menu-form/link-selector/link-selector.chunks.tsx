"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { LinkTarget, View } from "./link-selector.types";

// ─── Root view ────────────────────────────────────────────────────────────────

interface RootNavItem {
  id: string;
  labelKey: string;
  url: string | null;
  view: View | null;
}

export const ROOT_NAV: RootNavItem[] = [
  { id: "home", labelKey: "home", url: "/", view: null },
  { id: "pages", labelKey: "Pages", url: null, view: "pages" },
  {
    id: "products",
    labelKey: "Products",
    url: "/shop",
    view: "products",
  },
  {
    id: "collections",
    labelKey: "Collections",
    url: "/collections",
    view: "collections",
  },
  { id: "blogs", labelKey: "Blogs", url: "/blog", view: "blogs" },
];

interface RootViewProps {
  isLoading: boolean;
  value: string;
  onSelect: (url: string) => void;
  onDrillIn: (view: View) => void;
}

export function RootView({
  isLoading,
  value,

  onSelect,
  onDrillIn,
}: RootViewProps) {
  return (
    <div className="p-2 space-y-0.5 max-h-72 overflow-y-auto">
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        ROOT_NAV.map((nav) => (
          <RootRow
            isSelected={value === nav.url}
            key={nav.id}
            label={nav.labelKey}
            onDrillIn={nav.view ? () => onDrillIn(nav.view!) : undefined}
            onSelect={
              nav.url
                ? () => onSelect(nav.url!)
                : nav.view
                  ? () => onDrillIn(nav.view!)
                  : undefined
            }
          />
        ))
      )}
    </div>
  );
}

interface RootRowProps {
  label: string;
  isSelected: boolean;
  onSelect?: () => void;
  onDrillIn?: () => void;
}

function RootRow({ label, isSelected, onSelect, onDrillIn }: RootRowProps) {
  return (
    <div
      className={cn(
        "flex items-center rounded transition-colors hover:bg-gray-100",
        isSelected && "bg-gray-50"
      )}
    >
      <button
        className={cn(
          "flex-1 px-3 py-2 text-sm ltr:text-left rtl:text-right",
          isSelected && "text-primary font-medium"
        )}
        onClick={onSelect}
        type="button"
      >
        {label}
      </button>
      <div className="flex items-center shrink-0 ltr:pr-2 rtl:pl-2 gap-1">
        {isSelected && (
          <HugeiconsIcon
            className="size-4 text-primary"
            icon={Tick02Icon}
            strokeWidth={2}
          />
        )}
        {onDrillIn && (
          <button
            className="p-1.5 rounded hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-700"
            onClick={(e) => {
              e.stopPropagation();
              onDrillIn();
            }}
            title={label}
            type="button"
          >
            <HugeiconsIcon
              className="size-4"
              icon={ArrowRight01Icon}
              strokeWidth={2}
            />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Drill view ───────────────────────────────────────────────────────────────

interface DrillViewProps {
  isLoading: boolean;
  value: string;
  items: LinkTarget[];
  drillSearch: string;
  currentViewNav?: RootNavItem;
  onDrillSearch: (q: string) => void;
  onBack: () => void;
  onSelect: (url: string) => void;
}

export function DrillView({
  isLoading,
  value,
  items,
  drillSearch,
  currentViewNav,
  onDrillSearch,
  onBack,
  onSelect,
}: DrillViewProps) {
  return (
    <div className="flex flex-col" style={{ maxHeight: "18rem" }}>
      {/* Sticky header */}
      <div className="sticky top-0 bg-white z-10 border-b border-gray-100 px-2 pt-2 pb-2 space-y-1.5">
        <button
          className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded transition-colors"
          onClick={onBack}
          type="button"
        >
          <HugeiconsIcon
            className="size-4 shrink-0"
            icon={ArrowLeft01Icon}
            strokeWidth={2}
          />
          <span className="font-medium">
            {currentViewNav ? currentViewNav.labelKey : ""}
          </span>
        </button>
        <Input
          autoFocus
          className="form-input"
          onChange={(e) => onDrillSearch(e.target.value)}
          placeholder="Search for a page, product or collection"
          type="text"
          value={drillSearch}
        />
      </div>

      {/* Items */}
      <div className="overflow-y-auto flex-1 p-2 space-y-0.5">
        {isLoading ? (
          <LoadingSkeleton />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No results found
          </p>
        ) : (
          items.map((item) => (
            <button
              className={cn(
                "flex items-center justify-between w-full px-3 py-2 text-sm rounded cursor-pointer hover:bg-gray-100 transition-colors ltr:text-left rtl:text-right",
                value === item.url && "bg-gray-50 text-primary font-medium"
              )}
              key={item.id}
              onClick={() => onSelect(item.url)}
              type="button"
            >
              <span className="truncate">{item.label}</span>
              {value === item.url && (
                <HugeiconsIcon
                  className="size-4 text-primary shrink-0 ltr:ml-2 rtl:mr-2"
                  icon={Tick02Icon}
                  strokeWidth={2}
                />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Shared ───────────────────────────────────────────────────────────────────

export function LoadingSkeleton() {
  return (
    <div className="p-2 space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton className="h-9 w-full rounded-lg" key={i} />
      ))}
    </div>
  );
}
