import Link from "next/link";
import { inr } from "@/lib/data";
import { productImageUrl, type Product } from "@/lib/product-shared";
import { ArrowRightIcon, CctvIcon } from "./icons";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-xl"
    >
      <div className="flex aspect-square items-center justify-center overflow-hidden bg-slate-50">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- already resized and compressed on upload
          <img
            src={productImageUrl(image, product.slug, "thumb")}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CctvIcon className="h-16 w-16 text-slate-300" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-medium text-brand-600">{product.category}</p>
        <h3 className="mt-1 text-xl font-bold text-brand-950">{product.name}</h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {product.summary}
        </p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-lg font-extrabold text-brand-900">
            {product.price === null ? "Price on request" : inr(product.price)}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700">
            View details
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
