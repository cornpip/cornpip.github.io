import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { abbreviations, kramdown, mathOnlyWhenEnabled } from './src/kramdown.mjs';
import { blogAssets } from './src/blog-assets.mjs';

export default defineConfig({
  site: 'https://cornpip.dev',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [blogAssets()],
  markdown: {
    shikiConfig: { theme: 'github-dark-default' },
    processor: unified({ smartypants: false, remarkPlugins: [remarkMath, mathOnlyWhenEnabled, abbreviations, kramdown], rehypePlugins: [rehypeKatex] }),
  },
});
