import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/lib/dummy-data";

export function CollectionHeader({ collection }: { collection: Collection }) {
  return (
    <section className="relative h-72 sm:h-96 overflow-hidden flex items-end">
      <Image
        alt={collection.name}
        className="object-cover"
        fill
        priority
        sizes="100vw"
        src={collection.image}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-brand-dark/30 to-transparent"
      />

      <div className="container relative z-10 pb-10">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-white/60 mb-3"
        >
          <Link className="hover:text-white transition-colors" href="/">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link className="hover:text-white transition-colors" href="/shop">
            Collections
          </Link>
          <span aria-hidden>/</span>
          <span className="text-white">{collection.name}</span>
        </nav>
        <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
          {collection.name}
        </h1>
        <p className="mt-2 text-sm text-white/70 max-w-lg">
          {collection.description}
        </p>
        <p className="mt-1 text-xs text-brand-gold font-medium">
          {collection.productCount} pieces
        </p>
      </div>
    </section>
  );
}
