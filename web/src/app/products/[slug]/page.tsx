import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { inr } from "@/lib/data";
import { getService, getSiteSettings } from "@/lib/db";
import { findRenamedSlug, getProduct, getProducts } from "@/lib/products";
import {
  availabilityOf,
  datasheetUrl,
  productImageUrl,
  productSeo,
} from "@/lib/product-shared";
import { pageMeta } from "@/lib/page-meta";
import { siteUrl } from "@/lib/site-url";
import { whatsappLink } from "@/lib/whatsapp";
import { breadcrumbSchema, faqSchema, productSchema } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { CheckIcon, DownloadIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProduct(slug);
  if (!product) return {};
  const seo = productSeo(product);
  const image = product.images[0];
  return pageMeta({
    ...seo,
    // Drop the brand suffix when it would push the title past what Google shows.
    absoluteTitle: seo.title.length > 39,
    path: `/products/${slug}`,
    image: image && {
      url: productImageUrl(image, slug),
      width: image.width,
      height: image.height,
      alt: image.alt,
    },
  });
}

const h2 = "text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl";

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const product = await getProduct(slug);
  if (!product) {
    const renamed = await findRenamedSlug(slug);
    if (renamed) permanentRedirect(`/products/${renamed}`);
    notFound();
  }

  const [site, all, service] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    product.serviceSlug ? getService(product.serviceSlug) : undefined,
  ]);

  const others = all.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 3);

  const availability = availabilityOf(product.availability);
  const cta = whatsappLink(
    { product: product.name, productUrl: `${siteUrl}/products/${slug}` },
    site.whatsappNumber,
  );
  const telHref = `tel:${site.phoneDisplay.replace(/[^0-9+]/g, "")}`;
  const paragraphs = product.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const specs = [
    { label: "Brand", value: site.name },
    ...(product.modelNumber ? [{ label: "Model number", value: product.modelNumber }] : []),
    ...product.specs,
  ];

  return (
    <>
      <JsonLd data={productSchema(product, site)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: product.name, path: `/products/${slug}` },
        ])}
      />
      {product.faqs.length > 0 && <JsonLd data={faqSchema(product.faqs)} />}

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <span className="text-slate-300">/</span>
          <Link href="/products" className="hover:text-brand-700">Products</Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-brand-700">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.images} slug={slug} />

          <div>
            <p className="text-sm font-semibold text-brand-600">
              {site.name} · {product.category}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">{product.summary}</p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="text-3xl font-extrabold text-brand-900">
                {product.price === null ? "Price on request" : inr(product.price)}
              </p>
              <p
                className={`text-sm font-medium ${
                  product.availability === "in_stock"
                    ? "text-green-700"
                    : product.availability === "out_of_stock"
                      ? "text-red-600"
                      : "text-slate-600"
                }`}
              >
                {availability.label}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={cta}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 text-base font-semibold text-white transition-all hover:bg-whatsapp-dark active:scale-95"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {product.price === null ? "Get price on WhatsApp" : "Enquire on WhatsApp"}
              </a>
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 px-6 py-3.5 text-base font-semibold text-brand-700 transition-all hover:bg-brand-50 active:scale-95"
              >
                <PhoneIcon className="h-5 w-5" />
                Call {site.phoneDisplay}
              </a>
            </div>

            {product.features.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="text-base font-bold text-brand-950">Key features</h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.datasheet && (
              <a
                href={datasheetUrl(product.datasheet, slug)}
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
              >
                <DownloadIcon className="h-4 w-4" />
                Download datasheet (PDF, {Math.max(1, Math.round(product.datasheet.size / 1024))} KB)
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14 lg:px-8">
        <div className="space-y-14">
          <section>
            <h2 className={h2}>About the {product.name}</h2>
            <div className="mt-4 max-w-prose space-y-4 text-base leading-relaxed text-slate-700">
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
          </section>

          {specs.length > 0 && (
            <section>
              <h2 className={h2}>Specifications</h2>
              <table className="mt-5 w-full border-collapse text-left text-sm sm:text-base">
                <caption className="sr-only">{product.name} specifications</caption>
                <tbody>
                  {specs.map((s) => (
                    <tr key={s.label} className="border-b border-slate-200 align-top">
                      <th scope="row" className="w-2/5 py-3 pr-4 font-semibold text-brand-950">{s.label}</th>
                      <td className="py-3 text-slate-700">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {product.faqs.length > 0 && (
            <section>
              <h2 className={h2}>Common questions</h2>
              <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {product.faqs.map((f) => (
                  <div key={f.q} className="py-5">
                    <dt className="text-base font-bold text-brand-950">{f.q}</dt>
                    <dd className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          {product.applications.length > 0 && (
            <section className="rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-brand-950">Where it is used</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {product.applications.map((a) => (
                  <li key={a} className="flex items-start gap-2.5">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl bg-brand-50 p-6">
            <h2 className="text-lg font-bold text-brand-950">Ask before you buy</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Send us your location and what you want to cover. We&apos;ll confirm the price,
              availability and whether this product suits your site. There is no online payment.
            </p>
            <p className="mt-3 text-sm text-slate-600">{site.hours}</p>
            {service && (
              <p className="mt-4 text-sm">
                <Link href={`/services/${service.slug}`} className="font-semibold text-brand-700 hover:underline">
                  See our {service.title} service
                </Link>
              </p>
            )}
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <h2 className={h2}>More {site.name} products</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md lg:hidden">
        <a
          href={cta}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-3.5 text-base font-semibold text-white"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {product.price === null ? "Get price on WhatsApp" : "Enquire on WhatsApp"}
        </a>
      </div>
    </>
  );
}
