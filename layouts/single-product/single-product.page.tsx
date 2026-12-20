import Script from "next/script";
import type { SingleProduct } from "@/db/types/models.types";
import {
  ProductPrice,
  SoldOutBadge,
} from "../products/product-card/product-card.chunks";
import { ImagesGallery } from "./components/images-gallery";
import { ProductVariantProvider } from "./components/product-variant-context";
import { VariantSelector } from "./components/variant-selector";
import { generateProductSchema } from "./single-product.libs";

export default async function SingleProductPage({
  product,
}: {
  product: SingleProduct;
}) {
  const jsonLd = generateProductSchema(product);

  return (
    <div className="py-16">
      <Script
        dangerouslySetInnerHTML={jsonLd}
        id={product.slug || "Zaher-Product"}
        key="product"
        strategy="beforeInteractive"
        type="application/ld+json"
      />
      <div className="pb-32">
        <div className="container overflow-hidden min-h-96">
          <div className="grid lg:grid-cols-2 gap-10 ">
            <div className="overflow-hidden">
              {product.images && product.images.length > 0 && (
                <ImagesGallery
                  cover={product.images[0]}
                  images={product.images}
                />
              )}
            </div>
            <div className="space-y-4">
              <div className="flex justify-between flex-wrap gap-2 items-center">
                <h1 className="text-4xl font-bold">{product.name}</h1>
                <SoldOutBadge product={product} />
              </div>

              <ProductPrice
                className="justify-start"
                discount={product.discount}
                price={Number(product.price)}
              />
              {product.excerpt && (
                <div
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: product.excerpt || "",
                  }}
                />
              )}
              <ProductVariantProvider product={product}>
                <VariantSelector />
              </ProductVariantProvider>
              <div
                className="prose max-w-none"
                dangerouslySetInnerHTML={{
                  __html: product.description || "",
                }}
              />
              {/* Price Display */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
