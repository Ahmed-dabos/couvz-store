"use client";

import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import useConfirmDialog from "@/hooks/use-confirmation-dialog";
import { cn } from "@/lib/utils";

interface ConfirmationDialogProps {
  cancelText?: string;
  children?: React.ReactNode;
  confirmText?: string;
}

const variantConfig = {
  default: {
    color: "bg-primary",
    icon: null,
    defaultText: "Confirm Action",
    defaultDescription: "Are you sure you want to perform this action?",
  },
  success: {
    color: "bg-green-600",
    icon: (
      <span className="flex-center gap-2 bg-green-100 size-12 rounded-full">
        <HugeiconsIcon
          className="size-6 text-green-600"
          icon={CheckmarkCircle02Icon}
          strokeWidth={2}
        />
      </span>
    ),
    defaultText: "Success",
    defaultDescription: "The action was performed successfully",
  },
  destructive: {
    color: "bg-destructive",
    icon: (
      <span className="flex-center gap-2 bg-red-100 size-12 rounded-full">
        <HugeiconsIcon
          className="size-6 text-red-600"
          icon={CancelCircleIcon}
          strokeWidth={2}
        />
      </span>
    ),
    defaultText: "Delete",
    defaultDescription: "Are you sure you want to delete this item?",
  },
  warning: {
    color: "bg-yellow-500",
    icon: (
      <span className="flex-center gap-2 bg-yellow-100 size-12 rounded-full">
        <HugeiconsIcon
          className="size-6 text-yellow-500"
          icon={Alert02Icon}
          strokeWidth={2}
        />
      </span>
    ),
    defaultText: "Warning",
    defaultDescription: "Are you sure you want to perform this action?",
  },
  info: {
    color: "bg-blue-600",
    icon: (
      <span className="flex-center gap-2 bg-blue-100 size-12 rounded-full">
        <HugeiconsIcon
          className="size-6 text-blue-600"
          icon={InformationCircleIcon}
          strokeWidth={2}
        />
      </span>
    ),
    defaultText: "Information",
    defaultDescription: "Are you sure you want to perform this action?",
  },
};

export default function ConfirmationDialog({
  children,
  cancelText = "Cancel",
  confirmText = "Confirm",
}: ConfirmationDialogProps) {
  const { isOpen, options, closeDialog, handleConfirm, isLoading } =
    useConfirmDialog();

  if (!isOpen) return null;

  const variant = options?.variant || "default";
  const config = variantConfig[variant];

  return (
    <AlertDialog onOpenChange={closeDialog} open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader className="sm:place-items-center!">
          <div className="flex flex-col items-center gap-2 ">
            {config.icon && config.icon}
            <AlertDialogTitle>
              {options?.title || config.defaultText}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-center">
            {options?.description || config.defaultDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter className="sm:justify-center gap-2.5 space-x-0">
          <AlertDialogAction
            className={cn(config.color, options?.confirmClassNames)}
            disabled={isLoading}
            onClick={handleConfirm}
          >
            {isLoading && (
              <HugeiconsIcon
                className="mr-2 h-4 w-4 animate-spin"
                icon={Loading03Icon}
                strokeWidth={2}
              />
            )}
            {options?.confirm || confirmText}
          </AlertDialogAction>
          <AlertDialogCancel disabled={isLoading} onClick={closeDialog}>
            {cancelText}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
