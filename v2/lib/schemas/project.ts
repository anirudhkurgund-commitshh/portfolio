import { z } from "zod";

export const ProjectCreateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  description: z.string().min(1),
  long_description: z.string().optional(),
  status: z
    .enum(["active", "in-development", "completed"])
    .default("in-development"),
  featured: z.boolean().default(false),
  cover_image: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  links: z.record(z.string()).optional(),
  is_draft: z.boolean().default(true),
});

export const ProjectPatchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  long_description: z.string().optional(),
  status: z
    .enum(["active", "in-development", "completed", "preview"])
    .optional(),
  featured: z.boolean().optional(),
  cover_image: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  links: z.record(z.string()).optional(),
  is_draft: z.boolean().optional(),
  published_at: z.string().nullable().optional(),
});

export type ProjectCreate = z.infer<typeof ProjectCreateSchema>;
export type ProjectPatch = z.infer<typeof ProjectPatchSchema>;
