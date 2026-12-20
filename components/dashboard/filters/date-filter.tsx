"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  MultiplicationSignCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  endOfWeek as getEndOfWeek,
  startOfWeek as getStartOfWeek,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfToday,
  startOfWeek,
  subDays,
} from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function DateFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mode, setMode] = React.useState<"range" | "oneDay">("range");
  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [selectedRange, setSelectedRange] = React.useState<{
    from: Date | null;
    to?: Date | null;
  }>({
    from: null,
    to: null,
  });
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);

  const today = startOfToday();

  const updateSearchParams = (
    dates: { from: Date | null; to?: Date | null },
    newMode: "range" | "oneDay"
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", newMode);

    if (dates.from) {
      params.set("from", format(dates.from, "yyyy-MM-dd"));
    } else {
      params.delete("from");
    }

    if (newMode === "range" && dates.to) {
      params.set("to", format(dates.to, "yyyy-MM-dd"));
    } else {
      params.delete("to");
    }

    router.push(`?${params.toString()}`);
  };

  const handleQuickFilter = (
    filter: "today" | "yesterday" | "thisWeek" | "thisMonth"
  ) => {
    let newRange: { from: Date; to?: Date };
    let newMode = mode;

    switch (filter) {
      case "today":
        newRange = { from: today, to: mode === "range" ? today : undefined };
        break;
      case "yesterday": {
        const yesterday = subDays(today, 1);
        newRange = {
          from: yesterday,
          to: mode === "range" ? yesterday : undefined,
        };
        break;
      }
      case "thisWeek":
        newMode = "range";
        newRange = {
          from: getStartOfWeek(today, { weekStartsOn: 0 }),
          to: getEndOfWeek(today, { weekStartsOn: 0 }),
        };
        break;
      case "thisMonth":
        newMode = "range";
        newRange = {
          from: startOfMonth(today),
          to: endOfMonth(today),
        };
        break;
    }

    if (newMode !== mode) {
      setMode(newMode);
    }
    setSelectedRange(newRange);
    setCurrentMonth(newRange.from);
    updateSearchParams(newRange, newMode);
  };

  const handleDateClick = (date: Date) => {
    if (mode === "oneDay") {
      const newRange = { from: date };
      setSelectedRange(newRange);
      updateSearchParams(newRange, mode);
    } else if (
      !selectedRange.from ||
      (selectedRange.from && selectedRange.to)
    ) {
      // Range mode - Start new range
      setSelectedRange({ from: date });
    } else {
      // Range mode - Complete range
      const newRange =
        date < selectedRange.from
          ? { from: date, to: selectedRange.from }
          : { from: selectedRange.from, to: date };
      setSelectedRange(newRange);
      updateSearchParams(newRange, mode);
    }
  };

  const handleModeChange = (newMode: "range" | "oneDay") => {
    setMode(newMode);
    if (newMode === "oneDay") {
      setSelectedRange({ from: selectedRange.from });
    } else {
      setSelectedRange({ from: selectedRange.from, to: selectedRange.from });
    }
  };

  const isDateInRange = (date: Date) => {
    if (!selectedRange.from) return false;

    if (mode === "oneDay") {
      return isSameDay(date, selectedRange.from);
    }

    if (!(selectedRange.to || hoverDate))
      return isSameDay(date, selectedRange.from);

    const endDate = selectedRange.to || hoverDate;
    if (!endDate) return isSameDay(date, selectedRange.from);

    return date >= selectedRange.from && date <= endDate;
  };

  const isDateRangeStart = (date: Date) => {
    return selectedRange.from && isSameDay(date, selectedRange.from);
  };

  const isDateRangeEnd = (date: Date) => {
    if (mode === "oneDay") return false;
    const endDate =
      selectedRange.to ||
      (hoverDate && selectedRange.from && !selectedRange.to ? hoverDate : null);
    return endDate && isSameDay(date, endDate);
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const rows: React.ReactNode[] = [];
    let days: React.ReactNode[] = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const isCurrentMonth = isSameMonth(currentDay, currentMonth);
        const isInRange = isDateInRange(currentDay);
        const isStart = isDateRangeStart(currentDay);
        const isEnd = isDateRangeEnd(currentDay);

        days.push(
          <button
            className={cn(
              "h-9 w-9 text-sm font-normal transition-colors",
              !isCurrentMonth && "text-muted-foreground opacity-50",
              isInRange && "bg-primary/10",
              (isStart || isEnd) &&
                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              !(isInRange || isStart || isEnd) &&
                "hover:bg-accent hover:text-accent-foreground",
              isStart && "rounded-l-md",
              isEnd && "rounded-r-md",
              isStart && isEnd && "rounded-md"
            )}
            key={currentDay.toString()}
            onClick={() => handleDateClick(currentDay)}
            onMouseEnter={() =>
              mode === "range" &&
              selectedRange.from &&
              !selectedRange.to &&
              setHoverDate(currentDay)
            }
            onMouseLeave={() => setHoverDate(null)}
            type="button"
          >
            {format(currentDay, "d")}
          </button>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="flex gap-0" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }

    return rows;
  };

  const handleClear = () => {
    setSelectedRange({ from: null, to: null });
    setMode("range");
    setCurrentMonth(new Date());
    updateSearchParams({ from: null, to: null }, "range");
    router.push(`?${new URLSearchParams().toString()}`);
  };

  return (
    <Popover>
      <PopoverTrigger>
        <div
          className={cn(
            "flex items-center gap-2 bg-white rounded-md",
            selectedRange.from && "pe-4"
          )}
        >
          <Button
            className={cn(
              "size-10",
              !selectedRange.from && "text-muted-foreground"
            )}
            variant="outline"
          >
            <HugeiconsIcon
              className="h-5 w-5"
              icon={Calendar03Icon}
              strokeWidth={2}
            />
          </Button>
          {selectedRange.from && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">From</span>
              <span className="font-medium">
                {format(selectedRange.from, "dd/MM/yyyy")}
              </span>
              {mode === "range" && selectedRange.to && (
                <>
                  <span className="text-muted-foreground">|</span>
                  <span className="text-muted-foreground">To</span>
                  <span className="font-medium">
                    {format(selectedRange.to, "dd/MM/yyyy")}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <div className="p-4">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm font-medium shrink-0">Date Filters</span>
            <Tabs
              className="w-full"
              onValueChange={(v) => handleModeChange(v as "range" | "oneDay")}
              value={mode}
            >
              <TabsList className="w-full">
                <TabsTrigger className="" value="range">
                  Range
                </TabsTrigger>
                <TabsTrigger className="" value="oneDay">
                  One Day
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex gap-6">
            <div className="flex flex-col gap-2">
              <Button
                className="justify-start text-sm font-normal"
                onClick={() => handleQuickFilter("thisMonth")}
                size="sm"
                variant="ghost"
              >
                This Month
              </Button>
              <Button
                className="justify-start text-sm font-normal"
                onClick={() => handleQuickFilter("thisWeek")}
                size="sm"
                variant="ghost"
              >
                This Week
              </Button>
              <Button
                className="justify-start text-sm font-normal"
                onClick={() => handleQuickFilter("yesterday")}
                size="sm"
                variant="ghost"
              >
                Yesterday
              </Button>
              <Button
                className="justify-start text-sm font-normal"
                onClick={() => handleQuickFilter("today")}
                size="sm"
                variant="ghost"
              >
                Today
              </Button>
              <Button
                className="justify-start text-sm font-normal gap-1 mt-auto"
                onClick={() => handleClear()}
                size="sm"
                variant="ghost"
              >
                <HugeiconsIcon
                  className="h-4 w-4"
                  icon={MultiplicationSignCircleIcon}
                  strokeWidth={2}
                />
                Clear
              </Button>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <Button
                  className="h-7 w-7"
                  onClick={() => setCurrentMonth(addDays(currentMonth, -30))}
                  size="icon"
                  variant="ghost"
                >
                  <HugeiconsIcon
                    className="h-4 w-4"
                    icon={ArrowLeft01Icon}
                    strokeWidth={2}
                  />
                </Button>
                <span className="text-sm font-medium">
                  {format(currentMonth, "MMMM yyyy")}
                </span>
                <Button
                  className="h-7 w-7"
                  onClick={() => setCurrentMonth(addDays(currentMonth, 30))}
                  size="icon"
                  variant="ghost"
                >
                  <HugeiconsIcon
                    className="h-4 w-4"
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                  />
                </Button>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex gap-0 mb-2">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                    <div
                      className="h-9 w-9 text-xs font-medium text-muted-foreground flex items-center justify-center"
                      key={day}
                    >
                      {day}
                    </div>
                  ))}
                </div>
                {renderCalendar()}
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
