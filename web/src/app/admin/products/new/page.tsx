import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { ProductForm } from "../product-form";
import { getProductFormOptions } from "../form-options";

export default async function NewProductPage() {
  await requireAdminPage();
  const options = await getProductFormOptions();

  return (
    <>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-brand-600 hover:underline">
          ← Back to products
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Add product</h1>
      </div>
      <ProductForm {...options} />
    </>
  );
}
