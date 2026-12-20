"use client";

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { cn, getPublicUrl } from "@/lib/utils";

interface GalleryProps {
  cover: string | null;
  images: string[];
}

export function ImagesGallery({ cover, images }: GalleryProps) {
  const filteredImages = images.filter((image) => image !== cover);
  const combinedImages = cover ? [cover, ...filteredImages] : filteredImages;

  const THUMB_PAGE = 4;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [thumbOffset, setThumbOffset] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    setSelectedIndex(idx);
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
    // keep active thumb in the visible window
    setThumbOffset((prev) => {
      if (idx < prev) return idx;
      if (idx >= prev + THUMB_PAGE) return idx - THUMB_PAGE + 1;
      return prev;
    });
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="w-full flex flex-col lg:flex-row-reverse gap-4">
      {/* Main carousel */}
      <div className="w-full rounded-xl overflow-hidden h-[calc(100svh-10rem)] relative">
        <div className="h-full" ref={emblaRef}>
          <div className="flex h-full">
            {combinedImages.map((image, index) => (
              <div className="relative flex-[0_0_100%] h-full" key={image}>
                <Image
                  alt={`Product image ${index + 1}`}
                  className="object-cover"
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  priority={index === 0}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  src={getPublicUrl(image, "studio") || "/placeholder.svg"}
                />
              </div>
            ))}
          </div>
        </div>
        {/* Prev arrow */}
        <button
          aria-label="Previous image"
          className={cn(
            "absolute cursor-pointer left-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center size-9 rounded-full bg-white/80 backdrop-blur-sm shadow transition-opacity",
            canScrollPrev
              ? "opacity-100 hover:bg-white"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() => emblaApi?.scrollPrev()}
          type="button"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={2} />
        </button>

        {/* Next arrow */}
        <button
          aria-label="Next image"
          className={cn(
            "absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center size-9 rounded-full bg-white/80 backdrop-blur-sm shadow transition-opacity",
            canScrollNext
              ? "opacity-100 hover:bg-white"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() => emblaApi?.scrollNext()}
          type="button"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="flex flex-row lg:flex-col gap-2 w-full max-w-full lg:max-w-40">
        {/* Up arrow */}
        <button
          aria-label="Previous thumbnails"
          className={cn(
            "flex cursor-pointer items-center justify-center w-7 lg:w-auto lg:h-7 rounded-md bg-muted transition-opacity",
            thumbOffset > 0
              ? "opacity-100 hover:bg-muted/80"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() => setThumbOffset((o) => Math.max(0, o - 1))}
          type="button"
        >
          <HugeiconsIcon
            className="-rotate-90 lg:rotate-0"
            icon={ArrowUp01Icon}
            size={16}
            strokeWidth={2}
          />
        </button>

        {combinedImages
          .slice(thumbOffset, thumbOffset + THUMB_PAGE)
          .map((image, i) => {
            const index = thumbOffset + i;
            return (
              <button
                aria-label={`Go to image ${index + 1}`}
                className={cn(
                  "relative flex-1 aspect-square overflow-hidden rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all",
                  selectedIndex === index
                    ? "ring-2 ring-primary"
                    : "ring-1 ring-gray-200"
                )}
                key={image}
                onClick={() => scrollTo(index)}
                type="button"
              >
                <Image
                  alt={`Product thumbnail ${index + 1}`}
                  className={cn(
                    "object-cover object-center transition-opacity duration-300",
                    selectedIndex === index
                      ? "opacity-100"
                      : "opacity-50 hover:opacity-75"
                  )}
                  fill
                  sizes="(max-width: 768px) 25vw, 150px"
                  src={getPublicUrl(image, "studio") || "/placeholder.svg"}
                />
              </button>
            );
          })}

        {/* Down arrow */}
        <button
          aria-label="Next thumbnails"
          className={cn(
            "flex cursor-pointer items-center justify-center w-7 lg:w-auto lg:h-7 rounded-md bg-muted transition-opacity",
            thumbOffset + THUMB_PAGE < combinedImages.length
              ? "opacity-100 hover:bg-muted/80"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() =>
            setThumbOffset((o) =>
              Math.min(combinedImages.length - THUMB_PAGE, o + 1)
            )
          }
          type="button"
        >
          <HugeiconsIcon
            className="-rotate-90 lg:rotate-0"
            icon={ArrowDown01Icon}
            size={16}
            strokeWidth={2}
          />
        </button>
      </div>
    </div>
  );
}
