import { cache } from "react";
import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Product, ProductFaq, ProductSpec } from "./product-shared";

const publicSelect = {
  id: true,
  slug: true,
  name: true,
  category: true,
  modelNumber: true,
  summary: true,
  description: true,
  price: true,
  availability: true,
  features: true,
  applications: true,
  specs: true,
  faqs: true,
  seoTitle: true,
  seoDescription: true,
  featured: true,
  serviceSlug: true,
  updatedAt: true,
  // Never select `data`/`thumb` here — the bytes are only read by the image route.
  images: {
    select: { id: true, alt: true, width: true, height: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  },
  datasheet: { select: { id: true, fileName: true, size: true } },
} satisfies Prisma.ProductSelect;

type Row = Prisma.ProductGetPayload<{ select: typeof publicSelect }>;

function toProduct(row: Row): Product {
  return {
    ...row,
    specs: row.specs as unknown as ProductSpec[],
    faqs: row.faqs as unknown as ProductFaq[],
  };
}

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/** Published products for the catalog pages. At runtime a database failure
 *  throws, so an outage can't get cached as an empty catalog or a 404. During
 *  `next build` it only warns, so the site still builds without a database. */
export const getProducts = cache(async (): Promise<Product[]> => {
  try {
    const rows = await prisma.product.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: publicSelect,
    });
    return rows.map(toProduct);
  } catch (err) {
    if (!isBuild) throw err;
    console.warn("[products] Database unavailable during build; catalog is empty.", err);
    return [];
  }
});

/** For pages where products are a bonus (home, navbar, services): never throws. */
export const getProductsOrEmpty = cache(async (): Promise<Product[]> => {
  try {
    return await getProducts();
  } catch (err) {
    console.error("[products] Could not load products.", err);
    return [];
  }
});

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const row = await prisma.product.findFirst({
    where: { slug, published: true },
    select: publicSelect,
  });
  return row ? toProduct(row) : null;
});

/** Current slug for a product that used to live at `slug`, if any. */
export async function findRenamedSlug(slug: string): Promise<string | null> {
  const row = await prisma.product.findFirst({
    where: { previousSlugs: { has: slug }, published: true },
    select: { slug: true },
  });
  return row?.slug ?? null;
}
