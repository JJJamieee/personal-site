import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { postFrontmatterSchema } from './lib/post-schema';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts/zh-tw' }),
  schema: postFrontmatterSchema,
});

export const collections = { posts };
