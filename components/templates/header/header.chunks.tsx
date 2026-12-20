"use client";

import {
  ArrowDown01Icon,
  Loading03Icon,
  Search01Icon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { searchProducts } from "@/actions/products.actions";
import type { NavigationItem } from "@/actions/site.actions";
import { PriceFormatter } from "@/components/price-formatter";
import { Command, CommandEmpty, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SheetClose } from "@/components/ui/sheet";
import { useCartModal } from "@/hooks/use-cart";
import { useDebounce } from "@/hooks/use-debounce";
import { cn, getPublicUrl } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";

// Constants
const LINK_CLASSES =
  "text-black! font-medium! text-base transition-colors capitalize";
const DROPDOWN_ITEM_CLASSES =
  "block px-3 py-2 whitespace-nowrap text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors";

export function CartLink() {
  const { cartLength } = useCart();
  const { onOpen: onOpenModal } = useCartModal();

  const handleClick = () => {
    onOpenModal();
  };

  return (
    <button
      aria-label="Shopping bag"
      className="relative flex items-center justify-center size-10 md:size-11 transition-colors"
      onClick={handleClick}
      title="cart"
      type="button"
    >
      <HugeiconsIcon icon={ShoppingBag02Icon} size={21} strokeWidth={1.5} />

      {cartLength > 0 && (
        <span className="absolute top-0 right-0 flex-center text-white bg-primary rounded-full size-5 text-xs">
          {cartLength}
        </span>
      )}
    </button>
  );
}

export const DesktopNavItem = ({ page }: { page: NavigationItem }) => {
  const activeClass = "text-foreground";
  const inactiveClass = "text-gray-400";

  if (page.hasDropdown) {
    return (
      <div className="relative group">
        <Link
          className={cn(LINK_CLASSES, "flex items-center gap-1")}
          href={page.url!}
          target={page.newTab ? "_blank" : undefined}
        >
          {page.name}
          <HugeiconsIcon
            className="size-3.5 transition-transform duration-200 group-hover:rotate-180"
            icon={ArrowDown01Icon}
            strokeWidth={2.5}
          />
        </Link>

        {/* invisible bridge keeps hover alive when moving into dropdown */}
        <div className="absolute top-full left-0 h-3 w-full" />

        <div
          className={cn(
            "absolute top-[calc(100%+0.75rem)] left-0 z-50 min-w-40",
            "opacity-0 -translate-y-1 pointer-events-none",
            "group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto",
            "transition-all duration-200 ease-out"
          )}
        >
          <ul className="bg-white dark:bg-popover rounded-xl shadow-lg ring-1 ring-black/8 dark:ring-white/10 p-1.5 space-y-0.5">
            {page.dropdownItems?.map((item: NavigationItem) => (
              <li key={item.url}>
                <Link
                  className={cn(DROPDOWN_ITEM_CLASSES, LINK_CLASSES)}
                  href={item.url}
                  target={item.newTab ? "_blank" : undefined}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <Link
      className={cn(LINK_CLASSES, page.isActive ? activeClass : inactiveClass)}
      href={page.url}
      target={page.newTab ? "_blank" : undefined}
    >
      {page.name}
    </Link>
  );
};

const MOBILE_ITEM_CLASSES =
  "border-b border-border py-3.5 px-1 text-start text-sm font-medium transition-colors";

function MobileNavItem({ page }: { page: NavigationItem }) {
  const [open, setOpen] = useState(false);

  if (page.hasDropdown && page.dropdownItems?.length) {
    return (
      <div className="border-b border-border">
        <button
          className="flex w-full items-center justify-between py-3.5 px-1 text-sm font-medium"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          {page.name}
          <HugeiconsIcon
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-200",
              open && "rotate-180"
            )}
            icon={ArrowDown01Icon}
            strokeWidth={2.5}
          />
        </button>

        <div
          className={cn(
            "overflow-hidden transition-all duration-200",
            open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <div className="flex flex-col pb-2 pl-3 gap-0.5">
            {page.dropdownItems.map((item) => (
              <SheetClose
                className="py-2.5 px-2 text-sm text-muted-foreground hover:text-foreground text-start rounded-md transition-colors"
                key={item.url}
                render={
                  <Link
                    href={item.url}
                    target={item.newTab ? "_blank" : undefined}
                  />
                }
              >
                {item.name}
              </SheetClose>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <SheetClose
      className={MOBILE_ITEM_CLASSES}
      render={
        <Link href={page.url} target={page.newTab ? "_blank" : undefined} />
      }
    >
      {page.name}
    </SheetClose>
  );
}

export const MobileNavigation = ({
  navigationPages,
}: {
  navigationPages: NavigationItem[];
}) => (
  <nav className="flex flex-col">
    {navigationPages.map((page) => (
      <MobileNavItem key={`${page.name}-${page.url}`} page={page} />
    ))}
  </nav>
);

export const DesktopNavigation = ({
  navigationPages,
}: {
  navigationPages: NavigationItem[];
}) => (
  <nav className="hidden lg:flex items-center gap-6">
    {navigationPages.map((page: NavigationItem) => (
      <DesktopNavItem key={`${page.name}-${page.url}`} page={page} />
    ))}
  </nav>
);

export function HeaderSearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["header-products-search", debouncedQuery],
    queryFn: async () => {
      if (debouncedQuery.length < 2) return [];
      const res = await searchProducts(debouncedQuery, 1, 10);
      return res || [];
    },
    enabled: debouncedQuery.length >= 2,
  });

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger>
        <button
          aria-label="Search Products"
          className="flex size-10 items-center justify-center transition-colors hover:text-foreground md:size-11"
          type="button"
        >
          <HugeiconsIcon icon={Search01Icon} size={21} strokeWidth={1.5} />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl p-0 shadow rounded-xl overflow-visible top-20 gap-0 translate-y-0">
        <div className="relative">
          <Input
            autoFocus
            className="w-full h-15 ltr:pl-11 rtl:pr-11 rounded-lg border border-border px-5 focus-visible:ring-0"
            onChange={(e) => setQuery(e.target.value)}
            placeholder={"Search"}
            ref={inputRef}
            // onKeyDown={handleKeyDown}
            type="search"
            value={query}
          />
          {isLoading ? (
            <HugeiconsIcon
              className="absolute animate-spin size-5 ltr:left-4 rtl:right-4 top-5.5 text-gray-500"
              icon={Loading03Icon}
              size={21}
              strokeWidth={1.5}
            />
          ) : (
            <HugeiconsIcon
              className="absolute size-5 ltr:left-4 rtl:right-4 top-5.5 text-gray-500"
              icon={Search01Icon}
              size={21}
              strokeWidth={1.5}
            />
          )}
        </div>
        <Command className="w-full bg-transparent">
          <CommandList className="max-h-96 overflow-y-auto">
            {isLoading && (
              <div className="py-4 text-center text-muted-foreground">
                Searching...
              </div>
            )}
            {!isLoading &&
              debouncedQuery.length >= 2 &&
              results.length === 0 && (
                <CommandEmpty>No results found</CommandEmpty>
              )}
            {results.map((product) => (
              <Link
                className="flex items-center gap-4 px-3 py-3 border-b last:border-b-0 hover:bg-gray-100 transition"
                href={`/product/${product.slug}`}
                key={product.id}
                onClick={() => setOpen(false)}
                prefetch={true}
              >
                <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {product.images && product.images[0] ? (
                    <Image
                      alt={product.name}
                      className="object-cover w-14 h-14"
                      height={56}
                      src={getPublicUrl(product.images[0], "studio")}
                      width={56}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-medium text-base text-foreground truncate max-w-xs">
                    {product.name}
                  </span>

                  <span className="text-sm">
                    <PriceFormatter price={Number(product.price)} />
                  </span>
                </div>
              </Link>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
