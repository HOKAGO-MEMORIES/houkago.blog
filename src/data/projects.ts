export const projectGroups = ["featured", "archive"] as const;

export type ProjectGroup = (typeof projectGroups)[number];

export type ProjectLink = Readonly<{
  label: string;
  href?: string;
  kind?: "repository" | "website";
}>;

export type Project = Readonly<{
  id: string;
  title: string;
  description: string;
  category: string;
  group: ProjectGroup;
  links: readonly ProjectLink[];
}>;

export const projects = [
  {
    id: "zani",
    title: "ZANI",
    description: "실시간 집중도 분석 및 개인화 리포트를 제공하는 AI 기반 강의 플랫폼",
    category: "AI / 교육",
    group: "featured",
    links: [{ label: "GitHub" }],
  },
  {
    id: "houkago-blog",
    title: "방과후 블로그",
    description: "지금 보고 있는 블로그입니다.",
    category: "웹",
    group: "featured",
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
  },
  {
    id: "boj-line123",
    title: "알고리즘 문제 풀이",
    description: "풀어낸 알고리즘 문제와 풀이 코드를 차곡차곡 모았습니다.",
    category: "알고리즘",
    group: "featured",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HOKAGO-MEMORIES/BOJ-line123",
      },
    ],
  },
  {
    id: "rail-lens",
    title: "Rail Lens",
    description:
      "구글 지도 스크린샷에서 지하철·철도 노선을 쉽게 파악하도록 돕는 2026 Google Cloud Study Jam 해커톤 출품작입니다.",
    category: "AI / 지도",
    group: "archive",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HOKAGO-MEMORIES/Rail-Lens",
      },
    ],
  },
  {
    id: "salmanhae",
    title: "살만해",
    description: "AI 에이전트 기반 부동산 탐색 서비스입니다.",
    category: "AI / 부동산",
    group: "archive",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ssafy-salman/salmanhae",
      },
    ],
  },
  {
    id: "tteumbugi-bot",
    title: "뜸부기봇",
    description:
      "DJMAX V-ARCHIVE OpenAPI를 활용해 성과 향상에 적합한 곡을 추천하는 서비스입니다.",
    category: "게임 / 추천",
    group: "archive",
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
  },
  {
    id: "the-way-home",
    title: "The Way Home",
    description: "대학 캡스톤 디자인으로 만든 2D 플랫폼 게임입니다.",
    category: "게임",
    group: "archive",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HOKAGO-MEMORIES/The-Way-Home-Scripts",
      },
    ],
  },
  {
    id: "discord-gacha-bot",
    title: "디스코드 가챠 봇",
    description: "제비뽑기와 팀 나누기를 도와주는 디스코드 봇입니다.",
    category: "도구",
    group: "archive",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HOKAGO-MEMORIES/Discord-Gacha-Bot",
      },
    ],
  },
  {
    id: "legacy-github-blog",
    title: "(구) 깃허브 블로그",
    description: "지금의 방과후 블로그 이전에 운영했던 기록 보관소입니다.",
    category: "아카이브",
    group: "archive",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HOKAGO-MEMORIES/hokago-memories.github.io",
      },
    ],
  },
] as const satisfies readonly Project[];

export const featuredProjects: readonly Project[] = projects.filter(
  (project) => project.group === "featured",
);

export const archiveProjects: readonly Project[] = projects.filter(
  (project) => project.group === "archive",
);

const featuredProjectCategoryLabels: Readonly<Record<string, string>> = {
  zani: "AI",
  "houkago-blog": "웹",
  "boj-line123": "알고리즘",
};

export function getProjectDisplayCategory(project: Project) {
  return featuredProjectCategoryLabels[project.id] ?? project.category;
}

export function getProjectPrimaryHref(project: Project) {
  return project.links.find((link) => link.href)?.href;
}
