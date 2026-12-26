/** @vitest-environment jsdom */

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import ProjectsPage from "@/app/projects/page";
import { archiveProjects, featuredProjects, type Project } from "@/data/projects";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/backend-post-page-loader", () => ({
  loadBackendPostPage: async () => ({ posts: [] }),
}));

function renderPage(page: React.ReactElement) {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(page);
  return root;
}

function expectRows(
  rows: NodeListOf<HTMLElement>,
  projects: readonly Project[],
  first: number,
) {
  expect(rows).toHaveLength(projects.length);
  rows.forEach((row, index) => {
    const { title, description, href } = projects[index];
    expect(row).toBeInstanceOf(HTMLAnchorElement);
    expect(row.tabIndex).toBe(0);
    expect(row.firstElementChild?.textContent).toBe(
      String(first + index).padStart(2, "0"),
    );
    expect(row.querySelector("h3")?.textContent).toBe(title);
    expect(row.querySelector("p")?.textContent).toBe(description);
    expect(row.getAttribute("href")).toBe(href);
    expect(row.getAttribute("target")).toBe("_blank");
    expect(row.getAttribute("rel")?.split(" ")).toEqual(
      expect.arrayContaining(["noopener", "noreferrer"]),
    );
    const destination = href?.startsWith("https://github.com/")
      ? "GitHub 저장소를"
      : "페이지를";
    expect(row.getAttribute("aria-label")).toBe(
      `${title} ${destination} 새 창에서 열기`,
    );
  });
}

describe("project lists", () => {
  it("shows only the four featured projects and a link to the full index on Home", async () => {
    const root = renderPage(await Home());
    expect(root.querySelector('#home-projects a[href="/projects"]')).not.toBeNull();
    expectRows(root.querySelectorAll(".home-project-row"), featuredProjects, 1);
  });

  it("continues the featured numbering through archive entries 05–13 on /projects", () => {
    const root = renderPage(ProjectsPage());
    expect(root.querySelector("#featured-projects-heading + span")?.textContent)
      .toBe("04");
    expect(root.querySelector("#project-archive-heading + span")?.textContent)
      .toBe("09");
    expectRows(
      root.querySelectorAll(".project-index-row:not(.is-archive)"),
      featuredProjects,
      1,
    );
    expectRows(
      root.querySelectorAll(".project-index-row.is-archive"),
      archiveProjects,
      5,
    );
  });
});
