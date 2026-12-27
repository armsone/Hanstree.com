import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import { releaseDownloadPath } from "../../releases";
import { getIntroProject, type ProjectIcon } from "../catalog";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getIntroProject((await params).slug);
  return {
    title: project ? `${project.name} — 한스트리의 제품` : "제품 소개",
    description: project?.lead,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getIntroProject((await params).slug);
  if (!project) notFound();

  const ProjectIcon = project.icon;

  return (
    <main className="project-page">
      <SiteHeader currentPageName={project.name} />
      <article className="project-detail shell">
        <Link className="project-back" href="/#works-index">
          <span aria-hidden="true">←</span> 제품과 창작 공간 바로가기
        </Link>

        <header className="project-hero">
          <div className="project-icon-wrap">
            <ProjectIcon className="app-icon project-icon" width={52} height={52} aria-hidden="true" />
          </div>
          <div className="project-title-block">
            <p className="project-kicker">PROJECT INTRODUCTION</p>
            <h1>{project.name}</h1>
            <p className="project-english">{project.label}</p>
          </div>
        </header>

        <div className="project-body">
          <p className="project-lead">{project.lead}</p>
          <p className="project-description">{project.description}</p>
          {project.slug === "max-relay" && (
            <div className="project-actions">
              <a className="project-action-primary" href={releaseDownloadPath("Max-Relay")}>
                플러그인 다운로드
              </a>
              <a
                className="project-action-secondary"
                href="https://github.com/armsone/Max-Relay#readme"
                target="_blank"
                rel="noopener noreferrer"
              >
                설치 안내 보기
              </a>
            </div>
          )}
        </div>
      </article>
      <SiteFooter currentPageName={project.name} />
      <style>{`
        .project-page {
          min-height: 100vh;
          padding-bottom: 72px;
        }
        .project-detail {
          max-width: 920px;
          margin: 0 auto;
          padding: clamp(34px, 7vw, 84px) clamp(20px, 6vw, 64px) 56px;
        }
        .project-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 40px;
          color: var(--accent, #a74628);
          font-size: 0.82rem;
          font-weight: 650;
          text-decoration: none;
        }
        .project-back:hover {
          text-decoration: underline;
        }
        .project-hero {
          display: flex;
          align-items: center;
          gap: clamp(20px, 4vw, 34px);
          margin: clamp(28px, 5vw, 48px) 0 clamp(34px, 5vw, 52px);
        }
        .project-icon-wrap {
          flex: 0 0 auto;
          width: 92px;
          height: 92px;
          display: grid;
          place-items: center;
          border-radius: 26px;
          background: var(--paper, #f5f2eb);
          border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
          box-shadow: 0 10px 30px rgba(36, 38, 33, 0.06);
        }
        .project-icon {
          width: 52px;
          height: 52px;
          border-radius: 15px;
        }
        .project-kicker {
          margin: 0 0 10px;
          font: 700 0.68rem/1 var(--font-geist-mono), monospace;
          letter-spacing: 0.14em;
          color: var(--accent, #a74628);
          text-transform: uppercase;
        }
        .project-hero h1 {
          margin: 0;
          font-size: clamp(2.1rem, 5vw, 4.2rem);
          line-height: 1.02;
          letter-spacing: -0.055em;
          font-weight: 760;
          color: var(--ink, #242621);
        }
        .project-english {
          margin: 14px 0 0;
          color: var(--muted, #6e6d65);
          font-size: 0.92rem;
        }
        .project-body {
          max-width: 680px;
          padding-top: 34px;
          border-top: 1px solid var(--line, rgba(36, 38, 33, 0.12));
        }
        .project-lead {
          margin: 0 0 18px;
          font-size: clamp(1.12rem, 2vw, 1.38rem);
          line-height: 1.55;
          letter-spacing: -0.02em;
          font-weight: 650;
          color: var(--ink, #242621);
        }
        .project-description {
          margin: 0;
          font-size: clamp(0.95rem, 1.5vw, 1.05rem);
          line-height: 1.8;
          color: var(--ink-secondary, #4a4d45);
        }
        .project-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-top: 28px;
        }
        .project-action-primary,
        .project-action-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 44px;
          padding: 0 20px;
          border-radius: 999px;
          font-size: 0.92rem;
          font-weight: 650;
          text-decoration: none;
          transition: opacity 0.16s ease, border-color 0.16s ease, background-color 0.16s ease;
        }
        .project-action-primary {
          background: var(--accent, #a74628);
          color: #fff;
        }
        .project-action-primary:hover {
          opacity: 0.9;
        }
        .project-action-secondary {
          background: var(--paper, #f5f2eb);
          border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
          color: var(--ink, #242621);
        }
        .project-action-secondary:hover {
          border-color: var(--accent, #a74628);
          color: var(--accent, #a74628);
        }
        @media (max-width: 640px) {
          .project-hero {
            flex-direction: column;
            align-items: flex-start;
            gap: 24px;
          }
          .project-icon-wrap {
            width: 76px;
            height: 76px;
            border-radius: 22px;
          }
          .project-icon {
            width: 44px;
            height: 44px;
            border-radius: 13px;
          }
        }
      `}</style>
    </main>
  );
}
