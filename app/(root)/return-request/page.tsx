import type { Metadata } from "next";
import ReturnRequestPage from "@/layouts/return-request/return-request.page";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: "Submit a return or exchange request for your order.",
};

export default function Page() {
  return <ReturnRequestPage />;
}
