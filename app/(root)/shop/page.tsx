import type { Metadata } from "next";
import ShopPage from "@/layouts/shop/shop.page";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop for our products",
  alternates: {
    canonical: "/shop",
  },
};

export default function Page() {
  return <ShopPage />;
}
