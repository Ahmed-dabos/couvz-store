import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Footer } from "@/components/templates/footer";
import { Header } from "@/components/templates/header/header";
import { PlatformBanners } from "@/layouts/platform/platform-banners/platform-banners";
import { PlatformPopups } from "@/layouts/platform/platform-popups/platform-popups";

const CartModal = dynamic(() => import("@/components/modals/cart-modal"));

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <PlatformBanners />
      </Suspense>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartModal />
      <Suspense fallback={null}>
        <PlatformPopups />
      </Suspense>
    </>
  );
}
