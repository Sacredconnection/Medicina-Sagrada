import { fetchAll, wpFetch, wpCollection } from "@/lib/api";
import type { WordPressContent, WordPressMedia } from "@/lib/types";

export const HIDDEN_DEMO_POST_IDS = [10184, 500, 492] as const;
export const hiddenDemoPostIdsQuery = HIDDEN_DEMO_POST_IDS.join(",");

const embeddedQuery = {
  _embed: 1,
  status: "publish",
  exclude: hiddenDemoPostIdsQuery,
};

export async function getPageBySlug(slug: string) {
  const pages = await wpFetch<WordPressContent[]>(
    "wp/v2/pages",
    { ...embeddedQuery, slug, per_page: 1 },
    ["wordpress", "pages", `page:${slug}`],
  );
  return pages[0] ?? null;
}

export async function getPostBySlug(slug: string) {
  const posts = await wpFetch<WordPressContent[]>(
    "wp/v2/posts",
    { ...embeddedQuery, slug, per_page: 1 },
    ["wordpress", "posts", `post:${slug}`],
  );
  return posts[0] ?? null;
}

export async function getMediaByIds(ids: number[]) {
  if (!ids.length) return [];
  return wpFetch<WordPressMedia[]>(
    "wp/v2/media",
    { include: ids.join(","), per_page: Math.min(ids.length, 100) },
    ["wordpress", "media", ...ids.map((id) => `media:${id}`)],
  );
}

export async function getPostsByCategory(
  categoryId: number,
  page = 1,
  perPage = 12,
) {
  return wpFetch<WordPressContent[]>(
    "wp/v2/posts",
    { ...embeddedQuery, categories: categoryId, page, per_page: perPage },
    ["wordpress", "posts", `post-category:${categoryId}`],
  );
}

export type WordPressCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
};

export async function getPostTagBySlug(slug: string) {
  const tags = await wpFetch<WordPressCategory[]>("wp/v2/tags", { slug, per_page: 1 }, ["wordpress", "post-tags"]);
  return tags.find(tag => tag.slug === slug) ?? null;
}

export const getPostsByTag = (tagId: number, page = 1) =>
  wpCollection<WordPressContent>("wp/v2/posts", { ...embeddedQuery, tags: tagId, per_page: 12, page }, ["wordpress", "posts"]);

export const getAllPostTags = () => fetchAll(page =>
  wpFetch<WordPressCategory[]>("wp/v2/tags", { per_page: 100, page, hide_empty: true }, ["wordpress", "post-tags"]),
);

export async function getPostCategoryBySlug(slug: string) {
  const categories = await wpFetch<WordPressCategory[]>(
    "wp/v2/categories",
    { slug, per_page: 1 },
    ["wordpress", "post-categories", `post-category-slug:${slug}`],
  );
  return categories[0] ?? null;
}

export const getAllPages = () =>
  fetchAll((page) =>
    wpFetch<WordPressContent[]>(
      "wp/v2/pages",
      { status: "publish", per_page: 100, page },
      ["wordpress", "pages"],
    ),
  );

export const getAllPosts = () =>
  fetchAll((page) =>
    wpFetch<WordPressContent[]>(
      "wp/v2/posts",
      { status: "publish", exclude: hiddenDemoPostIdsQuery, per_page: 100, page },
      ["wordpress", "posts"],
    ),
  );

export async function getNextPost(postId: number) {
  const posts = await fetchAll(page => wpFetch<Pick<WordPressContent, "id" | "link" | "title">[]>(
    "wp/v2/posts",
    { status: "publish", exclude: hiddenDemoPostIdsQuery, _fields: "id,link,title", orderby: "date", order: "desc", per_page: 100, page },
    ["wordpress", "posts"],
  ));
  const index = posts.findIndex(post => post.id === postId);
  return index >= 0 && posts.length > 1 ? posts[(index + 1) % posts.length] : null;
}

export const getAllPostCategories = () =>
  fetchAll((page) =>
    wpFetch<WordPressCategory[]>(
      "wp/v2/categories",
      { per_page: 100, page },
      ["wordpress", "post-categories"],
    ),
  );
