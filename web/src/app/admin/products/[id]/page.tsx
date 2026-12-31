import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import type { ProductFaq, ProductSpec } from "@/lib/product-shared";
import { ProductForm } from "../product-form";
import { getProductFormOptions } from "../form-options";

export default async function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  await requireAdminPage();
  const id = Number((await props.params).id);
  if (!Number.isInteger(id)) notFound();

  const [product, options] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          select: { id: true, alt: true },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        },
        datasheet: { select: { id: true, fileName: true } },
      },
    }),
    getProductFormOptions(),
  ]);
  if (!product) notFound();

  return (
    <>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-brand-600 hover:underline">
          ← Back to products
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Edit: {product.name}</h1>
        {product.published && (
          <a
            href={`/products/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm text-brand-600 hover:underline"
          >
            View on website
          </a>
        )}
      </div>
      <ProductForm
        {...options}
        product={{
          ...product,
          specs: product.specs as unknown as ProductSpec[],
          faqs: product.faqs as unknown as ProductFaq[],
        }}
      />
    </>
  );
}
