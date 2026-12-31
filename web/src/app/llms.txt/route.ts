import { inr } from "@/lib/data";
import { getAllPackages, getServices, getSiteSettings } from "@/lib/db";
import { getProductsOrEmpty } from "@/lib/products";
import { areas } from "@/lib/areas";
import { siteUrl } from "@/lib/site-url";

// Plain-text business facts for AI assistants. Built from the database so the
// prices and products always match the pages. Google Search ignores this file.
export const dynamic = "force-static";

export async function GET() {
  const [site, services, packages, products] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getAllPackages(),
    getProductsOrEmpty(),
  ]);

  const text = `# ${site.name}

> ${site.city}-based technology and security services company (owner: ${site.owner}) for homes, shops, offices and small factories.

## Business facts

- Website: ${siteUrl}
- Phone: ${site.phoneDisplay}
- WhatsApp: https://wa.me/${site.whatsappNumber}
${site.email ? `- Email: ${site.email}\n` : ""}- Location: ${site.address}
- Hours: ${site.hours}
- No online payments. Customers enquire on WhatsApp, and get a free site survey and a quote before any work.

## Services and starting prices (INR)

${services.map((s) => `- [${s.title}](${siteUrl}/services/${s.slug}): from ${inr(s.startingPrice)}. ${s.features.join(", ")}.`).join("\n")}

## CCTV packages (INR)

${packages.map((p) => `- ${p.name}: ${inr(p.price)}. ${p.cameras}, ${p.recorder}, ${p.storage}, warranty ${p.warranty}.`).join("\n")}
${
  products.length > 0
    ? `\n## ${site.name} own-label products\n\n${products
        .map(
          (p) =>
            `- [${p.name}](${siteUrl}/products/${p.slug}): ${p.summary} Price: ${p.price === null ? "on request" : inr(p.price)}.`,
        )
        .join("\n")}\n`
    : ""
}
## Areas served

All of Chennai, including ${areas.map((a) => a.name).join(", ")}.

## Key pages

- [Services](${siteUrl}/services)
${products.length > 0 ? `- [Products](${siteUrl}/products)\n` : ""}- [FAQ](${siteUrl}/faq)
- [Areas served](${siteUrl}/areas)
- [Contact](${siteUrl}/contact)
- [About](${siteUrl}/about)
`;

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
