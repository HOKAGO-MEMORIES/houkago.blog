import { describe, expect, it, vi } from "vitest";

import {
  BackendFeaturedPostContractError,
  type BackendFeaturedPostPageFetcher,
  loadBackendFeaturedPost,
} from "@/lib/backend-featured-post-loader";
import type { BackendPostListItem, BackendPostPage } from "@/types/backend-post";
import {
  backendPostListItemFixture,
  backendPostPageFixture,
  emptyBackendPostPageFixture,
} from "./fixtures/backend-post";

function featuredPost(slug: string, title: string): BackendPostListItem {
  return {
    ...backendPostListItemFixture,
    slug,
    title,
    featured: true,
  };
}

function pageWith(content: readonly BackendPostListItem[]): BackendPostPage {
  return {
    ...backendPostPageFixture,
    content,
    totalElements: content.length,
    numberOfElements: content.length,
    empty: content.length === 0,
  };
}

describe("backend featured post loader", () => {
  it("requests featured page 0 with size 1 and 300-second revalidation", async () => {
    const fetchPage = vi
      .fn<BackendFeaturedPostPageFetcher>()
      .mockResolvedValue(pageWith([featuredPost("first", "First")]));

    await loadBackendFeaturedPost(fetchPage);

    expect(fetchPage).toHaveBeenCalledWith(
      { page: 0, size: 1, featured: true },
      { revalidate: 300 },
    );
  });

  it("returns the first matching post without sharing backend tags", async () => {
    const fetchPage = vi.fn<BackendFeaturedPostPageFetcher>().mockResolvedValue(
      pageWith([featuredPost("latest", "Latest")]),
    );

    const result = await loadBackendFeaturedPost(fetchPage);
    expect(result).toMatchObject({
      slug: "latest",
      date: backendPostListItemFixture.postDate,
      category: "development",
      featured: true,
    });
    expect(result?.tags).not.toBe(backendPostListItemFixture.tags);
  });

  it("omits the lead section when no post is featured", async () => {
    const fetchPage = vi
      .fn<BackendFeaturedPostPageFetcher>()
      .mockResolvedValue(emptyBackendPostPageFixture);

    await expect(loadBackendFeaturedPost(fetchPage)).resolves.toBeUndefined();
  });

  it("fails closed when the featured query returns a non-featured post", async () => {
    const fetchPage = vi.fn<BackendFeaturedPostPageFetcher>().mockResolvedValue(
      pageWith([
        { ...backendPostListItemFixture, slug: "regular", featured: false },
      ]),
    );

    await expect(loadBackendFeaturedPost(fetchPage)).rejects.toThrow(
      new BackendFeaturedPostContractError(
        "Featured query returned a non-featured post.",
      ),
    );
  });

  it("rejects responses that exceed the requested featured limit", async () => {
    const fetchPage = vi.fn<BackendFeaturedPostPageFetcher>().mockResolvedValue(
      pageWith([
        featuredPost("first", "First"),
        featuredPost("second", "Second"),
      ]),
    );

    await expect(loadBackendFeaturedPost(fetchPage)).rejects.toThrow(
      "Featured query returned more than one post.",
    );
  });
});
