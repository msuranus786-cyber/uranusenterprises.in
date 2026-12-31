import type { Metadata } from "next";
import { site } from "./data";

/** Per-page metadata. Next.js replaces (not merges) `openGraph` between
 *  segments, so each page must set its own or it shares the home page's
 *  title and URL when posted on WhatsApp or social media. */
export function pageMeta({
  title,
  description,
  path,
  absoluteTitle = false,
  image,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  image?: { url: string; width: number; height: number; alt: string };
}): Metadata {
  const images = [
    image ?? {
      url: "/opengraph-image",
      width: 1200,
      height: 630,
      alt: `${site.name} — ${site.tagline}`,
    },
  ];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
