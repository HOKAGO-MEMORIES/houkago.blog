import { describe, expect, it } from "vitest";
import {
  archiveProjects,
  featuredProjects,
  getProjectDisplayCategory,
  isProjectGitHubLink,
  projects,
  projectGroups,
} from "@/data/projects";

describe("project source of truth", () => {
  it("uses stable unique ids and hrefs", () => {
    expect(new Set(projects.map((project) => project.id)).size).toBe(
      projects.length,
    );
    const hrefs = projects.flatMap((project) =>
      project.href ? [project.href] : [],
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
        !project.href || project.href.startsWith("https://"),
      ),
    ).toBe(true);
    expect(projects.every((project) => project.href)).toBe(true);
    expect(archiveProjects.every(isProjectGitHubLink)).toBe(true);
  });

  it("keeps the requested featured project content and links", () => {
    const [glocare, nPick, zani, blogBackend] = featuredProjects;

    expect(glocare).toMatchObject({
      title: "글로케어 리뉴얼",
      description:
        "외국인 유학생의 교육·취업을 돕는 서비스에서 환불 응답이 끊겨도 직원이 취소 내역을 조회할 수 있게 했습니다.",
      category: "웹",
      href: "https://exultant-piper-0b9.notion.site/423f6cf893c5806382cce750208bb50a",
    });
    expect(isProjectGitHubLink(glocare)).toBe(false);

    expect(nPick).toMatchObject({
      title: "N-Pick",
      description:
        "뉴스 영상 검색 서비스에서 이전 작업자의 늦은 응답이 새 분석 결과를 덮어쓰지 않게 했습니다.",
      category: "웹",
      href: "https://exultant-piper-0b9.notion.site/N-Pick-3e9f6cf893c5812eb61bfd5f1044b13e",
    });
    expect(isProjectGitHubLink(nPick)).toBe(false);

    expect(zani).toMatchObject({
      title: "ZANI",
      description:
        "실시간 강의 플랫폼에서 녹음 전사가 중단되면 남은 구간만 이어서 처리하도록 했습니다.",
      category: "웹",
      href: "https://exultant-piper-0b9.notion.site/ZANI-3c7f6cf893c581029fedf5da5f37f6e5?source=copy_link",
    });
    expect(isProjectGitHubLink(zani)).toBe(false);
    expect(blogBackend).toMatchObject({
      title: "방과후 블로그 백엔드",
      description:
        "개인 기술 블로그에서 글 발행과 사이트 배포를 분리하고, 중단된 발행은 처리 기록을 바탕으로 복구할 수 있게 했습니다.",
      category: "웹",
      href: "https://github.com/HOKAGO-MEMORIES/houkago.server",
    });
    expect(isProjectGitHubLink(blogBackend)).toBe(true);
  });

  it("keeps the requested featured and archive display order", () => {
    expect(featuredProjects.map((project) => project.id)).toEqual([
      "glocare-renewal",
      "n-pick",
      "zani",
      "houkago-blog-backend",
    ]);
    expect(archiveProjects.map((project) => project.id)).toEqual([
      "boj-line123",
      "houkago-blog-frontend",
      "rail-lens",
      "salmanhae",
      "tteumbugi-bot-frontend",
      "tteumbugi-bot-backend",
      "the-way-home",
      "discord-gacha-bot",
      "legacy-github-blog",
    ]);
  });

  it("keeps the requested archive project content and links", () => {
    const [
      algorithm,
      blogFrontend,
      railLens,
      salmanhae,
      tteumbugiFrontend,
      tteumbugiBackend,
    ] = archiveProjects;

    expect(algorithm).toMatchObject({
      title: "알고리즘 문제 풀이",
      category: "알고리즘",
      href: "https://github.com/HOKAGO-MEMORIES/BOJ-line123",
    });

    expect(blogFrontend).toMatchObject({
      title: "방과후 블로그 프론트엔드",
      href: "https://github.com/HOKAGO-MEMORIES/houkago.blog",
    });
    expect(railLens).toMatchObject({
      title: "Rail Lens",
      category: "AI",
      href: "https://github.com/HOKAGO-MEMORIES/Rail-Lens",
    });
    expect(salmanhae).toMatchObject({
      title: "살만해",
      description:
        "자연어로 매물 추천, 실거래가 조회, 법률 상담을 한곳에서 해결하는 AI 에이전트 부동산 서비스입니다.",
      category: "웹",
      href: "https://github.com/ssafy-salman/salmanhae",
    });
    expect(tteumbugiFrontend).toMatchObject({
      title: "뜸부기봇 프론트엔드",
      description:
        "DJMAX 성과를 분석해서 성과 향상에 적합한 곡을 추천하는 서비스 입니다.",
      category: "웹",
      href: "https://github.com/HOKAGO-MEMORIES/tteumbugi-bot",
    });
    expect(tteumbugiBackend).toMatchObject({
      title: "뜸부기봇 백엔드",
      category: "웹",
      href: "https://github.com/HOKAGO-MEMORIES/djmax-song-recommender",
    });
    expect(JSON.stringify(projects)).not.toContain("v-archive.net");
  });

  it("keeps source categories while simplifying featured display labels", () => {
    const featuredCategories = ["웹", "웹", "웹", "웹"];
    expect(featuredProjects.map((project) => project.category)).toEqual(
      featuredCategories,
    );
    expect(featuredProjects.map(getProjectDisplayCategory)).toEqual(
      featuredCategories,
    );
    expect(archiveProjects.map(getProjectDisplayCategory)).toEqual(
      archiveProjects.map((project) => project.category),
    );
  });
});
