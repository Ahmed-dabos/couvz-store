"use client";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

type TriggerProps = {
  label: string;
  action: () => void;
};

interface Props {
  children: React.ReactNode;
  classNames?: {
    content?: string;
    primary?: string;
    secondary?: string;
  };
  description?: string;
  icon?: React.ReactNode;
  isOpen?: boolean;
  title: string;
  triggers: {
    primary: TriggerProps;
    secondary?: TriggerProps;
  };
}

export function AlertDialogWrapper({
  title,
  description,
  icon,
  isOpen,
  children,
  classNames,
  triggers,
}: Props) {
  const [open, setOpen] = useState(isOpen);

  const handlePrimaryAction = () => {
    triggers.primary.action();
  };

  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <AlertDialogTrigger>{children}</AlertDialogTrigger>
      <AlertDialogContent className={cn("bg-white", classNames?.content)}>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center justify-center">
            {icon && (
              <span className="size-10 rounded-full bg-primary">{icon}</span>
            )}
            {title || "Confirm"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-foreground">
            {description ||
              "Please provide a reason for the cancellation below."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2.5 !justify-center w-80 mx-auto">
          <AlertDialogAction
            aria-label="Submit"
            className={cn("bg-primary h-10 flex-1", classNames?.primary)}
            onClick={handlePrimaryAction}
          >
            {triggers.primary.label || "Confirm"}
          </AlertDialogAction>
          <AlertDialogCancel
            aria-label="Cancel"
            className={cn("h-10 flex-1 shadow-none", classNames?.secondary)}
          >
            {triggers?.secondary?.label || "Cancel"}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
