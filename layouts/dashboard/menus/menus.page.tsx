import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { FooterMenus, HeaderMenus } from "./menus.chunks";

export function StoreMenusPage() {
  return (
    <>
      <DashboardHeader title="Menus" />
      <main className="p-4 lg:py-8 lg:px-10 space-y-8">
        <Suspense fallback={<div>Loading...</div>}>
          <HeaderMenus />
        </Suspense>

        <Suspense fallback={<div>Loading...</div>}>
          <FooterMenus />
        </Suspense>
      </main>
    </>
  );
}
