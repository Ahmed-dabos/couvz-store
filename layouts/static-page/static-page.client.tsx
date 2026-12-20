"use client";

import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { TocItem } from "./static-page.libs";

function useTocScroll(toc: TocItem[]) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const sectionOffsets = toc.map(
        (item) => document.getElementById(item.id)?.offsetTop ?? 0
      );

      const scrollPosition = window.scrollY + 250;

      let currentSection = 0;
      for (let i = 0; i < sectionOffsets.length; i++) {
        const offset = sectionOffsets[i] ?? 0;
        if (scrollPosition >= offset) currentSection = i;
      }

      setCurrentIndex(currentSection);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [toc]);

  return currentIndex;
}

function scrollToHeadingId(id: string) {
  const section = document.getElementById(id);
  if (!section) return;

  const navbarHeight = 200;
  const offset = section.offsetTop - navbarHeight;
  window.scrollTo({ top: offset, behavior: "smooth" });
}

export function TableOfContents({
  toc,
  className,
}: {
  toc: TocItem[];
  className?: string;
}) {
  const currentIndex = useTocScroll(toc);

  if (!toc || toc.length === 0) return null;

  return (
    <div className={cn("mt-24", className)}>
      <div className="sticky top-28">
        <nav aria-label="Table of contents" className="flex flex-1 flex-col">
          <ScrollArea className="max-h-[calc(100vh-300px)]">
            <div className="space-y-1">
              {toc.map((item, index) => (
                <button
                  className={cn(
                    "group block text-right rounded-lg py-3 px-3 text-sm font-medium duration-75 w-full",
                    currentIndex === index
                      ? "bg-primary text-white"
                      : "text-gray-700 hover:text-primary hover:bg-gray-100"
                  )}
                  key={item.id}
                  onClick={() => scrollToHeadingId(item.id)}
                  type="button"
                >
                  {item.text}
                </button>
              ))}
            </div>
          </ScrollArea>
        </nav>
      </div>
    </div>
  );
}
