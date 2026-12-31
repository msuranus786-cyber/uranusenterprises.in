import { prisma } from "@/lib/prisma";

export async function getProductFormOptions() {
  const [services, categories] = await Promise.all([
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      select: { slug: true, title: true },
    }),
    prisma.product.findMany({
      distinct: ["category"],
      orderBy: { category: "asc" },
      select: { category: true },
    }),
  ]);
  return { services, categories: categories.map((c) => c.category) };
}
