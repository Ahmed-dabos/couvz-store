import { Breadcrumbs } from "./breadcrumbs";

export function PageHero({
  title,
  label,
  description,
  breadcrumbs,
}: {
  title: string;
  label?: string;
  description?: string;
  breadcrumbs?: {
    label: string;
    href?: string;
  }[];
}) {
  return (
    <section className="py-5 pt-10">
      <div className="container rounded-lg bg-[linear-gradient(180deg,var(--color-brand-light-gray)_0%,var(--color-brand-card-gray)_48%,color-mix(in_srgb,var(--color-brand-medium-gray)_14%,var(--color-background))_100%)] py-14 text-center md:py-20">
        {label && (
          <p className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.35em] text-brand-burgundy mb-3 md:mb-4">
            {label}
          </p>
        )}
        <h1 className="font-heading text-3xl font-semibold text-brand-dark sm:text-4xl md:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-3 md:mt-4 max-w-lg text-xs md:text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {breadcrumbs && (
          <div className="flex justify-center mt-4">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}
      </div>
    </section>
  );
}
