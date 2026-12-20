import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/auth.actions";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

const ConfirmationDialog = dynamic(
  () => import("@/components/shared/dialogs/confirmation-dialog")
);
const AssetDialog = dynamic(
  () => import("@/components/asset-dialog/asset-dialog")
);

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 px-4 pb-4">
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <ConfirmationDialog />
      <AssetDialog />
    </div>
  );
}
