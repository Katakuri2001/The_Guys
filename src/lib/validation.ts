import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name.").max(100),
  email: z.string().trim().email("Enter a valid work email."),
  company: z.string().trim().min(2, "Tell us your company.").max(120),
  service: z.string().trim().min(2, "Choose a service.").max(100),
  message: z.string().trim().min(20, "Give us a little more detail.").max(3000),
  website: z.string().trim().max(0, "Spam check failed.").optional().default(""),
});

export const postInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(3).max(160),
  excerpt: z.string().trim().min(20).max(400),
  body: z.string().trim().min(80).max(50000),
  categoryId: z.string().trim().min(1),
  coverMediaId: z.string().trim().min(1).optional().or(z.literal("")),
  seoTitle: z.string().trim().min(10).max(80),
  seoDescription: z.string().trim().min(20).max(180),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  publishedAt: z.string().datetime().optional().or(z.literal("")),
});

export const caseStudyInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  client: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(180),
  serviceCategory: z.string().trim().min(2).max(120),
  challenge: z.string().trim().min(40).max(5000),
  strategy: z.string().trim().min(40).max(5000),
  execution: z.string().trim().min(40).max(5000),
  results: z.string().trim().min(40).max(5000),
  /* A testimonial is optional: concept/demo case studies deliberately ship
     without one, and the field must never be filled with invented client
     praise. Non-empty quotes still carry the minimum length guard. */
  testimonial: z.union([z.string().trim().min(20).max(2000), z.literal("")]).default(""),
  coverMediaId: z.string().trim().min(1).optional().or(z.literal("")),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  status: z.enum(["draft", "published", "archived"]),
  publishedAt: z.string().datetime().optional().or(z.literal("")),
  metrics: z.array(z.object({
    label: z.string().trim().min(1).max(80),
    value: z.string().trim().min(1).max(40),
  })).max(8).default([]),
});

export const packageInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2).max(80),
  priceMmk: z.number().int().min(0).max(1000000000),
  priceLabel: z.string().trim().min(1).max(40),
  items: z.array(z.string().trim().min(1).max(160)).min(1).max(20),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
});

export const mediaUploadSchema = z.object({
  altText: z.string().trim().max(300).optional().default(""),
});

export const serviceInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(2000),
  icon: z.string().trim().min(1).max(40).default("spark"),
  accent: z.string().trim().min(1).max(20).default("#c88e55"),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  isActive: z.boolean().default(true),
});

export function validationIssues(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.map(String),
    message: issue.message,
  }));
}
