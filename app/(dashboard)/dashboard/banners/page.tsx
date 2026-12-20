import { BannersPage } from "@/layouts/dashboard/banners";
import type { SearchParams } from "@/types";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <BannersPage searchParams={searchParams} />;
}
