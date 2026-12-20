import { Breadcrumbs } from "@/components/breadcrumbs";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  href?: string;
  label: string;
}

export function DashboardHeader({
  title,
  icon,
  className,
  children,
  breadcrumbs,
}: {
  title?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}) {
  return (
    <header
      className={cn(
        "bg-white rounded-t-xl p-4 border-b flex items-center",
        "**:data-[slot='breadcrumb-list']:text-base",
        breadcrumbs ? "min-h-16" : "h-16",
        className
      )}
    >
      <SidebarTrigger className="mr-2 lg:hidden" />
      <div className="flex items-center justify-between flex-1">
        <div>
          {title && (
            <div className="flex items-center gap-2">
              {icon && (
                <span className="size-10 flex items-center justify-center bg-primary rounded-md text-white">
                  {icon}
                </span>
              )}
              <h1 className="text-lg font-bold">{title}</h1>
            </div>
          )}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumbs items={breadcrumbs} />
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
