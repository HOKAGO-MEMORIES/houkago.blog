import { notFound, permanentRedirect } from "next/navigation";
import BlogListingPage from "@/app/blog/components/blog-listing-page";
import { loadBackendCategoryHighlights } from "@/lib/backend-category-highlights-loader";
import { loadBackendCategoryPostPage } from "@/lib/backend-category-post-loader";
import { parsePaginatedBlogPageParam } from "@/lib/backend-post-page-loader";
import {
  getCategoryPageRoute,
  isLegacyCategorySegment,
  resolveCategorySegment,
} from "@/lib/post-navigation";

export const revalidate = 300;

export function generateStaticParams(): Array<{ slug: string; page: string }> {
  return [];
}

export default async function BlogCategoryPaginationPage({
  params,
}: {
  params: Promise<{ slug: string; page: string }>;
}) {
  const { slug, page } = await params;
  const pageNumber = parsePaginatedBlogPageParam(page);
  const category = resolveCategorySegment(slug);

  if (!category || pageNumber === null || pageNumber <= 1) {
    notFound();
  }

  if (isLegacyCategorySegment(slug)) {
    permanentRedirect(getCategoryPageRoute(category, pageNumber));
  }

  const [pagination, categoryHighlights] = await Promise.all([
    loadBackendCategoryPostPage(category, pageNumber),
    loadBackendCategoryHighlights(),
  ]);

  if (pagination.outOfRange) {
    notFound();
  }

  return (
    <BlogListingPage
      posts={pagination.posts}
      totalItems={pagination.totalItems}
      currentPage={pagination.currentPage}
      totalPages={pagination.totalPages}
      getPageHref={(currentPage) => getCategoryPageRoute(category, currentPage)}
      categoryHighlights={categoryHighlights}
      activeCategory={category}
      emptyMessage="이 카테고리에 표시할 글이 없습니다."
    />
  );
}
