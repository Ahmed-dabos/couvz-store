"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  MoneyReceiveCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CarouselBullets } from "@/components/shared/carousel-bullets";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/carousel";

const HERO_SLIDES = [
  {
    eyebrow: "Elegance is Everything",
    headline: "Simple Wear\nMaximum Flair",
    // headline: "Stay Ahead of\nThe Trends",
    sub: "We believe simplicity is the foundation.",
    image: "/images/main-hero-1.jpeg",
  },
  {
    eyebrow: "Summer Edit — 2026",
    headline: "Clean look \n clear mind",
    sub: "Every item is made to be part of your daily life.",
    image: "/images/main-hero-2.jpeg",
  },
  // {
  //   eyebrow: "Wardrobe Essentials",
  //   headline: "Quality\nThat Lasts",
  //   sub: "Timeless staples designed to outlast every trend — made to be worn, not kept.",
  //   image: "/images/hero-3.png",
  // },
] as const;

const TRUST_BADGES = [
  {
    icon: MoneyReceiveCircleIcon,
    title: "Money Back",
    desc: "7 days money back guarantee",
  },
  {
    icon: CustomerSupportIcon,
    title: "Friendly Support",
    desc: "Team always ready for you",
  },
  {
    icon: CreditCardIcon,
    title: "Secure Payment",
    desc: "100% protected transactions",
  },
] as const;

function HeroCarouselNav() {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } =
    useCarousel();

  return (
    <>
      <button
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-brand-card-gray bg-brand-white/80 text-brand-black shadow-sm backdrop-blur-sm transition hover:bg-brand-white disabled:pointer-events-none disabled:opacity-40 sm:left-4 sm:size-10"
        disabled={!canScrollPrev}
        onClick={scrollPrev}
        type="button"
      >
        <HugeiconsIcon
          aria-hidden
          className="size-4"
          icon={ArrowLeft01Icon}
          strokeWidth={1.75}
        />
      </button>
      <button
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-brand-card-gray bg-brand-white/80 text-brand-black shadow-sm backdrop-blur-sm transition hover:bg-brand-white disabled:pointer-events-none disabled:opacity-40 sm:right-4 sm:size-10"
        disabled={!canScrollNext}
        onClick={scrollNext}
        type="button"
      >
        <HugeiconsIcon
          aria-hidden
          className="size-4"
          icon={ArrowRight01Icon}
          strokeWidth={1.75}
        />
      </button>
    </>
  );
}

export function HomeHero() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section className="w-full">
      <div className="relative overflow-hidden rounded-2xl bg-brand-light-gray mx-2 lg:mx-20">
        <Carousel
          className="w-full"
          opts={{ align: "start", loop: true }}
          setApi={setApi}
        >
          <CarouselContent className="ms-0">
            {HERO_SLIDES.map((s, i) => (
              <CarouselItem
                className="basis-full relative ps-0"
                key={s.eyebrow}
              >
                <div className="grid lg:min-h-[600px] h-full grid-cols-1 gap-0 lg:grid-cols-2">
                  <div className="relative z-10 flex w-full flex-col justify-center px-8 py-20 sm:px-16 sm:py-16 lg:pl-24 lg:pr-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-black/80">
                      {s.eyebrow}
                    </p>
                    <h1 className="font-heading mt-4 whitespace-pre-line text-5xl font-semibold leading-[1.05] text-brand-black sm:text-6xl lg:text-[3.5rem] xl:text-6xl capitalize">
                      {s.headline}
                    </h1>
                    <p className="mt-5 max-w-sm text-base leading-relaxed text-black/80">
                      {s.sub}
                    </p>
                    <Link
                      className="mt-8 inline-flex w-fit items-center gap-2 bg-brand-black px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-brand-white transition hover:bg-brand-black/80"
                      href="/shop"
                    >
                      Shop Now
                      <HugeiconsIcon
                        aria-hidden
                        className="size-4"
                        icon={ArrowRight01Icon}
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>

                  <Image
                    alt="Hero"
                    className="object-cover w-full h-full opacity-50 object-center"
                    fill
                    priority={i === 0}
                    quality={100}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    src={s.image}
                  />
                  {/* <div className="relative min-h-[240px] w-full lg:min-h-0 hidden lg:block">
                    <div className="absolute inset-0">
                      <Image
                        alt={s.eyebrow}
                        className={cn(
                          "object-cover relative max-w-lg ms-auto me-20 transition-all duration-500",
                          i === 0 ? "mt-0" : "mt-10"
                        )}
                        fill
                        priority={i === 0}
                        quality={100}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        src={s.image}
                      />
                    </div>
                  </div> */}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          <HeroCarouselNav />

          <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
            <CarouselBullets
              classNames={{
                root: "gap-1.5",
                active:
                  "!bg-brand-black !outline-none !min-h-[6px] h-1.5 w-5 min-w-5 rounded-full opacity-100",
                inactive:
                  "!bg-brand-black h-1.5 w-1.5 min-w-1.5 opacity-30 hover:opacity-60",
              }}
              count={HERO_SLIDES.length}
              current={current}
              itemKeys={HERO_SLIDES.map((s) => s.eyebrow)}
              onSelect={(index) => api?.scrollTo(index)}
            />
          </div>
        </Carousel>
      </div>

      <div className="hidden lg:block container mt-6">
        <div className="grid grid-cols-1 gap-px border border-brand-card-gray bg-brand-card-gray sm:grid-cols-3">
          {TRUST_BADGES.map((badge) => (
            <div
              className="flex items-center gap-4 bg-brand-white px-8 py-5"
              key={badge.title}
            >
              <HugeiconsIcon
                aria-hidden
                className="size-7 shrink-0 text-brand-black"
                icon={badge.icon}
                strokeWidth={1.5}
              />
              <div>
                <p className="text-sm font-semibold text-brand-black">
                  {badge.title}
                </p>
                <p className="text-xs text-brand-medium-gray">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
