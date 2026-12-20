import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { PlatformBanner } from "@/db/types/models.types";

export function PlatformBannerSlide({
  banner,
  onDismiss,
}: {
  banner: PlatformBanner;
  onDismiss: (id: string) => void;
}) {
  const content = (
    <div
      className="w-full py-2.5 px-10 flex items-center justify-center relative text-sm min-h-9"
      style={{
        backgroundColor: banner.backgroundColor || "#7B57FC",
        color: banner.textColor || "#FFFFFF",
      }}
    >
      <div className="flex items-center gap-2">
        {banner.icon && (
          <div
            className="shrink-0 [&>svg]:w-4 [&>svg]:h-4"
            dangerouslySetInnerHTML={{ __html: banner.icon }}
          />
        )}
        <p className="text-sm text-center leading-snug">{banner.content}</p>
      </div>

      {banner.isDismissible && (
        <button
          aria-label="Dismiss banner"
          className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity cursor-pointer"
          onClick={() => onDismiss(banner.id)}
          type="button"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={13} />
        </button>
      )}
    </div>
  );

  if (banner.linkUrl) {
    return (
      <a href={banner.linkUrl} rel="noopener noreferrer" target="_blank">
        {content}
      </a>
    );
  }

  return content;
}
