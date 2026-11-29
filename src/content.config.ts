import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z
    .object({
      title: z.string().trim().min(1),
      description: z.string().trim().min(1),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      type: z
        .enum(["technical-review", "overview", "tutorial", "blog", "rambling"])
        .default("blog"),
      tags: z.array(z.string().trim().min(1)).default([]),
    })
    .refine(
      ({ pubDate, updatedDate }) => !updatedDate || updatedDate >= pubDate,
      {
        message: "updatedDate must not precede pubDate",
        path: ["updatedDate"],
      },
    ),
});

export const collections = { blog };
