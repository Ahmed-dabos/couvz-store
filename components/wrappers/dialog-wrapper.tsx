"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface DialogWrapperProps {
  children: React.ReactNode;
  className?: string;
  description?: string;
  footer?: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger: React.ReactElement;
}

export function DialogWrapper({
  className,
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  footer,
}: DialogWrapperProps) {
  const dialogProps: {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  } = {};

  if (open !== undefined) {
    dialogProps.open = open;
  }

  if (onOpenChange) {
    dialogProps.onOpenChange = onOpenChange;
  }

  return (
    <Dialog {...dialogProps}>
      <DialogTrigger render={trigger} />
      <DialogContent
        className={cn(
          "sm:max-w-xl bg-white p-5 gap-0 flex flex-col max-h-[90vh]",
          className
        )}
      >
        <DialogHeader className="pb-3 border-b border-border shrink-0">
          <DialogTitle className="text-base font-medium">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="pt-6 overflow-y-auto flex-1 min-h-0">{children}</div>
        {footer && (
          <DialogFooter className="px-6 shrink-0">{footer}</DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
