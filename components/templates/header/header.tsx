import { Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { getHeaderMenus } from "@/actions/site.actions";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  CartLink,
  DesktopNavigation,
  HeaderSearchDialog,
  MobileNavigation,
} from "./header.chunks";

export async function Header() {
  const navigationItems = await getHeaderMenus();
  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="container">
        <div className="relative flex h-14 items-center justify-between gap-3 md:h-16 md:gap-6">
          {/* Left: mobile menu + logo */}
          <div className="flex items-center gap-2 md:gap-4">
            <Sheet>
              <SheetTrigger className="flex items-center justify-center text-foreground/80 transition-colors md:hidden -ms-1 size-10 hover:text-foreground">
                <HugeiconsIcon icon={Menu01Icon} size={22} strokeWidth={1.8} />
              </SheetTrigger>
              <SheetContent
                className="w-72 bg-white p-5 sm:w-80 sm:p-6"
                side="left"
              >
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="mb-6 mt-1">
                  <Link className="select-none" href="/">
                    <span className="font-overpass text-xl font-medium uppercase tracking-tight">
                      COUVZ
                    </span>
                  </Link>
                </div>
                <MobileNavigation navigationPages={navigationItems} />
              </SheetContent>
            </Sheet>
            <Link className="hidden lg:block select-none shrink-0" href="/">
              <span className="font-overpass text-xl font-bold uppercase tracking-tight md:text-4xl">
                COUVZ
              </span>
            </Link>
          </div>

          <Link className="block lg:hidden select-none shrink-0" href="/">
            <span className="font-overpass text-xl font-bold uppercase tracking-tight md:text-4xl">
              COUVZ
            </span>
          </Link>

          {/* Center: desktop nav */}
          <nav
            aria-label="Main navigation"
            className="flex-1 hidden md:flex md:items-center justify-center md:gap-8 lg:gap-10"
          >
            <DesktopNavigation navigationPages={navigationItems} />
          </nav>

          {/* Right: bag → search → user */}
          <div className="relative z-10 flex shrink-0 items-center gap-0.5 sm:gap-1">
            <CartLink />
            <HeaderSearchDialog />
            {/* <Link
              aria-label="Account"
              className="flex size-10 items-center justify-center transition-colors hover:text-foreground md:size-11"
              href="/account"
            >
              <HugeiconsIcon icon={UserIcon} size={21} strokeWidth={1.5} />
            </Link> */}
          </div>
        </div>
      </div>
    </header>
  );
}
