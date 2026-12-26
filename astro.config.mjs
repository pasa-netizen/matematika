// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Při nasazení adresu dodá workflow z nastavení GitHub Pages (deploy.yml), takže přechod
// na vlastní doménu nevyžaduje změnu kódu. Na vlastní doméně je BASE_PATH prázdný = kořen webu.
const { SITE_ORIGIN, BASE_PATH } = process.env;

export default defineConfig({
  site: SITE_ORIGIN || 'https://pasa-netizen.github.io',
  base: BASE_PATH === undefined ? '/matematika' : BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [preact(), mdx()],
  markdown: {
    // matematika v textu: $…$ a $$…$$ vykreslí KaTeX
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { strict: false }]],
      // „chytré“ uvozovky by v češtině nadělaly anglické “ ”
      smartypants: false,
    }),
  },
});
