// Curated SEO title/description per service — hand-written to cover the
// specific search phrases customers actually use (e.g. "CCTV camera
// installation near me", "laptop repair", "biometric attendance system"),
// which the generic `service.title` alone doesn't capture.
// Any service without an entry here (e.g. a new one added via /admin) falls
// back to a template built from its own fields, so nothing ever breaks.

import { inr } from "./data";
import { clip } from "./product-shared";

export type ServiceSeo = {
  title: string;
  description: string;
  /** Page heading, when it should differ from "<service> in <city>". */
  heading?: string;
  /** Skip the "· Uranus Enterprises" suffix so the title fits in results. */
  absoluteTitle?: boolean;
};

export const serviceSeo: Record<string, ServiceSeo> = {
  "cctv-installation": {
    // Search Console: people type "cctv camera installation (price) in chennai".
    title: "CCTV Camera Installation in Chennai from {price}",
    absoluteTitle: true,
    heading: "CCTV Camera Installation in Chennai",
    description:
      "CCTV camera installation near you in Chennai — HD & 4K cameras, mobile viewing, night vision. Free site survey, packages from {price}. Enquire on WhatsApp.",
  },
  "biometric-access": {
    title: "Biometric Attendance & Access Control Systems in Chennai",
    absoluteTitle: true,
    heading: "Biometric Attendance & Access Control in Chennai",
    description:
      "Biometric fingerprint & face-recognition access control, smart door locks and attendance systems in Chennai. Free consultation, starts from {price}.",
  },
  "computer-services": {
    title: "Laptop & Computer Repair Service in Chennai from {price}",
    absoluteTitle: true,
    heading: "Laptop & Computer Repair Service in Chennai",
    description:
      "Laptop and computer repair, RAM/SSD upgrades and doorstep service in Chennai. Honest diagnosis, genuine parts, starts from {price}. WhatsApp us today.",
  },
  "site-works": {
    title: "Networking, CAT6 Cabling & UPS Installation in Chennai",
    absoluteTitle: true,
    heading: "Networking, CAT6 Cabling & Site Works in Chennai",
    description:
      "Structured networking, CAT5/CAT6 cabling and UPS installation for homes and offices in Chennai. Free site survey, starts from {price}.",
  },
  "home-automation": {
    title: "Home Automation in Chennai from {price} | Smart Home Setup",
    absoluteTitle: true,
    description:
      "Smart switches, lighting, gate automation and app-controlled home automation in Chennai. Add convenience & security, starting from {price}.",
  },
  "electrical-works": {
    title: "Electrical Works & House Wiring Services in Chennai",
    absoluteTitle: true,
    description:
      "Licensed electrical wiring, MCB panel upgrades, earthing & surge protection for homes and offices in Chennai. Starts from {price}. Free quote on WhatsApp.",
  },
};

export function getServiceSeo(
  slug: string,
  fallback: { title: string; tagline: string; description: string; city: string; startingPrice: number },
): ServiceSeo {
  const seo = serviceSeo[slug] ?? {
    title: `${fallback.title} in ${fallback.city}`,
    description: clip(`${fallback.tagline} ${fallback.description}`, 158),
  };
  // Prices are edited in the admin panel, so they are never typed into the copy.
  const price = inr(fallback.startingPrice);
  return {
    ...seo,
    title: seo.title.replace("{price}", price),
    description: seo.description.replace("{price}", price),
  };
}
