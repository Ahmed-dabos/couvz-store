import { PopupsPage } from "@/layouts/dashboard/popups";
import type { SearchParams } from "@/types";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <PopupsPage searchParams={searchParams} />;
}
