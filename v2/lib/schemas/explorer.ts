import { z } from "zod";

export const ExplorerLocationTypeEnum = z.enum(["visited", "future"]);

export const ExplorerLocationCreateSchema = z.object({
  name: z.string().min(1).max(200),
  lat: z.number(),
  lng: z.number(),
  type: ExplorerLocationTypeEnum,
  description: z.string().optional(),
});

export const ExplorerLocationPatchSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  type: ExplorerLocationTypeEnum.optional(),
  description: z.string().optional(),
});

export const ExplorerLocationDeleteSchema = z.object({ id: z.string().uuid() });

export type ExplorerLocationCreate = z.infer<typeof ExplorerLocationCreateSchema>;
export type ExplorerLocationPatch = z.infer<typeof ExplorerLocationPatchSchema>;
