import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** Delší popisky vyhledávače ve výsledcích uříznou. */
const MAX_POPIS = 160;

const temata = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/temata' }),
  schema: z
    .object({
      /** ID tématu z osnovy, např. "2.06" */
      tema: z.string(),
      /** nadpis stránky (h1) */
      nazev: z.string(),
      /** perex pod nadpisem */
      popis: z.string(),
      /** titulek do vyhledávačů: slova, která lidé hledají (příklady, vzorec, kalkulačka) */
      titulek: z.string().max(50),
      /** popisek do vyhledávačů; povinný, jen když je popis delší než MAX_POPIS */
      popisHledani: z.string().max(MAX_POPIS).optional(),
    })
    .refine((t) => t.popisHledani || t.popis.length <= MAX_POPIS, {
      message: `Popis má přes ${MAX_POPIS} znaků, doplň kratší popisHledani.`,
    }),
});

export const collections = { temata };
