export function AboutHero() {
  return (
    <section className="border-b border-border bg-gradient-to-b from-brand-cream/80 to-background py-14 text-center md:py-20">
      <div className="container max-w-2xl">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-brand-gold">
          من نحن
        </p>
        <h1 className="font-heading text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
          <span className="text-brand-dark">رودو </span>
          <span className="text-brand-primary">ستور</span>
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground md:text-base">
          متجر مجوهرات نؤمن بأن كل قطعة تحكي قصة. نختار التصاميم بعناية لنمنحك
          لمسة ذهبية تناسب يومك ومناسباتك — جودة تليق بك، وبأسعار واضحة.
        </p>
      </div>
    </section>
  );
}
