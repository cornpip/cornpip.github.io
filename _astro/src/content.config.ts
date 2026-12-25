import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Korean and English versions of a post share the same id, for example 174.
const collection = (pattern: string[]) => defineCollection({
  loader: glob({
    base: '../_posts',
    pattern,
    generateId: ({ data }) => String(data.permalink).split('/').filter(Boolean).at(-1)!,
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.coerce.string()).default([]),
    excerpt: z.string().optional(),
    image: z.object({ path: z.string() }).optional(),
  }),
});

export const collections = {
  posts: collection(['**/*.md', '!**/*-en.md']),
  postsEn: collection(['**/*-en.md']),
};
