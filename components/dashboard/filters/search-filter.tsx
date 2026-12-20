"use client";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDebounce } from "@/hooks/use-debounce";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";

export function SearchFilter({
  placeholder = "Search...",
  isServer = true,
  className,
}: {
  placeholder?: string;
  isServer?: boolean;
  className?: string;
}) {
  const { getParam, deleteParam, setParams } = useUrlParams();

  const searchValue = getParam("q");
  const [value, setValue] = useState(searchValue || "");

  const deboundedValue = useDebounce(value, 200);

  useEffect(() => {
    if (deboundedValue === searchValue) {
      return;
    }

    if (deboundedValue) {
      setParams({ q: deboundedValue, page: "" }, { isServer, scroll: false });
    } else {
      deleteParam("q", { isServer, scroll: false });
    }
  }, [deboundedValue, searchValue, isServer, deleteParam, setParams]);

  return (
    <InputGroup className={cn("h-9", className)}>
      <InputGroupInput
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        value={value}
      />
      <InputGroupAddon>
        <HugeiconsIcon className="size-4" icon={Search01Icon} strokeWidth={2} />
      </InputGroupAddon>
    </InputGroup>
  );
}
