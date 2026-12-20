"use client";
import { X } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Table } from "@tanstack/react-table";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type DataTableBulkActionsProps<TData> = {
  table: Table<TData>;
  entityName: string;
  children: React.ReactNode;
};

/**
 * A modular toolbar for displaying bulk actions when table rows are selected.
 *
 * @template TData The type of data in the table.
 * @param {object} props The component props.
 * @param {Table<TData>} props.table The react-table instance.
 * @param {string} props.entityName The name of the entity being acted upon (e.g., "task", "user").
 * @param {React.ReactNode} props.children The action buttons to be rendered inside the toolbar.
 * @returns {React.ReactNode | null} The rendered component or null if no rows are selected.
 */
export function DataTableBulkActions<TData>({
  table,
  entityName,
  children,
}: DataTableBulkActionsProps<TData>): React.ReactNode | null {
  // const selectedRows = table.getFilteredSelectedRowModel().rows;

  const selectedRows = table.getState().rowSelection; // ✅ Get ALL selected IDs from rowSelection state (across all pages)
  const selectedCount = Object.keys(selectedRows).length; // ✅ Get the count of selected rows
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState("");

  // Announce selection changes to screen readers
  useEffect(() => {
    if (selectedCount && selectedCount > 0) {
      // ✅ Only announce if there are selected rows
      const message = `${selectedCount} ${entityName}${
        selectedCount > 1 ? "s" : ""
      } selected. Bulk actions toolbar is available.`;

      // Use queueMicrotask to defer state update and avoid cascading renders
      queueMicrotask(() => {
        setAnnouncement(message);
      });

      // Clear announcement after a delay
      const timer = setTimeout(() => setAnnouncement(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [selectedCount, entityName]);

  const handleClearSelection = () => {
    table.resetRowSelection();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const buttons = toolbarRef.current?.querySelectorAll("button");
    if (!buttons) return;

    const buttonsArray = Array.from(buttons);
    const currentIndex = buttonsArray.indexOf(
      document.activeElement as HTMLButtonElement
    );

    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % buttonsArray.length;
        buttonsArray[nextIndex]?.focus();
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const prevIndex =
          currentIndex === 0 ? buttonsArray.length - 1 : currentIndex - 1;
        buttonsArray[prevIndex]?.focus();
        break;
      }
      case "Home":
        event.preventDefault();
        buttonsArray[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        buttonsArray.at(-1)?.focus();
        break;
      case "Escape": {
        // Check if the Escape key came from a dropdown trigger or content
        // We can't check dropdown state because Radix UI closes it before our handler runs
        const target = event.target as HTMLElement;
        const activeElement = document.activeElement as HTMLElement;

        // Check if the event target or currently focused element is a dropdown trigger
        const isFromDropdownTrigger =
          target?.getAttribute("data-slot") === "dropdown-menu-trigger" ||
          activeElement?.getAttribute("data-slot") ===
            "dropdown-menu-trigger" ||
          target?.closest('[data-slot="dropdown-menu-trigger"]') ||
          activeElement?.closest('[data-slot="dropdown-menu-trigger"]');

        // Check if the focused element is inside dropdown content (which is portaled)
        const isFromDropdownContent =
          activeElement?.closest('[data-slot="dropdown-menu-content"]') ||
          target?.closest('[data-slot="dropdown-menu-content"]');

        if (isFromDropdownTrigger || isFromDropdownContent) {
          // Escape was meant for the dropdown - don't clear selection
          return;
        }

        // Escape was meant for the toolbar - clear selection
        event.preventDefault();
        handleClearSelection();
        break;
      }
      default:
        break;
    }
  };

  if (selectedCount === 0) {
    return null;
  }

  return createPortal(
    <>
      {/* Live region for screen reader announcements */}
      <div
        aria-atomic="true"
        aria-live="polite"
        className="sr-only"
        role="status"
      >
        {announcement}
      </div>

      <div
        aria-describedby="bulk-actions-description"
        aria-hidden
        aria-label={`Bulk actions for ${selectedCount} selected ${entityName}${selectedCount > 1 ? "s" : ""}`}
        className={cn(
          "fixed bottom-7 left-1/2 z-50 -translate-x-1/2 rounded-xl",
          "transition-all delay-100 duration-300 ease-out hover:scale-105",
          "focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-none"
        )}
        onKeyDown={handleKeyDown}
        ref={toolbarRef}
        role="toolbar"
        tabIndex={-1}
      >
        <div
          className={cn(
            "p-2 shadow-xl",
            "rounded-xl border",
            "bg-background/95 supports-backdrop-filter:bg-background/60 backdrop-blur-lg",
            "flex items-center gap-x-2"
          )}
        >
          <Tooltip>
            <TooltipTrigger>
              <Button
                aria-label="Clear selection"
                className="size-6 rounded-full"
                onClick={handleClearSelection}
                size="icon"
                title="Clear selection (Escape)"
                variant="outline"
              >
                <HugeiconsIcon icon={X} />
                <span className="sr-only">Clear selection</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Clear selection (Escape)</p>
            </TooltipContent>
          </Tooltip>

          <Separator
            aria-hidden="true"
            className="h-5"
            orientation="vertical"
          />

          <div
            className="flex items-center gap-x-1 text-sm"
            id="bulk-actions-description"
          >
            <Badge
              aria-label={`${selectedCount} selected`}
              className="min-w-8 rounded-lg"
              variant="default"
            >
              {selectedCount}
            </Badge>{" "}
            <span className="hidden sm:inline">
              {entityName}
              {selectedCount > 1 ? "s" : ""}
            </span>{" "}
            selected
          </div>

          <Separator
            aria-hidden="true"
            className="h-5"
            orientation="vertical"
          />

          {children}
        </div>
      </div>
    </>,
    document.body
  );
}
