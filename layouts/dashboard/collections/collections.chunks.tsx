import { Calendar03Icon, File01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { Pagination } from "@/components/shared/pagination";
import { formatDate, getPublicUrl } from "@/lib/utils";
import { CollectionCardActions } from "./collections.client";
import { getCollections } from "./collections.server";

export async function CollectionsList({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const _searchParams = await searchParams;
  const page = Number(_searchParams?.page) || 1;
  const search = _searchParams?.q || "";
  const limit = 12;

  const { data, total } = await getCollections({ page, search, limit });

  if (data.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <HugeiconsIcon
            className="size-8 text-primary"
            icon={File01Icon}
            strokeWidth={2}
          />
          <p className="text-gray-500 text-sm">No collections found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.map((collection) => {
          const image = collection.image as string | null;
          return (
            <div
              className="mb-4 flex min-w-0 items-center gap-4 rounded-xl border bg-white p-4 transition-shadow hover:shadow-sm"
              key={collection.id}
            >
              <div className="shrink-0">
                {image ? (
                  <Image
                    alt={collection.name}
                    className="aspect-square h-28 w-28 rounded-lg border-2 border-neutral-100 object-cover"
                    height={112}
                    src={getPublicUrl(image, "studio")}
                    width={112}
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 aspect-square">
                    <HugeiconsIcon
                      className="size-10 text-neutral-300"
                      icon={File01Icon}
                      strokeWidth={1.5}
                    />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-lg text-neutral-900">
                  {collection.name}
                </h3>
                <p className="mt-0.5 text-neutral-500 text-sm">
                  /{collection.slug}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-neutral-600 text-sm">
                  <span className="text-xs">
                    {collection.numberOfProducts} product
                    {collection.numberOfProducts === 1 ? "" : "s"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <HugeiconsIcon
                      className="size-3.5 shrink-0"
                      icon={Calendar03Icon}
                      strokeWidth={2}
                    />
                    <span className="text-xs">
                      {formatDate(collection.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="mt-3">
                  <CollectionCardActions
                    id={collection.id}
                    slug={collection.slug}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Pagination
        currentPage={page}
        pageSize={limit}
        totalItems={total}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}
