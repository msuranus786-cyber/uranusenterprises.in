// Product types and pure helpers. Safe to import from client components.

export type ProductSpec = { label: string; value: string };
export type ProductFaq = { q: string; a: string };

export type ProductImageInfo = {
  id: number;
  alt: string;
  width: number;
  height: number;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  modelNumber: string | null;
  summary: string;
  description: string;
  price: number | null;
  availability: string;
  features: string[];
  applications: string[];
  specs: ProductSpec[];
  faqs: ProductFaq[];
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean;
  serviceSlug: string | null;
  updatedAt: Date;
  images: ProductImageInfo[];
  datasheet: { id: number; fileName: string; size: number } | null;
};

export const availabilityOptions = [
  { value: "in_stock", label: "In stock", schema: "https://schema.org/InStock" },
  { value: "out_of_stock", label: "Out of stock", schema: "https://schema.org/OutOfStock" },
  { value: "pre_order", label: "Available to order", schema: "https://schema.org/BackOrder" },
  { value: "enquire", label: "Check availability with us", schema: null },
] as const;

export function availabilityOf(value: string) {
  return availabilityOptions.find((o) => o.value === value) ?? availabilityOptions[3];
}

export const THUMB_SIZE = 800;

export function productImageUrl(
  image: { id: number },
  slug: string,
  size: "full" | "thumb" = "full",
) {
  return `/product-images/${image.id}/${slug}${size === "thumb" ? `-${THUMB_SIZE}` : ""}.jpg`;
}

export function datasheetUrl(sheet: { id: number }, slug: string) {
  return `/product-files/${sheet.id}/${slug}-datasheet.pdf`;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** Cut text at a word boundary so meta descriptions don't end mid-word. */
export function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:–—-]+$/, "")}…`;
}

type SeoFields = Pick<Product, "name" | "summary"> & {
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export function productSeo(p: SeoFields) {
  return {
    title: p.seoTitle?.trim() || p.name,
    description: p.seoDescription?.trim() || clip(p.summary, 158),
  };
}
