import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ProductsSkeleton({ length = 12, className = "" }) {
  return (
    <div
      className={cn(
        "grid sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mt-4",
        className
      )}
    >
      {Array.from({ length }).map((_, index) => (
        <div
          className="flex flex-col space-y-3"
          key={`singleskeleton-${index}`}
        >
          <AspectRatio className="bg-muted" ratio={10 / 7}>
            <Skeleton className="h-full w-full rounded-xl" />
          </AspectRatio>
          <div className="py-3 px-5 pb-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[150px]" />
            </div>
            <Skeleton className="mt-5 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
