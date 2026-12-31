import { z } from "zod";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug")
  .max(80);

export const enquirySchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Invalid phone number"),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  serviceSlug: slug.optional().or(z.literal("")),
  requirement: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const feedbackSchema = z.object({
  name: z.string().trim().min(2).max(100),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),
  serviceSlug: slug.optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(2000),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug,
  category: z.string().trim().min(2).max(60),
  icon: z.enum(["cctv", "biometric", "computer", "network", "home", "electrical"]),
  gradient: z.string().trim().max(80),
  tagline: z.string().trim().max(160),
  description: z.string().trim().min(10).max(4000),
  startingPrice: z.number().int().min(0).max(10_000_000),
  available: z.boolean(),
  features: z.array(z.string().trim().max(160)).max(20),
  offerings: z.array(z.string().trim().max(160)).max(20),
  sortOrder: z.number().int().min(0).max(1000),
});

export const packageSchema = z.object({
  name: z.string().trim().min(1).max(80),
  serviceSlug: slug,
  cameras: z.string().trim().max(80),
  recorder: z.string().trim().max(80),
  storage: z.string().trim().max(80),
  installation: z.string().trim().max(80),
  warranty: z.string().trim().max(80),
  price: z.number().int().min(0).max(10_000_000),
  popular: z.boolean(),
  features: z.array(z.string().trim().max(160)).max(20),
  sortOrder: z.number().int().min(0).max(1000),
});

export const enquiryStatusSchema = z.enum([
  "new",
  "contacted",
  "completed",
  "closed",
]);

export const settingsSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().max(120),
  owner: z.string().trim().max(120),
  city: z.string().trim().max(80),
  tagline: z.string().trim().max(200),
  phoneDisplay: z.string().trim().max(30),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{10,15}$/, "Digits only, with country code (e.g. 9198xxxxxxx)"),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  address: z.string().trim().max(300),
  hours: z.string().trim().max(120),
  yearsExperience: z.number().int().min(0).max(100),
  customers: z.number().int().min(0).max(10_000_000),
  projects: z.number().int().min(0).max(10_000_000),
});

const lineList = (max: number) =>
  z.array(z.string().trim().min(1).max(200)).max(max);

export const productSchema = z.object({
  name: z.string().trim().min(3, "Enter the product name").max(120),
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use small letters, numbers and single dashes, e.g. solar-camera-4-lens",
    )
    .max(80),
  category: z.string().trim().min(2, "Enter a category").max(60),
  modelNumber: z.string().trim().max(80),
  summary: z
    .string()
    .trim()
    .min(20, "Write at least one full sentence")
    .max(400, "Keep the summary under 400 characters"),
  description: z.string().trim().min(20, "Write a short description").max(8000),
  price: z
    .number()
    .int("Use whole rupees")
    .min(1, "Leave empty for “Price on request”")
    .max(10_000_000)
    .nullable(),
  availability: z.enum(["in_stock", "out_of_stock", "pre_order", "enquire"]),
  features: lineList(30),
  applications: lineList(30),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Every specification needs a name").max(80),
        value: z.string().trim().min(1, "Every specification needs a value").max(300),
      }),
    )
    .max(60),
  faqs: z
    .array(
      z.object({
        q: z.string().trim().min(5, "Every FAQ needs a question").max(200),
        a: z.string().trim().min(5, "Every FAQ needs an answer").max(1500),
      }),
    )
    .max(20),
  seoTitle: z.string().trim().max(90),
  seoDescription: z.string().trim().max(200),
  serviceSlug: slug.or(z.literal("")),
  published: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(1000),
});

export type ProductInput = z.infer<typeof productSchema>;
