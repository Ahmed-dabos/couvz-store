"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useState } from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface CustomLightboxProps {
  images: Array<{
    src: string;
    alt?: string;
  }>;
  initialIndex?: number;
  onClose: () => void;
}

export function GalleryDialog({
  images,
  initialIndex = 0,
  onClose,
}: CustomLightboxProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Set initial slide when carousel API is ready
  useEffect(() => {
    if (!api) return;

    api.scrollTo(initialIndex, true);
    setCurrentIndex(initialIndex);
  }, [api, initialIndex]);

  // Update current index when slide changes
  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setCurrentIndex(api.selectedScrollSnap());
    };

    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        api?.scrollPrev();
      } else if (e.key === "ArrowRight") {
        api?.scrollNext();
      }
    },
    [api, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    // Prevent body scroll when lightbox is open
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm">
      {/* Background click to close */}
      <button
        aria-label="Close lightbox"
        className="absolute inset-0"
        onClick={onClose}
        type="button"
      />

      {/* Header with close button and counter */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-black/50 to-transparent">
        <div className="text-white/90 text-sm md:text-base font-medium select-none">
          {currentIndex + 1} / {images.length}
        </div>
        <button
          aria-label="Close lightbox"
          className="text-white/90 hover:text-white transition-all p-2 hover:bg-white/10 rounded-lg active:scale-95"
          onClick={onClose}
          type="button"
        >
          <HugeiconsIcon
            className="size-5 md:size-6"
            icon={Cancel01Icon}
            strokeWidth={2}
          />
        </button>
      </div>

      {/* Carousel */}
      <div className="absolute inset-0 z-10 flex items-center justify-center px-4 py-16 md:px-12 md:py-20 pointer-events-none">
        <Carousel
          className="w-full h-full max-w-7xl pointer-events-auto"
          opts={{
            loop: true,
            startIndex: initialIndex,
          }}
          setApi={setApi}
        >
          <CarouselContent className="-ml-4">
            {images.map((image, index) => (
              <CarouselItem
                className="pl-4 basis-full flex items-center justify-center"
                key={index}
                style={{ minHeight: "calc(100vh - 8rem)" }}
              >
                <img
                  alt={image.alt || `Image ${index + 1}`}
                  className="max-w-full max-h-[calc(100vh-8rem)] object-contain"
                  draggable={false}
                  height={500}
                  src={image.src}
                  width={500}
                />
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Navigation arrows - PhotoSwipe style */}
          {images.length > 1 && (
            <>
              <button
                aria-label="Previous image"
                className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/10 text-white size-10 md:size-12 rounded-full transition-all hover:scale-110 active:scale-95 flex items-center justify-center z-20 pointer-events-auto"
                onClick={() => api?.scrollPrev()}
                type="button"
              >
                <HugeiconsIcon
                  className="size-5 md:size-6"
                  icon={ArrowLeft01Icon}
                  strokeWidth={2}
                />
              </button>
              <button
                aria-label="Next image"
                className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/10 text-white size-10 md:size-12 rounded-full transition-all hover:scale-110 active:scale-95 flex items-center justify-center z-20 pointer-events-auto"
                onClick={() => api?.scrollNext()}
                type="button"
              >
                <HugeiconsIcon
                  className="size-5 md:size-6"
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                />
              </button>
            </>
          )}
        </Carousel>
      </div>

      {/* Thumbnail strip at bottom (optional) */}
      {images.length > 1 && images.length <= 10 && (
        <div className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/50 to-transparent pointer-events-none">
          <div className="flex justify-center gap-2 max-w-3xl mx-auto overflow-x-auto pointer-events-auto">
            {images.map((image, index) => (
              <button
                aria-label={`Go to image ${index + 1}`}
                className={cn(
                  "relative shrink-0 w-16 h-12 rounded-md overflow-hidden border-2 transition-all hover:scale-105 pointer-events-auto",
                  index === currentIndex
                    ? "border-white shadow-lg"
                    : "border-white/30 opacity-60 hover:opacity-100"
                )}
                key={index}
                onClick={() => api?.scrollTo(index)}
                type="button"
              >
                <img
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                  height={100}
                  src={image.src}
                  width={100}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
