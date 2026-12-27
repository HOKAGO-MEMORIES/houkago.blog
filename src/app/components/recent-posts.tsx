import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { loadBackendPostPage } from "@/lib/backend-post-page-loader";
import { getPostRoute } from "@/lib/post-navigation";

export function RecentPostsMessage({ children }: { children: string }) {
  return (
    <p role="status" className="border-y border-[oklch(var(--border-strong))] py-12 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export default async function RecentPosts() {
  let page;
  try {
    page = await loadBackendPostPage({ frontendPage: 1, pageSize: 3 });
  } catch {
    console.warn("Home recent posts request failed.");
    return <RecentPostsMessage>최근 글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</RecentPostsMessage>;
  }
  const [leadPost, ...secondaryPosts] = page.posts;
  if (!leadPost) {
    return <RecentPostsMessage>공개된 최근 글이 아직 없습니다.</RecentPostsMessage>;
  }

  return (
    <div className="home-notes-grid">
      <Link
        href={getPostRoute(leadPost)}
        prefetch={false}
        className="home-note-lead group"
      >
        <div className="home-note-meta">
          <span>{leadPost.category}</span>
          <time dateTime={leadPost.date}>{leadPost.date}</time>
        </div>
        <h3>{leadPost.title}</h3>
        <p>{leadPost.description}</p>
        <span className="home-read-label">
          글 읽기
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1"
            aria-hidden="true"
          />
        </span>
      </Link>

      <div className="grid min-w-0 grid-rows-2">
        {secondaryPosts.map((post) => (
          <Link
            key={post.slug}
            href={getPostRoute(post)}
            prefetch={false}
            className="home-note-secondary group"
          >
            <div className="home-note-meta">
              <span>{post.category}</span>
              <time dateTime={post.date}>{post.date}</time>
            </div>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <ArrowRight
              className="absolute bottom-5 right-5 h-4 w-4 transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
