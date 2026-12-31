import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { THUMB_SIZE } from "@/lib/product-shared";

// The file name is only there for people and image search; the id decides what
// is served. A photo's bytes never change under the same id, so it can be
// cached for a year.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  const { id: rawId, file } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) return new Response(null, { status: 404 });

  const thumb = file.endsWith(`-${THUMB_SIZE}.jpg`);
  const image = await prisma.productImage.findUnique({
    where: { id },
    select: {
      data: !thumb,
      thumb,
      contentType: true,
      product: { select: { published: true } },
    },
  });
  if (!image) return new Response(null, { status: 404 });

  // Hidden products are visible to a signed-in admin only, and never cached.
  const isPublic = image.product.published;
  if (!isPublic && !(await getSession())) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(thumb ? image.thumb : image.data), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
