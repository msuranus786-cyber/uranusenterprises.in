"use client";

import { useState } from "react";
import { productImageUrl, THUMB_SIZE, type ProductImageInfo } from "@/lib/product-shared";

/* eslint-disable @next/next/no-img-element -- photos are already resized and compressed on upload */

export function ProductGallery({ images, slug }: { images: ProductImageInfo[]; slug: string }) {
  const [index, setIndex] = useState(0);
  const main = images[index] ?? images[0];
  if (!main) return null;

  return (
    <div>
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
        <img
          key={main.id}
          src={productImageUrl(main, slug)}
          srcSet={`${productImageUrl(main, slug, "thumb")} ${Math.min(THUMB_SIZE, main.width)}w, ${productImageUrl(main, slug)} ${main.width}w`}
          sizes="(min-width: 1024px) 36rem, 92vw"
          alt={main.alt}
          width={main.width}
          height={main.height}
          fetchPriority={index === 0 ? "high" : "auto"}
          className="h-full w-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}: ${img.alt}`}
                aria-current={i === index}
                className={`block h-20 w-20 overflow-hidden rounded-xl border-2 bg-slate-50 ${
                  i === index ? "border-brand-600" : "border-slate-200 hover:border-brand-300"
                }`}
              >
                <img
                  src={productImageUrl(img, slug, "thumb")}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
