import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { siteUrl } from "@/lib/site-url";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response(null, { status: 404 });

  const sheet = await prisma.productDatasheet.findUnique({
    where: { id },
    select: { data: true, product: { select: { slug: true, published: true } } },
  });
  if (!sheet) return new Response(null, { status: 404 });

  const isPublic = sheet.product.published;
  if (!isPublic && !(await getSession())) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(sheet.data), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${sheet.product.slug}-datasheet.pdf"`,
      "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, no-store",
      // The product page, not the PDF, is the version search engines should show.
      Link: `<${siteUrl}/products/${sheet.product.slug}>; rel="canonical"`,
    },
  });
}
