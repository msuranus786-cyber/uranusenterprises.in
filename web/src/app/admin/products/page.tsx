import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { inr } from "@/lib/data";
import { availabilityOf, productImageUrl } from "@/lib/product-shared";
import { ProductRowActions } from "./row-actions";

export default async function AdminProductsPage() {
  await requireAdminPage();
  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      price: true,
      availability: true,
      published: true,
      featured: true,
      images: {
        select: { id: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        take: 1,
      },
    },
  });

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} {products.length === 1 ? "product" : "products"},{" "}
            {products.filter((p) => p.published).length} shown on the website
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="shrink-0 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
        >
          + Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-slate-900">No products yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Add your first own-label product. The Products page appears in the website menu once one is published.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">Product</th>
                <th className="px-4 py-3 font-medium text-slate-600">Price</th>
                <th className="px-4 py-3 font-medium text-slate-600">Stock</th>
                <th className="px-4 py-3 font-medium text-slate-600">Website</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {p.images[0] && (
                          // eslint-disable-next-line @next/next/no-img-element -- pre-sized thumbnail from the database
                          <img
                            src={productImageUrl(p.images[0], p.slug, "thumb")}
                            alt=""
                            className="h-full w-full object-contain"
                          />
                        )}
                      </span>
                      <div>
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="font-medium text-slate-900 hover:text-brand-700"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.category}
                          {p.featured && " · On home page"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.price === null ? "On request" : inr(p.price)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{availabilityOf(p.availability).label}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.published ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.published ? "Published" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <ProductRowActions id={p.id} slug={p.slug} name={p.name} published={p.published} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
