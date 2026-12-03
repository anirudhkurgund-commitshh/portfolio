import { z } from "zod";

export const SkillLevelEnum = z.enum(["experienced", "familiar", "learning"]);

export const SkillCreateSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(100),
  level: SkillLevelEnum,
  order: z.number().int().default(0),
});

export const SkillPatchSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  category: z.string().min(1).max(100).optional(),
  level: SkillLevelEnum.optional(),
  order: z.number().int().optional(),
});

export const SkillDeleteSchema = z.object({ id: z.string().uuid() });

export type SkillCreate = z.infer<typeof SkillCreateSchema>;
export type SkillPatch = z.infer<typeof SkillPatchSchema>;
