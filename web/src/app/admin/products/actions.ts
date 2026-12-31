"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { processProductImage } from "@/lib/image";
import { productSchema, type ProductInput } from "@/lib/validation";
import { revalidateSite } from "@/lib/revalidate";

const MAX_IMAGES = 8;
const MAX_PDF_BYTES = 4 * 1024 * 1024;

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
export type SaveResult =
  | { ok: true; id: number; slug: string }
  | { ok: false; error: string; fields?: Record<string, string> };

function refresh() {
  revalidatePath("/admin/products");
  revalidateSite();
}

export async function saveProduct(id: number | null, input: ProductInput): Promise<SaveResult> {
  await requireAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fields };
  }

  const { modelNumber, seoTitle, seoDescription, serviceSlug, ...rest } = parsed.data;
  const data = {
    ...rest,
    modelNumber: modelNumber || null,
    seoTitle: seoTitle || null,
    seoDescription: seoDescription || null,
    serviceSlug: serviceSlug || null,
  };

  try {
    if (id === null) {
      const row = await prisma.product.create({ data, select: { id: true, slug: true } });
      refresh();
      return { ok: true, ...row };
    }

    const current = await prisma.product.findUnique({
      where: { id },
      select: { slug: true, previousSlugs: true },
    });
    if (!current) return { ok: false, error: "This product no longer exists." };

    const previousSlugs = new Set(current.previousSlugs);
    if (current.slug !== data.slug) previousSlugs.add(current.slug);
    previousSlugs.delete(data.slug);

    const row = await prisma.product.update({
      where: { id },
      data: { ...data, previousSlugs: [...previousSlugs] },
      select: { id: true, slug: true },
    });
    refresh();
    return { ok: true, ...row };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return {
        ok: false,
        error: "Please fix the highlighted fields.",
        fields: { slug: "Another product already uses this web address" },
      };
    }
    console.error("[products] Save failed", err);
    return { ok: false, error: "The product could not be saved. Please try again." };
  }
}

export async function setProductPublished(id: number, published: boolean) {
  await requireAdmin();
  await prisma.product.update({ where: { id }, data: { published } });
  refresh();
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  await prisma.product.delete({ where: { id } });
  refresh();
}

/** One photo per call, so a set of photos never hits the upload size limit. */
export async function addProductImage(
  productId: number,
  form: FormData,
): Promise<Result<{ id: number }>> {
  await requireAdmin();

  const file = form.get("file");
  const alt = String(form.get("alt") ?? "").trim().slice(0, 160);
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "No photo received." };

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { name: true, _count: { select: { images: true } } },
  });
  if (!product) return { ok: false, error: "This product no longer exists." };
  if (product._count.images >= MAX_IMAGES) {
    return { ok: false, error: `A product can have at most ${MAX_IMAGES} photos.` };
  }

  const img = await processProductImage(file);
  if (!img.ok) return img;

  const row = await prisma.productImage.create({
    data: {
      productId,
      alt: alt || product.name,
      width: img.width,
      height: img.height,
      contentType: img.contentType,
      data: img.data,
      thumb: img.thumb,
      sortOrder: product._count.images,
    },
    select: { id: true },
  });
  refresh();
  return { ok: true, id: row.id };
}

/** Save photo order and descriptions, and delete any photo left out of the list. */
export async function syncProductImages(
  productId: number,
  images: { id: number; alt: string }[],
): Promise<Result> {
  await requireAdmin();

  const ids = images.map((i) => i.id);
  if (ids.length > MAX_IMAGES || !ids.every(Number.isInteger)) {
    return { ok: false, error: "The photo list is not valid." };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { name: true },
  });
  if (!product) return { ok: false, error: "This product no longer exists." };

  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId, id: { notIn: ids } } }),
    ...images.map((img, sortOrder) =>
      prisma.productImage.updateMany({
        where: { id: img.id, productId },
        data: { sortOrder, alt: String(img.alt).trim().slice(0, 160) || product.name },
      }),
    ),
    prisma.product.update({ where: { id: productId }, data: { updatedAt: new Date() } }),
  ]);
  refresh();
  return { ok: true };
}

export async function setProductDatasheet(productId: number, form: FormData): Promise<Result> {
  await requireAdmin();

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "No PDF received." };
  if (file.size > MAX_PDF_BYTES) return { ok: false, error: "The PDF must be under 4 MB." };

  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return { ok: false, error: "The datasheet must be a PDF file." };
  }

  const sheet = { fileName: file.name.slice(0, 160), size: data.length, data };
  // Delete and recreate so the file gets a new address: the old one is cached for a year.
  await prisma.$transaction([
    prisma.productDatasheet.deleteMany({ where: { productId } }),
    prisma.productDatasheet.create({ data: { productId, ...sheet } }),
  ]);
  refresh();
  return { ok: true };
}

export async function removeProductDatasheet(productId: number): Promise<Result> {
  await requireAdmin();
  await prisma.productDatasheet.deleteMany({ where: { productId } });
  refresh();
  return { ok: true };
}
