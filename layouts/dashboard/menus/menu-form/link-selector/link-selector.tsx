"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useClickAway } from "@/hooks/use-clickaway";
import { cn } from "@/lib/utils";
import { DrillView, ROOT_NAV, RootView } from "./link-selector.chunks";
import { getMenuLinkTargets } from "./link-selector.server";
import type { LinkTarget, LinkTargets, View } from "./link-selector.types";

const EMPTY_RESULTS: LinkTargets = {
  pages: [],
  products: [],
  collections: [],
  // blogs: [],
};
const GROUP_MAP: Record<string, keyof LinkTargets> = {
  pages: "pages",
  products: "products",
  collections: "collections",
  // blogs: "blogs",
};

interface LinkSelectorProps {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}

export function LinkSelector({
  value,
  onChange,
  disabled = false,
}: LinkSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<View>("root");
  const [drillSearch, setDrillSearch] = useState("");

  const dropdownRef = useClickAway<HTMLDivElement>(() => setIsOpen(false));

  const { data: results = EMPTY_RESULTS, isLoading } = useQuery({
    queryKey: ["menuLinkTargets"],
    queryFn: () => getMenuLinkTargets(),
    staleTime: 60 * 1000, // 1 minute
    enabled: isOpen || !!value,
  });

  // Reset drill state on close
  useEffect(() => {
    if (!isOpen) {
      setView("root");
      setDrillSearch("");
    }
  }, [isOpen]);

  const triggerLabel = useMemo(() => {
    if (!value) return "";
    const rootMatch = ROOT_NAV.find((n) => n.url === value);
    if (rootMatch) return rootMatch.labelKey;
    const allTargets: LinkTarget[] = [
      ...results.pages,
      ...results.products,
      ...results.collections,
      // ...results.blogs,
    ];
    return allTargets.find((i) => i.url === value)?.label ?? value;
  }, [value, results]);

  const drilledItems = useMemo((): LinkTarget[] => {
    const items = results[GROUP_MAP[view] ?? "pages"] ?? [];
    if (!drillSearch.trim()) return items;
    return items.filter((i) =>
      i.label.toLowerCase().includes(drillSearch.toLowerCase())
    );
  }, [view, results, drillSearch]);

  const handleSelect = (url: string) => {
    onChange(url);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const currentViewNav = ROOT_NAV.find((n) => n.view === view);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger */}
      <button
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-lg border border-input cursor-pointer bg-transparent px-3 py-2 text-sm",
          "disabled:cursor-not-allowed disabled:opacity-50",
          !triggerLabel && "text-muted-foreground"
        )}
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        type="button"
      >
        <span className="truncate ltr:text-left rtl:text-right flex-1">
          {triggerLabel || "Search for a page, product or collection"}
        </span>
        {value && (
          <button
            className="shrink-0 ltr:ml-2 rtl:mr-2 p-0.5 rounded hover:bg-gray-200 transition-colors"
            onClick={handleClear}
            tabIndex={-1}
            type="button"
          >
            <HugeiconsIcon
              className="size-4 text-gray-500"
              icon={Cancel01Icon}
              strokeWidth={2}
            />
          </button>
        )}
      </button>

      {/* Dropdown */}
      <div
        className={cn(
          "absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden transition-all duration-200",
          isOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none"
        )}
      >
        {view === "root" ? (
          <RootView
            isLoading={isLoading}
            onDrillIn={setView}
            onSelect={handleSelect}
            value={value}
          />
        ) : (
          <DrillView
            currentViewNav={currentViewNav}
            drillSearch={drillSearch}
            isLoading={isLoading}
            items={drilledItems}
            onBack={() => {
              setView("root");
              setDrillSearch("");
            }}
            onDrillSearch={setDrillSearch}
            onSelect={handleSelect}
            value={value}
          />
        )}
      </div>
    </div>
  );
}
