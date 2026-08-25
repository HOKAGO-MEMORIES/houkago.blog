import { describe, expect, it } from "vitest";
import {
  archiveProjects,
  featuredProjects,
  getProjectDisplayCategory,
  projects,
  projectGroups,
} from "@/data/projects";

describe("project source of truth", () => {
  it("uses stable unique ids and hrefs", () => {
    expect(new Set(projects.map((project) => project.id)).size).toBe(
      projects.length,
    );
    const hrefs = projects.flatMap((project) =>
      project.links.flatMap((link) => (link.href ? [link.href] : [])),
    );
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("partitions every project into a supported group", () => {
    expect(projects.every((project) => projectGroups.includes(project.group))).toBe(
      true,
    );
    expect(featuredProjects).toEqual(
      projects.filter((project) => project.group === "featured"),
    );
    expect(archiveProjects).toEqual(
      projects.filter((project) => project.group === "archive"),
    );
    expect(featuredProjects.length + archiveProjects.length).toBe(projects.length);
  });

  it("keeps project destinations explicit and external", () => {
    expect(
      projects.every((project) =>
        project.links.every(
          (link) =>
            !link.href ||
            (link.href.startsWith("https://") &&
              (link.kind === "website" || link.href.startsWith("https://github.com/"))),
        ),
      ),
    ).toBe(true);
  });

  it("keeps the requested featured project content and links", () => {
    const [zani, blog, algorithm] = featuredProjects;

    expect(zani).toMatchObject({
      title: "ZANI",
      description: "실시간 집중도 분석 및 개인화 리포트를 제공하는 AI 기반 강의 플랫폼",
      links: [{ label: "GitHub" }],
    });
    expect(blog).toMatchObject({
      title: "방과후 블로그",
      description: "지금 보고 있는 블로그입니다.",
      links: [
        {
          label: "프론트엔드",
          href: "https://github.com/HOKAGO-MEMORIES/houkago.blog",
        },
        {
          label: "백엔드",
          href: "https://github.com/HOKAGO-MEMORIES/houkago.server",
        },
      ],
    });
    expect(algorithm.title).toBe("알고리즘 문제 풀이");
  });

  it("keeps the requested featured and archive display order", () => {
    expect(featuredProjects.map((project) => project.id)).toEqual([
      "zani",
      "houkago-blog",
      "boj-line123",
    ]);
    expect(archiveProjects.map((project) => project.id)).toEqual([
      "rail-lens",
      "salmanhae",
      "tteumbugi-bot",
      "the-way-home",
      "discord-gacha-bot",
      "legacy-github-blog",
    ]);
  });

  it("keeps the requested archive project content and links", () => {
    const [railLens, salmanhae, tteumbugi] = archiveProjects;

    expect(railLens).toMatchObject({
      title: "Rail Lens",
      links: [
        {
          href: "https://github.com/HOKAGO-MEMORIES/Rail-Lens",
        },
      ],
    });
    expect(salmanhae).toMatchObject({
      title: "살만해",
      description: "AI 에이전트 기반 부동산 탐색 서비스입니다.",
      links: [
        {
          href: "https://github.com/ssafy-salman/salmanhae",
        },
      ],
    });
    expect(tteumbugi).toMatchObject({
      title: "뜸부기봇",
      links: [
        {
          label: "프론트엔드",
          href: "https://github.com/HOKAGO-MEMORIES/tteumbugi-bot",
        },
        {
          label: "백엔드",
          href: "https://github.com/HOKAGO-MEMORIES/djmax-song-recommender",
        },
        {
          label: "V-ARCHIVE",
          href: "https://v-archive.net/",
          kind: "website",
        },
      ],
    });
  });

  it("keeps source categories while simplifying featured display labels", () => {
    expect(featuredProjects.map((project) => project.category)).toEqual([
      "AI / 교육",
      "웹",
      "알고리즘",
    ]);
    expect(featuredProjects.map(getProjectDisplayCategory)).toEqual([
      "AI",
      "웹",
      "알고리즘",
    ]);
    expect(archiveProjects.map(getProjectDisplayCategory)).toEqual(
      archiveProjects.map((project) => project.category),
    );
  });
});
