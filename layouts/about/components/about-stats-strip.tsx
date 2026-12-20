import { ABOUT_STATS } from "../about.constants";

export function AboutStatsStrip() {
  return (
    <section className="relative overflow-hidden border-y border-brand-gold/15 bg-brand-dark py-12 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/2 size-[28rem] -translate-y-1/2 rounded-full bg-brand-primary/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 bottom-0 size-72 rounded-full bg-brand-gold/10 blur-3xl"
      />
      <div className="container relative">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-6 md:divide-x md:divide-white/10">
          {ABOUT_STATS.map((item) => (
            <div className="text-center md:px-4" key={item.label}>
              <p className="font-heading text-3xl font-semibold tracking-tight text-brand-gold sm:text-4xl md:text-[2.75rem]">
                {item.value}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-white/65 sm:text-[13px]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
