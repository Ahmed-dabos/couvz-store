"use client";

import { useEffect, useState } from "react";
import { MarketingDialog } from "@/components/marketing-dialog";
import type { PlatformPopup as PlatformPopupType } from "@/db/types/models.types";
import { getPublicUrl } from "@/lib/utils";

export function PlatformPopupsChunks({
  popups,
}: {
  popups: PlatformPopupType[];
}) {
  return (
    <>
      {popups.map((popup) => (
        <PlatformPopupItem key={popup.id} popup={popup} />
      ))}
    </>
  );
}

export function PlatformPopupItem({ popup }: { popup: PlatformPopupType }) {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldShow, setShouldShow] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const key = `platform-popup-${popup.id}`;

    const checkDisplayFrequency = () => {
      const now = new Date();
      const lastShownStr = window.localStorage.getItem(key);
      const lastShown = lastShownStr ? new Date(lastShownStr) : null;

      if (popup.displayFrequency === "once_per_session") {
        if (window.sessionStorage.getItem(key)) {
          setShouldShow(false);
          return false;
        }
      } else if (popup.displayFrequency === "once_per_day" && lastShown) {
        const diffMs = now.getTime() - lastShown.getTime();
        const days = diffMs / (1000 * 60 * 60 * 24);
        if (days < 1) {
          setShouldShow(false);
          return false;
        }
      }
      return true;
    };

    if (!checkDisplayFrequency()) return;

    const delayMs = (popup.displayDelay || 0) * 1000;
    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [popup.displayDelay, popup.displayFrequency, popup.id]);

  const handleClose = () => {
    setIsOpen(false);

    if (typeof window === "undefined") return;
    const key = `platform-popup-${popup.id}`;
    window.localStorage.setItem(key, new Date().toISOString());

    if (popup.displayFrequency === "once_per_session") {
      window.sessionStorage.setItem(key, "true");
    }
  };

  if (!shouldShow) return null;

  const imageUrl =
    popup.image && typeof popup.image === "string"
      ? getPublicUrl(popup.image, "studio")
      : null;

  const showCountdown =
    (popup.metadata as { countdown?: boolean } | null)?.countdown === true &&
    popup.startDate &&
    popup.endDate;
  const countdownEndDate = showCountdown ? popup.endDate : undefined;

  return (
    <MarketingDialog
      button={popup.button}
      content={popup.content}
      countdownEndDate={countdownEndDate}
      designType={popup.designType}
      image={imageUrl}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      open={isOpen}
      styles={popup.styles}
      title={popup.title}
    />
  );
}
