// JSON-LD builders for structured data (rendered via <JsonLd />).
// Only real, visible data goes in here. Review ratings are deliberately left out
// of LocalBusiness: Google does not allow star markup for reviews a business
// publishes about itself.

import type { SiteSettings, Service, Package } from "./data";
import type { Faq } from "./faq";
import { siteUrl } from "./site-url";
import { areas } from "./areas";
import { availabilityOf, productImageUrl, type Product } from "./product-shared";

export function localBusinessSchema(site: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: site.name,
    url: siteUrl,
    image: `${siteUrl}/logo.jpg`,
    telephone: site.phoneDisplay,
    ...(site.email ? { email: site.email } : {}),
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    // Add `streetAddress`, `postalCode` and `geo` once the client confirms the
    // office address. Approximate coordinates would put the business in the wrong place.
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:30",
      closes: "20:00",
    },
    areaServed: [
      { "@type": "City", name: "Chennai" },
      ...areas.map((a) => ({ "@type": "Place" as const, name: `${a.name}, Chennai` })),
    ],
  };
}

export function serviceSchema(service: Service, site: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    serviceType: service.category,
    provider: { "@id": `${siteUrl}/#business`, "@type": "LocalBusiness", name: site.name },
    areaServed: [
      { "@type": "City", name: "Chennai" },
      ...areas.map((a) => ({ "@type": "Place" as const, name: `${a.name}, Chennai` })),
    ],
    url: `${siteUrl}/services/${service.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: service.startingPrice,
      availability: service.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
}

export function packageProductSchema(pkg: Package, site: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${pkg.name} CCTV Package`,
    image: `${siteUrl}/services/cctv-installation.jpg`,
    url: `${siteUrl}/services/${pkg.serviceSlug}`,
    description: pkg.features.join(", "),
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: pkg.price,
      availability: "https://schema.org/InStock",
    },
  };
}

export function websiteSchema(site: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: site.name,
    url: siteUrl,
    inLanguage: "en-IN",
    publisher: { "@id": `${siteUrl}/#business` },
  };
}

/** The catalog is own-label only, so the brand is always the business itself. */
export function productSchema(product: Product, site: SiteSettings) {
  const url = `${siteUrl}/products/${product.slug}`;
  const availability = availabilityOf(product.availability).schema;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    url,
    name: product.name,
    description: product.summary,
    category: product.category,
    brand: { "@type": "Brand", name: site.name },
    ...(product.modelNumber ? { model: product.modelNumber } : {}),
    ...(product.images.length
      ? { image: product.images.map((i) => `${siteUrl}${productImageUrl(i, product.slug)}`) }
      : {}),
    ...(product.specs.length
      ? {
          additionalProperty: product.specs.map((s) => ({
            "@type": "PropertyValue",
            name: s.label,
            value: s.value,
          })),
        }
      : {}),
    // Google requires a price inside an Offer, so there is no Offer without one.
    ...(product.price !== null
      ? {
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "INR",
            price: product.price,
            itemCondition: "https://schema.org/NewCondition",
            ...(availability ? { availability } : {}),
            seller: { "@id": `${siteUrl}/#business` },
          },
        }
      : {}),
  };
}

export function productListSchema(products: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${siteUrl}/products/${p.slug}`,
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

export function faqSchema(entries: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
