import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { getProducts } from "@/lib/products";
import { slugify, type Product } from "@/lib/product-shared";
import { pageMeta } from "@/lib/page-meta";
import { breadcrumbSchema, productListSchema } from "@/lib/schema";
import { whatsappLink } from "@/lib/whatsapp";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { WhatsAppIcon } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const products = await getProducts();
  const categories = [...new Set(products.map((p) => p.category))].slice(0, 3);
  return {
    ...pageMeta({
      title: "Uranus CCTV & Security Products, Chennai",
      absoluteTitle: true,
      description: categories.length
        ? `${categories.join(", ")} under the Uranus Enterprises label. See photos and full specifications, then enquire on WhatsApp for price and availability.`
        : "Security and technology products under the Uranus Enterprises label, Chennai.",
      path: "/products",
    }),
    // An empty catalog has nothing worth indexing.
    ...(products.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ProductsPage() {
  const [products, site] = await Promise.all([getProducts(), getSiteSettings()]);

  const groups = new Map<string, Product[]>();
  for (const p of products) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);

  return (
    <>
      {products.length > 0 && <JsonLd data={productListSchema(products)} />}
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ])}
      />
      <PageHeader
        crumbs={[{ label: "Products" }]}
        title={`${site.name} products`}
        subtitle={`Our own-label CCTV and security products, sold directly by our team in ${site.city}. See the specifications and message us on WhatsApp for price and availability.`}
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {groups.size > 1 && (
          <nav aria-label="Product categories" className="mb-12 flex flex-wrap gap-2">
            {[...groups.keys()].map((c) => (
              <a
                key={c}
                href={`#${slugify(c)}`}
                className="rounded-full border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                {c}
              </a>
            ))}
          </nav>
        )}

        {products.length === 0 ? (
          <p className="text-base text-slate-600">
            Our product list is being updated. Message us on WhatsApp and we&apos;ll tell you what is available.
          </p>
        ) : (
          <div className="space-y-16">
            {[...groups].map(([category, items]) => (
              <section key={category} id={slugify(category)} className="scroll-mt-24">
                <h2 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">
                  {category}
                </h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-16 flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50 px-6 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-xl font-bold text-brand-950">Not sure which one suits your site?</h2>
            <p className="mt-1 text-sm text-slate-600">
              Tell us where you want to use it and we&apos;ll recommend the right product.
            </p>
          </div>
          <a
            href={whatsappLink({}, site.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 text-base font-semibold text-white transition-all hover:bg-whatsapp-dark active:scale-95"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
