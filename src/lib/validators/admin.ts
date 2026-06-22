import { z } from "zod";

export const contentItemSchema = z.object({
  id: z.uuid().optional(),
  entity: z.enum(["services", "pricing_packages", "projects", "testimonials", "faq_items"]),
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().trim().min(2).max(4000),
  price: z.string().trim().max(100).optional(),
  published: z.boolean().default(true),
  imageUrl: z.string().max(500).optional(),
  category: z.string().max(120).optional(),
  featured: z.boolean().default(false),
});

export const settingsSchema = z.object({
  studio_name: z.string().min(2).max(100),
  email: z.email(),
  phone: z.string().min(7).max(30),
  address: z.string().min(3).max(200),
  opening_hours: z.string().min(3).max(200),
  instagram_url: z.url().or(z.literal("")),
  hero_title: z.string().min(3).max(180),
  hero_subtitle: z.string().min(10).max(500),
  hero_cta_label: z.string().min(2).max(50),
  hero_image_url: z.string().min(1).max(500),
  about_title: z.string().min(3).max(180),
  about_body: z.string().min(10).max(1000),
});
