import { notFound } from "next/navigation";
import SingleProductPage from "@/layouts/single-product/single-product.page";
import { getProductBySlug } from "@/layouts/single-product/single-product.server";
import { htmlToMetaDescription } from "@/lib/seo";
import { getPublicUrl } from "@/lib/utils";

interface PageProps {
  params: Promise<{ domain: string; slug: string }>;
}

// export async function generateStaticParams() {
//   const products = await db.query.products.findMany({
//     columns: { slug: true },
//   });
//   return products.map(({ slug }) => ({ slug }));
// }

export async function generateMetadata(props: PageProps) {
  const params = await props.params;

  const { domain, slug } = params;

  const product = await getProductBySlug(slug, domain);

  if (!product) {
    return null;
  }

  const productImageUrl = getPublicUrl(product.images?.[0] || "", "studio");

  const metaTitle = product?.seo?.metaTitle || product.name;
  const metaDescription =
    product.seo?.metaDescription ||
    htmlToMetaDescription(product.description ?? "");

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      url: `/product/${slug}`,
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: productImageUrl,
          alt: product.name,
        },
      ],
      site_name: "Couvz",
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [productImageUrl],
    },
    alternates: {
      canonical: `/product/${slug}`,
    },
    additionalMetaTags: [
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
    ],
  };
}

export default async function Page(props: PageProps) {
  const params = await props.params;

  const { domain, slug } = params;

  const product = await getProductBySlug(slug, domain);

  if (!product) {
    notFound();
  }

  return <SingleProductPage product={product} />;
}
