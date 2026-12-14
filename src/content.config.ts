import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts/zh-tw' }),
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    category: z.string().min(1),
    tags: z.array(z.string().min(1)).optional().default([]),
    description: z.string().optional().default(''),
    draft: z.boolean().optional().default(false),
  }),
});

export const collections = { posts };
