import { cn } from "@/lib/utils";

export type SectionHeaderProps = {
  label: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeader({
  label,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("text-center", className)}>
      <p className="font-medium text-lg capitalize text-brand-gold">{label}</p>
      <h2 className="font-heading text-brand-dark mt-3 text-2xl sm:text-4xl font-bold">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base md:text-lg">{description}</p>
      )}
    </div>
  );
}
