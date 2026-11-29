// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://pasa-netizen.github.io',
  base: '/matematika',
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
