import type { MetadataRoute } from "next";
import { getServices } from "@/lib/db";
import { getProductsOrEmpty } from "@/lib/products";
import { productImageUrl } from "@/lib/product-shared";
import { areas } from "@/lib/areas";
import { siteUrl } from "@/lib/site-url";

// `lastModified` is only given where the real edit date is known. Stamping
// every page with the build time teaches search engines to ignore the field.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, products] = await Promise.all([getServices(), getProductsOrEmpty()]);

  const latestProduct = products.reduce<Date | undefined>(
    (latest, p) => (!latest || p.updatedAt > latest ? p.updatedAt : latest),
    undefined,
  );

  return [
    ...["", "/services", "/faq", "/areas", "/about", "/contact", "/feedback"].map((path) => ({
      url: `${siteUrl}${path}`,
    })),
    ...services.map((s) => ({
      url: `${siteUrl}/services/${s.slug}`,
      ...(s.updatedAt ? { lastModified: s.updatedAt } : {}),
    })),
    ...(products.length > 0
      ? [{ url: `${siteUrl}/products`, lastModified: latestProduct }]
      : []),
    ...products.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: p.updatedAt,
      images: p.images.map((i) => `${siteUrl}${productImageUrl(i, p.slug)}`),
    })),
    ...areas.map((a) => ({ url: `${siteUrl}/areas/${a.slug}` })),
  ];
}
