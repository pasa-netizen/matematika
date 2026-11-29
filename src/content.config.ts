import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const temata = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/temata' }),
  schema: z.object({
    /** ID tématu z osnovy, např. "2.06" */
    tema: z.string(),
    nazev: z.string(),
    popis: z.string(),
  }),
});

export const collections = { temata };
