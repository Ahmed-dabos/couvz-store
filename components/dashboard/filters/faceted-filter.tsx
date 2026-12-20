"use client";

import { FilterIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
}

interface FacetedFilterProps {
  className?: string;
  clearText?: string;
  defaultColor?: string;
  emptyText?: string;
  field: string;

  filterKey?: string;
  icon?: React.ReactNode;
  isSingle?: boolean;
  options: FilterOption[];
  placeholder?: string;
  searchPlaceholder?: string;
}

export function FacetedFilter({
  filterKey = "filters",
  field,
  options,
  placeholder = "Filter",
  searchPlaceholder = "Search...",
  clearText = "Clear filter",
  emptyText = "No results found",
  icon,
  isSingle = false,
}: FacetedFilterProps) {
  const { getParam, setParam, deleteParam } = useUrlParams();
  const currentFilter = getParam(`${filterKey}[${field}]`);

  const handleFilterClick = (value: string) => {
    searchFilters(value, field, filterKey, isSingle, setParam, currentFilter);
  };

  const selectedOptions = options.filter((opt) =>
    currentFilter.split(",").includes(opt.value)
  );

  return (
    <Popover>
      <PopoverTrigger>
        <Button className="h-8 border-dashed px-2.5" variant="outline">
          {icon || (
            <HugeiconsIcon
              className="h-4 w-4"
              icon={FilterIcon}
              strokeWidth={2}
            />
          )}
          {placeholder}
          <SelectedBadges selectedOptions={selectedOptions} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = currentFilter
                  .split(",")
                  .includes(option.value);

                return (
                  <CommandItem
                    className={cn(
                      "cursor-pointer",
                      isSelected ? "bg-gray-50 text-foreground" : ""
                    )}
                    key={option.value}
                    onSelect={() => handleFilterClick(option.value)}
                  >
                    <div
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-sm border border-gray-300 p-0.5",
                        isSelected ? "" : "opacity-50 [&_svg]:invisible"
                      )}
                    >
                      <HugeiconsIcon
                        className="size-3"
                        icon={Tick02Icon}
                        strokeWidth={2}
                      />
                    </div>
                    <span className="mr-2">{option.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            {currentFilter && (
              <CommandGroup>
                <CommandItem
                  className="justify-center text-center cursor-pointer"
                  onSelect={() =>
                    deleteParam(`${filterKey}[${field}]`, { isServer: true })
                  }
                >
                  {clearText}
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function SelectedBadges({
  selectedOptions,
}: {
  selectedOptions: FilterOption[];
}) {
  if (selectedOptions.length === 0) {
    return null;
  }

  if (selectedOptions.length < 3) {
    return selectedOptions.map((selectedOption) => (
      <div
        className="hidden space-x-1 lg:flex ms-1 ps-1 border-s"
        key={selectedOption.value}
      >
        <Badge
          className={cn(
            "rounded-sm px-1 font-normal",
            "bg-gray-100 text-gray-800"
          )}
          variant="secondary"
        >
          {selectedOption.label}
        </Badge>
      </div>
    ));
  }

  return (
    <div className="hidden space-x-1 lg:flex ms-1 ps-1 border-s">
      <Badge
        className={cn(
          "rounded-sm px-1 font-normal",
          "bg-gray-100 text-gray-800"
        )}
        variant="secondary"
      >
        {selectedOptions.length} selected
      </Badge>
    </div>
  );
}

export function searchFilters(
  value: string,
  field: string,
  filterKey: string,
  isSingle: boolean,
  setParam: (
    key: string,
    value: string,
    options?: { isServer?: boolean; decodeChars?: boolean }
  ) => void,
  currentFilter: string
) {
  const paramKey = `${filterKey}[${field}]`;

  if (isSingle) {
    setParam(paramKey, currentFilter === value ? "" : value, {
      isServer: true,
      decodeChars: true,
    });
    return;
  }

  const currentValues = currentFilter
    ? currentFilter.split(",").filter(Boolean)
    : [];

  const valueIndex = currentValues.indexOf(value);
  let newValues: string[];

  if (valueIndex === -1) {
    newValues = [...currentValues, value];
  } else {
    newValues = currentValues.filter((_, i) => i !== valueIndex);
  }

  setParam(paramKey, newValues.join(","), {
    isServer: true,
    decodeChars: true,
  });
}
