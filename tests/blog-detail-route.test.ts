import { beforeEach, describe, expect, it, vi } from "vitest";

const routeMocks = vi.hoisted(() => ({
  notFound: vi.fn(),
  permanentRedirect: vi.fn(),
  loadBackendPostDetail: vi.fn(),
  loadBackendCategoryPostPage: vi.fn(),
  loadBackendCategoryHighlights: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: routeMocks.notFound,
  permanentRedirect: routeMocks.permanentRedirect,
}));

vi.mock("@/lib/backend-post-detail-loader", () => ({
  loadBackendPostDetail: routeMocks.loadBackendPostDetail,
}));

vi.mock("@/lib/backend-category-post-loader", () => ({
  loadBackendCategoryPostPage: routeMocks.loadBackendCategoryPostPage,
}));

vi.mock("@/lib/backend-category-highlights-loader", () => ({
  loadBackendCategoryHighlights: routeMocks.loadBackendCategoryHighlights,
}));

vi.mock("@/components/mdx/blog-components", () => ({
  blogMDXComponents: {},
}));

vi.mock("@/components/mdx-content", () => ({
  MDXContent: () => null,
}));

import BlogSegmentPage, { generateMetadata } from "@/app/blog/[slug]/page";

const loadedDetail = {
  post: {
    slug: "synthetic-post",
    title: "Synthetic Post",
    description: "Backend detail route fixture.",
    category: "development" as const,
    date: "2026-08-17",
    updated: "2026-08-18",
    tags: ["backend", "detail"],
    thumbnail: "https://assets.example.test/assets/posts/synthetic-post/cover.png",
    series: "Migration",
    featured: true,
    platform: "boj",
    problemId: "2342",
    rawBody: "# Runtime detail",
    assetBaseUrl: "https://assets.example.test/assets/posts/synthetic-post/",
    newerPost: {
      slug: "newer-post",
      title: "Newer Post",
      date: "2026-08-18",
    },
    olderPost: {
      slug: "older-post",
      title: "Older Post",
      date: "2026-08-16",
    },
  },
  mdxSource: {
    compiledSource: "return { default: function MDXContent() {} }",
    frontmatter: {},
    scope: {},
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  routeMocks.notFound.mockImplementation(() => {
    throw new Error("NEXT_NOT_FOUND");
  });
  routeMocks.permanentRedirect.mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
  routeMocks.loadBackendPostDetail.mockResolvedValue(loadedDetail);
  routeMocks.loadBackendCategoryHighlights.mockResolvedValue([]);
  routeMocks.loadBackendCategoryPostPage.mockResolvedValue({
    posts: [
      { ...loadedDetail.post, slug: "category-new" },
      { ...loadedDetail.post, slug: "category-old" },
    ],
    currentPage: 1,
    backendPage: 0,
    pageSize: 25,
    totalPages: 1,
    totalItems: 2,
    numberOfItems: 2,
    first: true,
    last: true,
    empty: false,
    outOfRange: false,
  });
});

describe("blog detail route backend cutover", () => {
  it("decodes the route parameter once for the detail and its metadata", async () => {
    const slug = "정렬_알고리즘-1.0";
    routeMocks.loadBackendPostDetail.mockResolvedValue({
      ...loadedDetail,
      post: { ...loadedDetail.post, slug },
    });
    const params = Promise.resolve({ slug: encodeURIComponent(slug) });
    const metadata = await generateMetadata({ params });
    await BlogSegmentPage({ params });
    expect(routeMocks.loadBackendPostDetail.mock.calls).toEqual([[slug], [slug]]);
    expect(metadata.alternates?.canonical).toBe(`/blog/${encodeURIComponent(slug)}`);
  });

  it.each(["%25ZZ", "%E0%A4%A", "%2F", "a%20b", "CS", "..", "a".repeat(201)])(
    "returns not found before loading an invalid slug %s",
    async (slug) => {
      const params = Promise.resolve({ slug });
      expect(await generateMetadata({ params })).toEqual({});
      await expect(BlogSegmentPage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
      expect(routeMocks.loadBackendPostDetail).not.toHaveBeenCalled();
    },
  );

  it("keeps reserved category segments on the backend category branch", async () => {
    const result = await BlogSegmentPage({
      params: Promise.resolve({ slug: "algorithm" }),
    });

    expect(result.props.activeCategory).toBe("algorithm");
    expect(routeMocks.loadBackendCategoryPostPage).toHaveBeenCalledWith("algorithm", 1);
    expect(result.props.posts.map((post: { slug: string }) => post.slug)).toEqual([
      "category-new",
      "category-old",
    ]);
    expect(routeMocks.loadBackendPostDetail).not.toHaveBeenCalled();
  });

  it("uses backend category totals in category metadata", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "algorithm" }),
    });

    expect(metadata.description).toContain("2개");
    expect(routeMocks.loadBackendCategoryPostPage).toHaveBeenCalledWith("algorithm", 1);
  });

  it("renders a known empty category instead of treating it as an error", async () => {
    routeMocks.loadBackendCategoryPostPage.mockResolvedValue({
      posts: [],
      currentPage: 1,
      backendPage: 0,
      pageSize: 25,
      totalPages: 0,
      totalItems: 0,
      numberOfItems: 0,
      first: true,
      last: true,
      empty: true,
      outOfRange: false,
    });

    const result = await BlogSegmentPage({
      params: Promise.resolve({ slug: "development" }),
    });

    expect(result.props.posts).toEqual([]);
    expect(routeMocks.notFound).not.toHaveBeenCalled();
    expect(routeMocks.loadBackendPostDetail).not.toHaveBeenCalled();
  });

  it("redirects legacy category segments to development", async () => {
    await expect(
      BlogSegmentPage({ params: Promise.resolve({ slug: "blog" }) }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(routeMocks.permanentRedirect).toHaveBeenCalledWith("/blog/development");
    expect(routeMocks.loadBackendPostDetail).not.toHaveBeenCalled();
  });

  it("renders a public post and metadata from the backend detail loader", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "synthetic-post" }),
    });
    const result = await BlogSegmentPage({
      params: Promise.resolve({ slug: "synthetic-post" }),
    });

    const article = result.props.children[1];
    const [breadcrumb, hero, layout] = article.props.children;

    expect(article.type).toBe("article");
    expect(article.props.className).toBe("post-detail-page");
    expect(breadcrumb.props.children[0].props.children).toBe("블로그");
    expect(hero.props.children[0].props.children[0].props.children).toBe(
      "DEVELOPMENT NOTE",
    );
    const contextRail = layout.props.children[0];
    const archiveLink = contextRail.props.children[0];

    expect(contextRail.props.className).toBe("post-detail-context-rail");
    expect(archiveLink.props).toMatchObject({
      className: "post-detail-back",
      href: "/blog",
    });
    expect(archiveLink.props.children[1]).toBe("아카이브로 돌아가기");
    const context = contextRail.props.children[1];
    const informationRows = context.props.children[1].props.children;
    expect(informationRows[1].props.children[0].props.children).toBe("플랫폼");
    expect(informationRows[1].props.children[1].props.children).toBe("BOJ");
    const navigation = article.props.children[3];
    expect(navigation.props).toMatchObject({
      olderPost: loadedDetail.post.olderPost,
      newerPost: loadedDetail.post.newerPost,
    });
    expect(metadata).toMatchObject({
      title: "Synthetic Post | 방과후 블로그",
      description: "Backend detail route fixture.",
      alternates: { canonical: "/blog/synthetic-post" },
      openGraph: {
        images: [
          {
            url: "https://assets.example.test/assets/posts/synthetic-post/cover.png",
            alt: "Synthetic Post",
          },
        ],
      },
    });
    expect(routeMocks.loadBackendPostDetail).toHaveBeenNthCalledWith(1, "synthetic-post");
    expect(routeMocks.loadBackendPostDetail).toHaveBeenNthCalledWith(2, "synthetic-post");
  });

  it("omits the platform row without creating problemId UI", async () => {
    routeMocks.loadBackendPostDetail.mockResolvedValue({
      ...loadedDetail,
      post: {
        ...loadedDetail.post,
        platform: undefined,
        problemId: "kept-in-domain-only",
      },
    });

    const result = await BlogSegmentPage({
      params: Promise.resolve({ slug: "synthetic-post" }),
    });
    const article = result.props.children[1];
    const context = article.props.children[2].props.children[0].props.children[1];
    const labels = context.props.children[1].props.children
      .filter(Boolean)
      .map((row: { props: { children: Array<{ props: { children: string } }> } }) =>
        row.props.children[0].props.children,
      );

    expect(labels).not.toContain("플랫폼");
    expect(labels).not.toContain("문제 번호");
  });

  it("maps only a missing backend detail result to notFound", async () => {
    routeMocks.loadBackendPostDetail.mockResolvedValue(null);

    await expect(
      BlogSegmentPage({ params: Promise.resolve({ slug: "missing-post" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(routeMocks.notFound).toHaveBeenCalledOnce();
  });
});
