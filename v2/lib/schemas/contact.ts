import { z } from "zod";

export const ContactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  message: z.string().min(10).max(2000),
  website: z.string().max(0).optional(), // honeypot — must be empty
});

export type ContactInput = z.infer<typeof ContactSchema>;
