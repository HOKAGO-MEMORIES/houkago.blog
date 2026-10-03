export const projectGroups = ["featured", "archive"] as const;

export type ProjectGroup = (typeof projectGroups)[number];

export type Project = Readonly<{
  id: string;
  title: string;
  description: string;
  category: string;
  group: ProjectGroup;
  href?: string;
}>;

export const projects = [
  {
    id: "n-pick",
    title: "N-Pick",
    description: "AI 기반 뉴스 영상 아카이빙 자동화 및 검색 보조 시스템",
    category: "웹",
    group: "featured",
    href: "https://exultant-piper-0b9.notion.site/N-Pick-3e9f6cf893c5812eb61bfd5f1044b13e",
  },
  {
    id: "zani",
    title: "ZANI",
    description: "실시간 집중도 분석 및 개인화 리포트를 제공하는 AI 기반 강의 플랫폼",
    category: "웹",
    group: "featured",
    href: "https://exultant-piper-0b9.notion.site/ZANI-3c7f6cf893c581029fedf5da5f37f6e5?source=copy_link",
  },
  {
    id: "houkago-blog-backend",
    title: "방과후 블로그 백엔드",
    description: "콘텐츠 동기화와 공개 API를 담당하는 방과후 블로그의 백엔드입니다.",
    category: "웹",
    group: "featured",
    href: "https://github.com/HOKAGO-MEMORIES/houkago.server",
  },
  {
    id: "boj-line123",
    title: "알고리즘 문제 풀이",
    description: "풀어낸 알고리즘 문제와 풀이 코드를 차곡차곡 모았습니다.",
    category: "알고리즘",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/BOJ-line123",
  },
  {
    id: "houkago-blog-frontend",
    title: "방과후 블로그 프론트엔드",
    description: "지금 보고 있는 방과후 블로그의 프론트엔드입니다.",
    category: "웹",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/houkago.blog",
  },
  {
    id: "rail-lens",
    title: "Rail Lens",
    description:
      "구글 지도 스크린샷에서 지하철·철도 노선을 쉽게 파악하도록 돕는 2026 Google Cloud Study Jam 해커톤 출품작입니다.",
    category: "AI",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/Rail-Lens",
  },
  {
    id: "salmanhae",
    title: "살만해",
    description:
      "자연어로 매물 추천, 실거래가 조회, 법률 상담을 한곳에서 해결하는 AI 에이전트 부동산 서비스입니다.",
    category: "웹",
    group: "archive",
    href: "https://github.com/ssafy-salman/salmanhae",
  },
  {
    id: "tteumbugi-bot-frontend",
    title: "뜸부기봇 프론트엔드",
    description:
      "DJMAX 성과를 분석해서 성과 향상에 적합한 곡을 추천하는 서비스 입니다.",
    category: "웹",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/tteumbugi-bot",
  },
  {
    id: "tteumbugi-bot-backend",
    title: "뜸부기봇 백엔드",
    description:
      "DJMAX V-ARCHIVE OpenAPI를 활용한 성과 분석과 곡 추천 기능을 제공하는 백엔드입니다.",
    category: "웹",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/djmax-song-recommender",
  },
  {
    id: "the-way-home",
    title: "The Way Home",
    description: "대학 캡스톤 디자인으로 만든 2D 플랫폼 게임입니다.",
    category: "게임",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/The-Way-Home-Scripts",
  },
  {
    id: "discord-gacha-bot",
    title: "디스코드 가챠 봇",
    description: "제비뽑기와 팀 나누기를 도와주는 디스코드 봇입니다.",
    category: "도구",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/Discord-Gacha-Bot",
  },
  {
    id: "legacy-github-blog",
    title: "(구) 깃허브 블로그",
    description: "지금의 방과후 블로그 이전에 운영했던 기록 보관소입니다.",
    category: "아카이브",
    group: "archive",
    href: "https://github.com/HOKAGO-MEMORIES/hokago-memories.github.io",
  },
] as const satisfies readonly Project[];

export const featuredProjects: readonly Project[] = projects.filter(
  (project) => project.group === "featured",
);

export const archiveProjects: readonly Project[] = projects.filter(
  (project) => project.group === "archive",
);

const featuredProjectCategoryLabels: Readonly<Record<string, string>> = {
  "houkago-blog-backend": "웹",
  "boj-line123": "알고리즘",
};

export function getProjectDisplayCategory(project: Project) {
  return featuredProjectCategoryLabels[project.id] ?? project.category;
}

export function getProjectPrimaryHref(project: Project) {
  return project.href;
}

export function isProjectGitHubLink(project: Project) {
  return project.href?.startsWith("https://github.com/") ?? false;
}
