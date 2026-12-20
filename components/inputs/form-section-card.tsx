"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface FormSectionCardProps {
  children: ReactNode;
  className?: string;
  title: string;
}

export function FormSectionCard({
  title,
  children,
  className,
}: FormSectionCardProps) {
  return (
    <Card
      className={cn("flex flex-col gap-4 p-4 shadow-none", className)}
      data-slot="form-section-card"
    >
      <h3 className="font-heading text-base font-semibold text-foreground">
        {title}
      </h3>
      <div className="flex flex-col gap-4">{children}</div>
    </Card>
  );
}
