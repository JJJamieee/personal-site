import { describe, expect, it } from 'vitest';
import { filterVisiblePosts } from '../../src/lib/posts';

describe('filterVisiblePosts', () => {
  const samplePosts = [
    { id: 'published', data: { draft: false } },
    { id: 'implicit-published', data: {} },
    { id: 'draft-post', data: { draft: true } },
  ];

  it('正式建置模式會排除 draft: true 的文章', () => {
    const result = filterVisiblePosts(samplePosts, false);
    expect(result.map((post) => post.id)).toEqual(['published', 'implicit-published']);
  });

  it('開發模式保留 draft: true 的文章', () => {
    const result = filterVisiblePosts(samplePosts, true);
    expect(result.map((post) => post.id)).toEqual([
      'published',
      'implicit-published',
      'draft-post',
    ]);
  });
});
