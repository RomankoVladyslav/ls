import type { NewPost } from "../api/schemas/post.schema";

export function buildPost(overrides: Partial<NewPost> = {}): NewPost {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    userId: 1,
    title: `AQA post ${unique}`,
    body: `Created by automated test ${unique}`,
    ...overrides,
  };
}
