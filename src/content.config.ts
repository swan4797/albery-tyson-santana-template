import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schemas = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/schemas' }),
  schema: z.object({
    pageSlug: z.string(),
    displayName: z.string(),
    description: z.string().optional(),
    icon: z.string().optional(),
    sections: z.array(z.any()),
  }),
});

export const collections = { schemas };
