import Image from "next/image";
import Link from "next/link";

const VISION_IMAGE =
  "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1400&q=80";

export function AboutVision() {
  return (
    <section className="pb-16 pt-4 md:pb-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-brand-dark">
          <div className="absolute inset-0">
            <Image
              alt=""
              className="object-cover opacity-40"
              fill
              sizes="100vw"
              src={VISION_IMAGE}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/85 to-brand-dark/40" />
          </div>

          <div className="relative px-6 py-14 text-center md:px-16 md:py-20 lg:px-24">
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-brand-gold">
              وعدنا لك
            </p>
            <blockquote className="mx-auto mt-6 max-w-3xl font-heading text-2xl font-semibold leading-snug text-white md:text-3xl lg:text-4xl">
              «نختار لكِ ما نرتديه نحن — جودة نفتخر بها، وتصاميم تحتفل بأناقتك.»
            </blockquote>
            <p className="mx-auto mt-8 max-w-lg text-sm leading-relaxed text-white/70">
              فريق صغير في عمّان، رسائلكم تُقرأ باهتمام، وطلباتكم تُجهّز بعناية.
              شكراً لثقتكم بمتجرنا.
            </p>
            <Link
              className="mt-10 inline-flex border border-white/70 px-10 py-3 text-[13px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-brand-dark"
              href="/shop"
            >
              تسوقي المجموعة
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
