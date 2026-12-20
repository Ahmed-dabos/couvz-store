import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface BreadcrumbItemType {
  href?: string;
  label: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItemType[];
}

export function Breadcrumbs({ items }: BreadcrumbProps) {
  return (
    <Breadcrumb className="text-foreground font-medium">
      <BreadcrumbList className="gap-1.5!">
        {items.map((item, index) => (
          <Fragment key={`${index.toString()}-${item.label}`}>
            <BreadcrumbItem>
              {item.href ? (
                <BreadcrumbLink render={<Link href={item.href} />}>
                  {item.label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>

            {index < items.length - 1 && (
              <BreadcrumbSeparator className="rtl:rotate-180" />
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
