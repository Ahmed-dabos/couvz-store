import { PagesPage } from "@/layouts/dashboard/pages";
import type { SearchParams } from "@/types";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <PagesPage searchParams={searchParams} />;
}
