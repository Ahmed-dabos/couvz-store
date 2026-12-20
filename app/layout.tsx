import type { Metadata } from "next";
import { Amiko, Inter, Overpass, Puritan } from "next/font/google";
import "./globals.css";
import dynamic from "next/dynamic";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL } from "@/constants";
import { cn } from "@/lib/utils";
import { Providers } from "@/providers";

const LoadScripts = dynamic(() => import("@/scripts/load-script"));

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const puritan = Puritan({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-puritan",
});

const overpass = Overpass({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-overpass",
});

const amiko = Amiko({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-amiko",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "COUVZ",
    template: "%s | COUVZ",
  },
  description: "couvz",
  icons: {
    icon: [
      { url: "/favicons/molix-favicon.ico", sizes: "any" },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        url: "/favicons/molix-favicon-16x16.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        url: "/favicons/molix-favicon-32x32.png",
      },
      {
        url: "/favicons/molix-favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/favicons/molix-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: "/favicons/molix-apple-touch-icon.png",
  },
  openGraph: {
    images: ["/opengraphs/molix-opengraph.png"],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@usemolix",
    images: ["/opengraphs/molix-opengraph.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={cn(
        "h-full",
        "antialiased",
        puritan.variable,
        overpass.variable,
        amiko.variable,
        "font-sans",
        inter.variable
      )}
      lang="en"
    >
      {" "}
      <head>
        <Script
          dangerouslySetInnerHTML={{
            __html: `
           (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "we9l87sysv");
        `,
          }}
          id="microsoft-clarity"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>

        <Toaster position="top-center" richColors />

        <LoadScripts gtmId="GTM-PKPWF2BF" />
      </body>
    </html>
  );
}
