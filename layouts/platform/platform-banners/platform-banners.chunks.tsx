"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { PlatformBanner } from "@/db/types/models.types";
import { PlatformBannerSlide } from "./platform-banner-slide";

type CarouselApi = UseEmblaCarouselType[1];

const ROTATION_INTERVAL = 4000;

export function PlatformBannersChunks({
  banners,
}: {
  banners: PlatformBanner[];
}) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    const dismissed = banners
      .filter(
        (b) =>
          b.isDismissible && localStorage.getItem(`banner-dismissed-${b.id}`)
      )
      .map((b) => b.id);
    setDismissedIds(dismissed);
  }, [banners]);

  const active = banners.filter((b) => !dismissedIds.includes(b.id));

  useEffect(() => {
    if (!api || active.length <= 1) return;
    const timer = setInterval(() => api.scrollNext(), ROTATION_INTERVAL);
    return () => clearInterval(timer);
  }, [api, active.length]);

  const handleDismiss = (id: string) => {
    localStorage.setItem(`banner-dismissed-${id}`, "true");
    setDismissedIds((prev) => [...prev, id]);
    if (api) api.scrollNext();
  };

  if (active.length === 0) return null;

  return (
    <div className="w-full relative group">
      <Carousel opts={{ loop: true, align: "start" }} setApi={setApi}>
        <CarouselContent className="ml-0">
          {active.map((banner) => (
            <CarouselItem className="pl-0 basis-full" key={banner.id}>
              <PlatformBannerSlide banner={banner} onDismiss={handleDismiss} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {active.length > 1 && (
        <>
          <button
            aria-label="Previous banner"
            className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-70 hover:!opacity-100 transition-opacity cursor-pointer"
            onClick={() => api?.scrollPrev()}
            type="button"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={14}
              style={{ color: active[0]?.textColor || "#FFFFFF" }}
            />
          </button>
          <button
            aria-label="Next banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-70 hover:!opacity-100 transition-opacity cursor-pointer"
            onClick={() => api?.scrollNext()}
            type="button"
          >
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={14}
              style={{ color: active[0]?.textColor || "#FFFFFF" }}
            />
          </button>
        </>
      )}
    </div>
  );
}
