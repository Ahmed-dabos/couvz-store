import { notFound } from "next/navigation";
import { db } from "@/db";
import { getPageBySlug } from "@/layouts/static-page";
import { StaticPage } from "@/layouts/static-page/static-page.page";

export async function generateStaticParams() {
  const result = await db.query.pages.findMany({
    columns: { slug: true },
  });
  return result || [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const page = await getPageBySlug(decodedSlug);

  return {
    title: page?.seo?.metaTitle || page?.name,
    description: page?.seo?.metaDescription,
    alternates: {
      canonical: `/${decodedSlug}`,
    },
    openGraph: {
      image: page?.seo?.opengraph,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const page = await getPageBySlug(decodedSlug);
  if (!page) {
    notFound();
  }
  return <StaticPage page={page} />;
}
