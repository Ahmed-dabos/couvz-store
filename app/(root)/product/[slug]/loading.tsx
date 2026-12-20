import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container py-16">
      {/* Hero Section - 2 Column Grid */}
      <div className="grid lg:grid-cols-2 gap-10">
        {/* Gallery Skeleton */}
        <div className="w-full flex flex-col gap-4">
          {/* Main Image */}
          <Skeleton className="w-full aspect-[16/16] rounded-xl" />

          {/* Thumbnails */}
          <div className="w-full flex flex-row gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton className="flex-1 aspect-[4/3] rounded-md" key={i} />
            ))}
          </div>
        </div>

        {/* Details Skeleton */}
        <div className="space-y-4">
          {/* Title */}
          <Skeleton className="h-12 w-3/4" />

          {/* Description */}
          <div className="space-y-2">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
          </div>

          {/* Metadata Icons */}
          <div className="flex items-center gap-10">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2" key={i}>
                <Skeleton className="size-8 rounded-lg" />
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Details Sections */}
      <div className="py-10 space-y-8">
        {/* First Grid - Designed by, Purchase, Awards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 gap-y-8">
          {/* Designed by */}
          <div className="space-y-3">
            <Skeleton className="h-7 w-32" />
            <div className="flex flex-col gap-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div className="flex items-center gap-2" key={i}>
                  <Skeleton className="size-6 rounded-full" />
                  <Skeleton className="h-5 w-28" />
                </div>
              ))}
            </div>
          </div>

          {/* Purchase Links */}
          <div className="space-y-3">
            <Skeleton className="h-7 w-24" />
            <div className="flex flex-col gap-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton className="h-12 w-full rounded-xl" key={i} />
              ))}
            </div>
          </div>

          {/* Awards */}
          <div className="space-y-3">
            <Skeleton className="h-7 w-20" />
            <div className="flex flex-col gap-2">
              {Array.from({ length: 1 }).map((_, i) => (
                <div
                  className="flex items-center gap-2 border-[2px] border-[#E7EAEE] py-2 px-4 rounded-xl"
                  key={i}
                >
                  <Skeleton className="size-8 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Second Grid - Styles, Genres, Types, Scripts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 gap-y-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div className="space-y-3" key={idx}>
              <Skeleton className="h-7 w-24" />
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton className="h-9 w-20 rounded-md" key={i} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Fonts Section */}
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="space-y-3" key={i}>
              <Skeleton className="w-full aspect-[4/3] rounded-xl" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
