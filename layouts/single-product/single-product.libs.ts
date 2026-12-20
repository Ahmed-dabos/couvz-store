import { SITE_URL } from "@/constants";
import type { SingleProduct } from "@/db/types/models.types";
import { htmlToMetaDescription } from "@/lib/seo";
import { escapeJsonString, getPublicUrl } from "@/lib/utils";

export function generateProductSchema(product: SingleProduct) {
  const productImageUrl = getPublicUrl(product.images?.[0] || "", "studio");

  const productUrl = `${SITE_URL}/product/${product.slug}`;

  const schema = `{
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "${escapeJsonString(product.name)}",
      "image": "${productImageUrl}",
      "description": "${escapeJsonString(
        htmlToMetaDescription(
          product.description ||
            product.seo?.metaDescription ||
            product.name ||
            ""
        )
      )}",
      "brand": {
        "@type": "Brand",
        "name": "couvz"
      },
      "offers": {
        "@type": "Offer",
        "url": "${productUrl}",
        "priceCurrency": "SAR",
        "price": "${product.price}",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "couvz"
        }
      }
    }`;

  return {
    __html: `${schema}`,
  };
}
