import type { Category } from "@/types/post";
import { getCategoryDescription } from "@/lib/site";

export const BLOG_CATEGORIES: readonly Category[] = ["algorithm", "cs", "development"];
export const POSTS_PER_PAGE = 25;
export type BlogCategoryFilter = Category | "all";

const LEGACY_CATEGORY_SEGMENTS = ["project", "blog"] as const;

const BLOG_CATEGORY_LABELS: Record<Category, string> = {
  algorithm: "알고리즘",
  cs: "CS",
  development: "개발",
};

export function isCategorySegment(segment: string): segment is Category {
  return BLOG_CATEGORIES.includes(segment as Category);
}

export function resolveCategorySegment(segment: string): Category | null {
  if (isCategorySegment(segment)) {
    return segment;
  }
  return LEGACY_CATEGORY_SEGMENTS.includes(
    segment as (typeof LEGACY_CATEGORY_SEGMENTS)[number],
  )
    ? "development"
    : null;
}

export function isLegacyCategorySegment(segment: string) {
  return LEGACY_CATEGORY_SEGMENTS.includes(
    segment as (typeof LEGACY_CATEGORY_SEGMENTS)[number],
  );
}

export function isPostSlug(value: string) {
  return (
    /^[\p{L}\p{N}\p{M}._-]{1,200}$/u.test(value) &&
    value !== "." &&
    value !== ".." &&
    resolveCategorySegment(value.toLowerCase()) === null
  );
}

export function parsePostSlugRouteParam(value: string): string | null {
  try {
    const slug = decodeURIComponent(value).normalize("NFC");
    return isPostSlug(slug) ? slug : null;
  } catch {
    return null;
  }
}

export function getPostRoute(post: { readonly slug: string }) {
  return `/blog/${encodeURIComponent(post.slug)}`;
}

export function getArchiveRoute(page = 1) {
  return page <= 1 ? "/blog" : `/blog/page/${page}`;
}

export function getCategoryRoute(category: Category) {
  return `/blog/${category}`;
}

export function getCategoryDisplayLabel(category: Category) {
  return BLOG_CATEGORY_LABELS[category];
}

export function getCategoryPageRoute(category: Category, page = 1) {
  return page <= 1 ? getCategoryRoute(category) : `/blog/${category}/page/${page}`;
}

export function getTagRoute(tag: string, page = 1) {
  const encodedTag = encodeURIComponent(tag);
  return page <= 1 ? `/blog/tag/${encodedTag}` : `/blog/tag/${encodedTag}/page/${page}`;
}

export function parseTagRouteParam(value: string): string | null {
  let tag: string;
  try {
    tag = decodeURIComponent(value);
  } catch {
    return null;
  }

  return tag.trim() ? tag : null;
}

export function getCategorySummary(category: Category) {
  return getCategoryDescription(category);
}
