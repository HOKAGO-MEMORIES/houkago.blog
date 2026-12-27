import { beforeEach, describe, expect, it, vi } from "vitest";

const routeMocks = vi.hoisted(() => ({
  connection: vi.fn(),
  loadBackendPostPage: vi.fn(),
  loadBackendFeaturedPost: vi.fn(),
  loadBackendCategoryHighlights: vi.fn(),
}));

vi.mock("next/server", () => ({
  connection: routeMocks.connection,
}));

vi.mock("@/lib/backend-post-page-loader", () => ({
  loadBackendPostPage: routeMocks.loadBackendPostPage,
}));

vi.mock("@/lib/backend-category-highlights-loader", () => ({
  loadBackendCategoryHighlights: routeMocks.loadBackendCategoryHighlights,
}));

vi.mock("@/lib/backend-featured-post-loader", () => ({
  loadBackendFeaturedPost: routeMocks.loadBackendFeaturedPost,
}));

import BlogPage from "@/app/blog/page";

const featuredPost = {
  slug: "featured-post",
  title: "Featured Post",
  description: "featured",
  category: "development" as const,
  date: "2026-08-17",
  tags: [],
  featured: true,
};

const regularPost = {
  ...featuredPost,
  slug: "regular-post",
  title: "Regular Post",
  featured: false,
};

beforeEach(() => {
  vi.clearAllMocks();
  routeMocks.loadBackendPostPage.mockResolvedValue({
    posts: [featuredPost, regularPost],
    currentPage: 1,
    backendPage: 0,
    pageSize: 25,
    totalPages: 2,
    totalItems: 27,
    numberOfItems: 2,
    first: true,
    last: false,
    empty: false,
    outOfRange: false,
  });
  routeMocks.loadBackendFeaturedPost.mockResolvedValue(featuredPost);
  routeMocks.loadBackendCategoryHighlights.mockResolvedValue([]);
});

describe("blog listing route", () => {
  it("deduplicates the global featured post from the first archive page", async () => {
    const result = await BlogPage();

    expect(routeMocks.connection).toHaveBeenCalledOnce();
    expect(routeMocks.loadBackendPostPage).toHaveBeenCalledWith({
      frontendPage: 1,
      pageSize: 25,
    });
    expect(result.props.featuredPost.slug).toBe("featured-post");
    expect(result.props.posts.map((post: { slug: string }) => post.slug)).toEqual([
      "regular-post",
    ]);
    expect(result.props.totalItems).toBe(27);
  });

  it("keeps the latest featured post visible after it leaves page one", async () => {
    routeMocks.loadBackendPostPage.mockResolvedValue({
      posts: [regularPost],
      currentPage: 1,
      totalPages: 2,
      totalItems: 26,
    });
    const result = await BlogPage();
    expect(routeMocks.loadBackendFeaturedPost).toHaveBeenCalledOnce();
    expect(result.props.featuredPost).toEqual(featuredPost);
    expect(result.props.posts).toEqual([regularPost]);
    expect(result.props.totalItems).toBe(26);
  });

  it("does not promote a regular post when there is no featured post", async () => {
    routeMocks.loadBackendFeaturedPost.mockResolvedValue(undefined);
    routeMocks.loadBackendPostPage.mockResolvedValue({
      posts: [regularPost],
      currentPage: 1,
      backendPage: 0,
      pageSize: 25,
      totalPages: 1,
      totalItems: 1,
      numberOfItems: 1,
      first: true,
      last: true,
      empty: false,
      outOfRange: false,
    });

    const result = await BlogPage();

    expect(result.props.featuredPost).toBeUndefined();
    expect(result.props.posts).toEqual([regularPost]);
  });
});
