import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    lead: z.string(),
    group: z.enum(["start", "method", "reference"]),
    order: z.number(),
    icon: z.string(),
    updated: z.string(),
  }),
});

export const collections = { docs };
