"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export interface MarketingDialogProps {
  /** Whether the dialog is open (controlled) */
  open?: boolean;
  /** Callback when dialog open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Design layout type */
  designType: "vertical" | "horizontal" | "text_only";
  /** Popup title */
  title: string;
  /** Popup content/description */
  content: string;
  /** Image URL (optional) */
  image?: string | null;
  /** Button configuration */
  button?: {
    text?: string;
    url?: string;
  } | null;
  /** Style configuration */
  styles?: {
    backgroundColor?: string;
    textColor?: string;
    buttonColor?: string;
    buttonTextColor?: string;
  };
  /** Display delay in seconds */
  displayDelay?: number;
  /** Whether the dialog can be dismissed */
  isDismissible?: boolean;
  /** Unique identifier for session storage */
  popupId?: string;
  /** Preview mode (disables auto-open and session storage) */
  isPreview?: boolean;
  /** Custom className for the dialog content */
  className?: string;
  /** ISO date string; when set, shows a countdown to this date */
  countdownEndDate?: string | null;
}

export function MarketingDialog({
  open: controlledOpen,
  onOpenChange,
  designType = "vertical",
  title,
  content,
  image,
  button,
  styles = {},
  displayDelay = 3,
  isDismissible = true,
  popupId,
  isPreview = false,
  className,
  countdownEndDate,
}: MarketingDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [countdown, setCountdown] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    ended: boolean;
  } | null>(null);

  useEffect(() => {
    if (!countdownEndDate) {
      setCountdown(null);
      return;
    }
    const end = new Date(countdownEndDate).getTime();

    const tick = () => {
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          ended: true,
        });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown({ days, hours, minutes, seconds, ended: false });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [countdownEndDate]);

  const {
    backgroundColor = "#FFFFFF",
    textColor = "#000000",
    buttonColor = "#7B57FC",
    buttonTextColor = "#FFFFFF",
  } = styles;

  // Determine if controlled or uncontrolled
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setIsOpen = isControlled ? onOpenChange || (() => {}) : setInternalOpen;

  // Don't show image for text_only design
  const showImage = designType !== "text_only" && image;

  useEffect(() => {
    // Skip auto-open logic in preview mode or if controlled
    if (isPreview || isControlled) return;

    // Check if popup was already shown in this session
    const sessionKey = `popup_dismissed_${popupId}`;
    const wasDismissed = sessionStorage.getItem(sessionKey) === "true";

    if (wasDismissed) return;

    // Show popup after delay
    const timer = setTimeout(() => {
      setInternalOpen(true);
    }, displayDelay * 1000);

    return () => clearTimeout(timer);
  }, [displayDelay, popupId, isPreview, isControlled]);

  const handleDismiss = () => {
    setIsOpen(false);

    // Store dismissal in session storage (only in non-preview mode)
    if (!isPreview && popupId) {
      sessionStorage.setItem(`popup_dismissed_${popupId}`, "true");
    }
  };

  const handleButtonClick = () => {
    if (button?.url) {
      window.open(button.url, "_blank", "noopener,noreferrer");
    }
    handleDismiss();
  };

  // Popup content component (reusable)
  const PopupContent = () => (
    <div
      className={`relative border-none overflow-hidden ${className || ""}`}
      style={{
        padding: 0,
        maxWidth: designType === "horizontal" ? "712px" : "400px",
        width: "100%",
        backgroundColor,
        borderRadius: "1px",
        boxShadow: isPreview ? "none" : "0 10px 40px rgba(0, 0, 0, 0.15)",
      }}
    >
      {/* Content wrapper - Responsive: stacks vertically on mobile, horizontal on desktop for horizontal design */}
      <div
        className={`flex w-full ${
          designType === "horizontal" ? "flex-col md:flex-row" : "flex-col"
        }`}
      >
        {/* Image Section - Responsive widths and heights */}
        {showImage && (
          <div
            className={`relative overflow-hidden flex items-center justify-center ${
              designType === "horizontal"
                ? "w-full md:w-1/2 h-auto max-h-[300px] md:min-h-[300px]"
                : "w-full h-auto max-h-[300px]"
            }`}
          >
            <Image
              alt={title || "Popup image"}
              className="object-cover w-full h-full"
              height={300}
              loading="lazy"
              src={image}
              width={600}
            />
          </div>
        )}

        {/* Content Section - Responsive width */}
        <div
          className={`flex flex-col justify-center items-center text-center ${
            designType === "horizontal" && showImage
              ? "w-full md:w-1/2"
              : "w-full"
          }`}
          style={{
            padding: "32px 24px",
          }}
        >
          {/* Title */}
          {title && (
            <h2
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: textColor,
                marginBottom: "12px",
                lineHeight: "1.3",
              }}
            >
              {title}
            </h2>
          )}

          {/* Content */}
          {content && (
            <p
              style={{
                fontSize: "14px",
                fontWeight: "400",
                color: textColor,
                marginBottom: button?.text || countdown ? "24px" : "0",
                lineHeight: "1.6",
                opacity: 0.9,
              }}
            >
              {content}
            </p>
          )}

          {/* Countdown */}
          {countdown && (
            <div
              className="flex items-center justify-center gap-2 flex-wrap mb-4"
              style={{ color: textColor, fontSize: "14px", fontWeight: "600" }}
            >
              {countdown.ended ? (
                <span>Ended</span>
              ) : (
                <>
                  {countdown.days > 0 && (
                    <span>
                      {countdown.days}d{" "}
                      {String(countdown.hours).padStart(2, "0")}:
                      {String(countdown.minutes).padStart(2, "0")}:
                      {String(countdown.seconds).padStart(2, "0")}
                    </span>
                  )}
                  {countdown.days === 0 && (
                    <span>
                      {String(countdown.hours).padStart(2, "0")}:
                      {String(countdown.minutes).padStart(2, "0")}:
                      {String(countdown.seconds).padStart(2, "0")}
                    </span>
                  )}
                </>
              )}
            </div>
          )}

          {/* Button */}
          {button?.text && (
            <button
              aria-label={button.url ? "Open link" : "Close popup"}
              onClick={button.url ? handleButtonClick : handleDismiss}
              style={{
                backgroundColor: buttonColor,
                color: buttonTextColor,
                padding: "12px 32px",
                borderRadius: "4px",
                fontSize: "14px",
                fontWeight: "600",
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              type="button"
            >
              {button.text}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // In preview mode, render directly without Dialog wrapper
  if (isPreview) {
    return <PopupContent />;
  }

  // In normal mode, use Dialog
  return (
    <Dialog
      modal
      onOpenChange={isDismissible ? setIsOpen : undefined}
      open={isOpen}
    >
      <DialogContent
        style={{
          padding: 0,
          maxWidth: designType === "horizontal" ? "712px" : "400px",
          width: "90%",
          backgroundColor,
          border: "none",
          borderRadius: "1px",
          overflow: "hidden",
        }}
      >
        <PopupContent />
      </DialogContent>
    </Dialog>
  );
}
