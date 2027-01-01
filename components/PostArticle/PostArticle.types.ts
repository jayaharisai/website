import type { Post } from "@/lib/posts";

export type PostArticleProps = {
  post: Post;
  /** Its place in the list, which also decides its colours. */
  index: number;
  author: string;
};
