import { prisma } from "./prisma";
import {
  site as staticSite,
  services as staticServices,
  packages as staticPackages,
  type SiteSettings,
  type Service,
  type Package,
  type Review,
} from "./data";
import { cache } from "react";
import { publicLocation } from "./public-location";

// Each query tries the database first. If it fails (e.g. no Postgres running),
// it falls back to the hardcoded data so the site always works.
// Reviews are the exception: they have no fallback, because showing invented
// testimonials (or bringing back deleted ones) would mislead customers.

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await prisma.siteSettings.findFirst();
    if (row) return row;
  } catch {}
  return staticSite;
});

export const getServices = cache(async (): Promise<Service[]> => {
  try {
    const rows = await prisma.service.findMany({
      where: { available: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length) return rows as Service[];
  } catch {}
  return staticServices;
});

export const getService = cache(
  async (slug: string): Promise<Service | undefined> => {
    try {
      const row = await prisma.service.findUnique({ where: { slug } });
      if (row) return row as Service;
    } catch {}
    return staticServices.find((s) => s.slug === slug);
  }
);

export const getPackages = cache(
  async (serviceSlug: string): Promise<Package[]> => {
    try {
      const rows = await prisma.package.findMany({
        where: { serviceSlug },
        orderBy: { sortOrder: "asc" },
      });
      if (rows.length) return rows;
    } catch {}
    return staticPackages.filter((p) => p.serviceSlug === serviceSlug);
  }
);

export const getAllPackages = cache(async (): Promise<Package[]> => {
  try {
    const rows = await prisma.package.findMany({ orderBy: { sortOrder: "asc" } });
    if (rows.length) return rows;
  } catch {}
  return staticPackages;
});

// Only what the public site shows: never the phone number or a full address,
// because these objects are sent to the browser.
function toPublicReview(row: Review): Review {
  return {
    id: row.id,
    name: row.name,
    location: publicLocation(row.location),
    rating: row.rating,
    comment: row.comment,
    serviceSlug: row.serviceSlug,
    photos: row.photos,
  };
}

export const getReviews = cache(
  async (serviceSlug?: string): Promise<Review[]> => {
    try {
      const rows = await prisma.review.findMany({
        where: {
          approved: true,
          ...(serviceSlug ? { serviceSlug } : {}),
        },
        orderBy: { createdAt: "desc" },
        include: { photos: { select: { id: true, contentType: true } } },
      });
      return rows.map(toPublicReview);
    } catch {}
    return [];
  }
);

export const getAllReviews = cache(async (take?: number): Promise<Review[]> => {
  try {
    const rows = await prisma.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      include: { photos: { select: { id: true, contentType: true } } },
      ...(take ? { take } : {}),
    });
    return rows.map(toPublicReview);
  } catch {}
  return [];
});
