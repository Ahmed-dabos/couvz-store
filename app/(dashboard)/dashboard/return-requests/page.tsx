import type { Metadata } from "next";
import ReturnRequestsPage from "@/layouts/dashboard/return-requests/return-requests.page";
import type { SearchParams } from "@/types";

export const metadata: Metadata = {
  title: "Return Requests",
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return <ReturnRequestsPage searchParams={searchParams} />;
}
