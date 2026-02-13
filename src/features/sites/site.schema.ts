import { z } from "zod";

export const CreateSiteSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
});

export type CreateSiteSchemaType = z.infer<typeof CreateSiteSchema>;

export const UpdateSiteSchema = z.object({
  id: z.string(),
  url: z.string().url("Please enter a valid URL"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
});

export type UpdateSiteSchemaType = z.infer<typeof UpdateSiteSchema>;

export const GenerateContentSchema = z.object({
  siteId: z.string(),
  targetKeyword: z
    .string()
    .min(1, "Keyword is required")
    .max(200, "Keyword is too long"),
  contentType: z.enum(["blog_post", "landing_page"]),
});

export type GenerateContentSchemaType = z.infer<typeof GenerateContentSchema>;
