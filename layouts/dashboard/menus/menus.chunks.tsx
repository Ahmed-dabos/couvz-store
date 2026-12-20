import { Separator } from "@/components/ui/separator";
import { MenuDialogWrapper, MenusList } from "./menus.clients";
import { getMenusByType, getOrCreateMenuId } from "./menus.server";

export async function HeaderMenus() {
  const [headerMenus, headerMenuId] = await Promise.all([
    getMenusByType("header"),
    getOrCreateMenuId("header"),
  ]);

  if (!headerMenus.success && headerMenus.error && !headerMenus.data) {
    return (
      <div className="p-6 rounded-xl border  bg-white">
        <p className="text-sm text-slate-500">{headerMenus.error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl border bg-white">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">
            Header Menus
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Header menus are displayed in the header of the website.
          </p>
        </div>
        <MenuDialogWrapper menuId={headerMenuId} menuType="header" />
      </div>
      <Separator className="my-4" />
      {headerMenus.data && headerMenus.data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">No header menus found</p>
        </div>
      )}
      {headerMenus.data && headerMenus.data.length > 0 && (
        <MenusList
          initialMenus={headerMenus.data}
          menuId={headerMenuId}
          menuType="header"
        />
      )}
    </div>
  );
}

export async function FooterMenus() {
  const [footerMenus, footerMenuId] = await Promise.all([
    getMenusByType("footer"),
    getOrCreateMenuId("footer"),
  ]);

  if (!footerMenus.success && footerMenus.error && !footerMenus.data) {
    return (
      <div className="p-6 rounded-xl border border-primary-100 hover:border-primary-200 bg-white">
        <p className="text-sm text-slate-500">{footerMenus.error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl border border-primary-100 hover:border-primary-200 bg-white">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-medium text-foreground">
            Footer Menus
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Footer menus are displayed in the footer of the website.
          </p>
        </div>
        <MenuDialogWrapper menuId={footerMenuId} menuType="footer" />
      </div>
      <Separator className="my-4" />
      {footerMenus.data && footerMenus.data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">No footer menus found</p>
        </div>
      )}
      {footerMenus.data && footerMenus.data.length > 0 && (
        <MenusList
          initialMenus={footerMenus.data}
          menuId={footerMenuId}
          menuType="footer"
        />
      )}
    </div>
  );
}
