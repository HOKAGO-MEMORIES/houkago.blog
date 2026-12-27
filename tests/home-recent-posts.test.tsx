import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import RecentPosts from "@/app/components/recent-posts";
import { loadBackendPostPage } from "@/lib/backend-post-page-loader";
import { adaptBackendPostPage } from "@/lib/backend-post-adapter";
import { backendPostPageFixture, emptyBackendPostPageFixture } from "./fixtures/backend-post";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/backend-post-page-loader", () => ({ loadBackendPostPage: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("home recent posts", () => {
  it("builds the home panels without awaiting the recent posts request", async () => {
    const home = await Home();
    expect(home.props.children.map((child: React.ReactElement<{ id: string }>) => child.props.id))
      .toEqual(["home-intro", "home-projects", "home-posts"]);
    expect(loadBackendPostPage).not.toHaveBeenCalled();
  });

  it("distinguishes a failed request from a successful empty result", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(loadBackendPostPage).mockRejectedValueOnce(new Error("response details"));
    expect(renderToStaticMarkup(await RecentPosts())).toContain("불러오지 못했습니다");
    expect(JSON.stringify(warning.mock.calls)).not.toContain("response details");
    vi.mocked(loadBackendPostPage).mockResolvedValueOnce(adaptBackendPostPage(emptyBackendPostPageFixture));
    expect(renderToStaticMarkup(await RecentPosts())).toContain("아직 없습니다");
  });

  it("requests the latest three and displays the backend order", async () => {
    vi.mocked(loadBackendPostPage).mockResolvedValueOnce(adaptBackendPostPage(backendPostPageFixture));
    const html = renderToStaticMarkup(await RecentPosts());
    expect(loadBackendPostPage).toHaveBeenCalledWith({ frontendPage: 1, pageSize: 3 });
    expect(html).toContain("home-note-lead");
    expect(html.indexOf("/blog/synthetic-post")).toBeLessThan(html.indexOf("/blog/nullable-post"));
  });
});
