import type { Metadata } from "next";
import HomePage from "@/layouts/home/home.page";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Page() {
  return <HomePage />;
}
