import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants";
import { db } from "@/db";
import { collections, products } from "@/db/schema";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // Revalidate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Fetch published products
    const publishedProducts = await db
      .select({
        slug: products.slug,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .where(eq(products.status, "published"));

    // Fetch published collections
    const publishedCollections = await db
      .select({
        slug: collections.slug,
        updatedAt: collections.updatedAt,
      })
      .from(collections);

    // Create product entries
    const productEntries = publishedProducts.map((product) => ({
      url: `${SITE_URL}/product/${product.slug}`,
      lastModified: product.updatedAt
        ? new Date(product.updatedAt)
        : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    // Create collection entries
    const collectionEntries = publishedCollections.map((collection) => ({
      url: `${SITE_URL}/collections/${collection.slug}`,
      lastModified: collection.updatedAt
        ? new Date(collection.updatedAt)
        : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    // Static pages
    const staticEntries: MetadataRoute.Sitemap = [
      {
        url: SITE_URL,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 1,
      },
      {
        url: `${SITE_URL}/shop`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
    ];

    return [...staticEntries, ...productEntries, ...collectionEntries];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // Return only static entries as fallback
    return [
      {
        url: SITE_URL,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 1,
      },
      {
        url: `${SITE_URL}/shop`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
    ];
  }
}
