import { Suspense } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import AfterSchoolClock from "@/app/components/after-school-clock";
import HomePanelNavigator from "@/app/components/home-panel-navigator";
import {
  featuredProjects,
  getProjectDisplayCategory,
  getProjectPrimaryHref,
  isProjectGitHubLink,
} from "@/data/projects";
import RecentPosts, { RecentPostsMessage } from "@/app/components/recent-posts";

export const revalidate = 300;

export default async function Home() {
  await connection();

  return (
    <HomePanelNavigator>
      <section
        id="home-intro"
        aria-labelledby="home-intro-heading"
        className="home-panel-section home-intro"
        data-home-snap-section
      >
        <div className="home-hero-grid">
          <h1 id="home-intro-heading">
            <span>방과 후에도</span>
            <span>만드는 사람.</span>
          </h1>
          <div className="home-hero-aside">
            <p>
              서버와 게임을 만들고, 알고리즘을 풉니다. 그 과정에서 배운 것을
              기록합니다.
            </p>
          </div>
        </div>
        <AfterSchoolClock />
      </section>

      <section
        id="home-projects"
        aria-labelledby="home-projects-heading"
        className="home-panel-section home-ruled-section"
        data-home-snap-section
      >
        <header className="home-section-heading">
          <h2 id="home-projects-heading">주요 프로젝트</h2>
          <Link
            href="/projects"
            prefetch={false}
            className="home-section-link"
          >
            <span>모든 프로젝트</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </header>

        <div className="home-project-list">
          {featuredProjects.map((project, index) => {
            const href = getProjectPrimaryHref(project);
            const isGitHubLink = isProjectGitHubLink(project);
            const content = (
              <>
                <span className="home-project-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>
                <span className="home-project-category">
                  {getProjectDisplayCategory(project)}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 justify-self-end transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                  aria-hidden="true"
                />
              </>
            );

            return href ? (
              <a
                key={project.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  isGitHubLink
                    ? `${project.title} GitHub 저장소를 새 창에서 열기`
                    : `${project.title} 페이지를 새 창에서 열기`
                }
                className="home-project-row group"
              >
                {content}
              </a>
            ) : (
              <div
                key={project.id}
                className="home-project-row is-disabled group"
                aria-disabled="true"
              >
                {content}
              </div>
            );
          })}
        </div>
      </section>

      <section
        id="home-posts"
        aria-labelledby="home-posts-heading"
        className="home-panel-section home-ruled-section home-recent-section"
        data-home-snap-section
      >
        <header className="home-section-heading">
          <h2 id="home-posts-heading">최근 기록</h2>
          <Link href="/blog" prefetch={false} className="home-section-link">
            <span>전체 글 보기</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </header>

        <Suspense fallback={<RecentPostsMessage>최근 글을 불러오는 중입니다.</RecentPostsMessage>}>
          <RecentPosts />
        </Suspense>
      </section>
    </HomePanelNavigator>
  );
}
