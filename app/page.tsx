import type { Metadata } from "next";
import Image from "./components/SiteImage";
import Link from "next/link";
import { AdvantageVisual, type AdvantageVariant } from "./components/AdvantageVisual";
import { AppIcon, AppStatus } from "./components/AppVisuals";
import { AndroidReleaseTracker } from "./components/AndroidReleaseTracker";
import { ContactReveal } from "./components/ContactReveal";
import { SiteCounter } from "./components/SiteCounter";
import { TestFlightInviteCard } from "./components/TestFlightAvailability";
import { TestFlightTracker } from "./components/TestFlightTracker";
import { apps, familyApps, findApp, productFamilies } from "./data";
import { appCardImage } from "./media";
import { testFlightBuilds } from "./testflight";
import { getSiteBrand } from "./site-brand";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import { HanToolCover } from "./components/HanToolMagazine";
import { projects } from "./projects/catalog";
import { getD1 } from "../db";
import { ensureSeedPost } from "./blog/seed";

type LatestPost = {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  coverImageUrl: string | null;
  publishedAt: string | null;
};

async function getLatestBlogPosts(): Promise<LatestPost[]> {
  try {
    await ensureSeedPost();
    const rows = await getD1()
      .prepare(
        `SELECT id, slug, title, category, summary, cover_image_url AS coverImageUrl,
                published_at AS publishedAt
         FROM blog_posts
         WHERE status = 'published' AND is_trashed = 0
         ORDER BY published_at DESC, id DESC
         LIMIT 3`
      )
      .all<LatestPost>();
    return rows.results ?? [];
  } catch {
    return [];
  }
}

const principleVisuals: AdvantageVariant[] = ["target-swing", "check-source", "devices-pair"];

export const dynamic = "force-dynamic";

const homeKoreanNames: Record<string, string> = {
  hantool: "한툴",
  "hanstree-workroom": "Hanstree-AI",
  nasfinder: "나스파인더",
  "super-thumbnail": "수퍼썸네일",
  hanclip: "한클립",
  hanai: "한양",
  stand: "스탠드",
  intosharp: "인투샾",
  button: "아워버튼",
  starmanager: "스타그램",
  "minecraft-server": "나스오에스",
  denimdex: "데님덱스",
  aibi: "아이비",
  ppabang: "빠방넷",
};

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getSiteBrand();
  const isNasFinder = brand.name === "NASFINDER";
  const shareImage = isNasFinder ? brand.icon : "/apps/hantool/guide-art/studio.webp";
  const title = isNasFinder
    ? brand.title
    : "Hanstree — 한툴 HanTool Mac 플래그십과 일상의 도구들";
  const description = isNasFinder
    ? "나스파인더의 기능과 지원 플랫폼, 최신 설치 정보를 한곳에서 확인하세요."
    : "Mac에서 웹 자료를 읽고 번역하고 캡처하는 한툴. 전체 사용 설명서와 한눈에 보는 팸플릿에서 기능과 사용 순서를 확인하세요. 한스트리가 직접 만들고 다듬는 앱과 도구를 한곳에서 만나보세요.";

  return {
    title,
    description,
    alternates: { canonical: brand.canonical },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: brand.koreanName,
      title,
      description,
      url: brand.canonical,
      images: [
        {
          url: shareImage,
          width: isNasFinder ? 1024 : 1440,
          height: isNasFinder ? 1024 : 810,
          alt: isNasFinder ? `${brand.koreanName}의 앱과 도구` : "책상 위 자료와 Mac 화면을 함께 살펴보는 한툴 소개 이미지",
        },
      ],
    },
  };
}

const platformTargetAliases = [
  ["iPhone", "iPad", "iOS", "iPadOS"], // Apple 모바일 제품군은 레코드당 1회
  ["Mac", "macOS"],
  ["Android"],
  ["Google TV"],
  ["Chrome"],
  ["네이버 웨일"],
  ["NasOS"],
  ["Synology NAS"],
];

function countPlatformTargets(platformName: string) {
  const matched = platformTargetAliases.filter((aliases) => aliases.some((alias) => platformName.includes(alias))).length;
  return Math.max(matched, 1); // Web · Swift Package · Kotlin/JVM 등 단일 레코드는 기본 1
}

function TestFlightInviteLinks() {
  return (
    <div className="testflight-invite-grid">
        {testFlightBuilds.filter((build) => build.publicBetaState !== "internalOnly").map((build) => {
        const app = findApp(build.slug);
        if (!app) return null;

        return <TestFlightInviteCard build={build} icon={<AppIcon app={app} />} key={build.slug} />;
      })}
    </div>
  );
}

export default async function Home() {
  const brand = await getSiteBrand();
  const isHanstree = brand.name !== "NASFINDER";
  const hantoolApp = findApp("hantool");
  const showHanToolCover = isHanstree && Boolean(hantoolApp);
  const workCount = apps.reduce(
    (total, app) => total + app.platforms.reduce((sum, platform) => sum + countPlatformTargets(platform.name), 0),
    9, // 기존 3개 + 프로젝트 6개
  );


  const mediaApp = findApp("nasfinder");
  const latestPosts = await getLatestBlogPosts();

  return (
    <main className="home-hanstree">
      <SiteHeader />

      {showHanToolCover && hantoolApp && <HanToolCover app={hantoolApp} />}

      <section className="works-index-hero shell reveal" id="works">
        <div className="works-index-intro">
          <div className="hero-intro-copy">
            <p className="eyebrow">{brand.name} · INDEPENDENT MAKER</p>
            {showHanToolCover ? (
              <h2>한스트리의 제품들<br /><span>어떤 일을 하고 싶으세요?</span></h2>
            ) : (
              <h1>한스트리의 제품들<br /><span>어떤 일을 하고 싶으세요?</span></h1>
            )}
            <p className="hero-lead">
              Mac에서 읽고 기록하는 한툴, NAS의 사진을 휴대전화로 여는 나스파인더, 영상을 다듬는 한클립. 지금 쓰는 기기와 하려는 일에 맞춰 제품을 살펴보세요.
            </p>
            <div className="hero-editorial-actions">
              <a className="editorial-btn editorial-btn-primary" href="#apps">
                용도별 제품 보기 <span aria-hidden="true">↓</span>
              </a>
              <a className="editorial-btn editorial-btn-secondary" href="#contact">
                만든 사람 이야기 <span aria-hidden="true">→</span>
              </a>
              <a className="editorial-btn editorial-btn-ghost" href="#works-index">
                아이콘 바로가기 <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className="hero-editorial-feature" aria-label="지금 눈여겨볼 제품과 공간">
            <Link className="editorial-feature-main" href="/space/hanstree" aria-label="한스트리 스튜디오 자세히 보기">
              <div className="editorial-feature-image-wrap">
                <Image
                  className="editorial-feature-image"
                  src="/hanstree/screen-art.jpg"
                  alt="한스트리 스튜디오 작업 공간"
                  width={1448}
                  height={1086}
                  priority={!showHanToolCover}
                  sizes="(max-width: 920px) 100vw, 42vw"
                />
                <span className="editorial-feature-tag">STUDIO SPACE</span>
              </div>
              <div className="editorial-feature-info">
                <div className="editorial-feature-meta">
                  <Image className="app-icon editorial-feature-symbol" src="/hanstree/studio-symbol-dark.jpeg" alt="" width={886} height={886} sizes="38px" />
                  <div>
                    <strong>한스트리 스튜디오</strong>
                    <small>Hanstree Studio · 창작 공간</small>
                  </div>
                </div>
                <span className="editorial-feature-arrow" aria-hidden="true">↗</span>
              </div>
            </Link>

            <div className="editorial-feature-sub-grid">
              {mediaApp && (
                <Link className="editorial-feature-sub" href={`/apps/${mediaApp.slug}`} aria-label={`${mediaApp.name} 제품 자세히 보기`}>
                  <div className="editorial-feature-sub-thumb">
                    <Image
                      src={appCardImage(mediaApp)}
                      alt={`${mediaApp.name} 대표 이미지`}
                      width={640}
                      height={427}
                      sizes="(max-width: 600px) 44vw, 20vw"
                      unoptimized
                    />
                    <AppIcon app={mediaApp} />
                  </div>
                  <div className="editorial-feature-sub-text">
                    <span className="editorial-sub-tag">MEDIA & STORAGE</span>
                    <strong>{homeKoreanNames[mediaApp.slug] ?? mediaApp.name}</strong>
                    <small>{mediaApp.tagline}</small>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>

        {latestPosts.length > 0 && (
          <section className="blog-home-section" aria-label="블로그 최신 이야기">
            <div className="blog-home-heading">
              <div>
                <p className="blog-home-eyebrow">BLOG &amp; ARTICLES</p>
                <h2 className="blog-home-title">블로그 최신 이야기</h2>
              </div>
              <Link href="/blog" className="blog-home-viewall">
                전체 글 보기 →
              </Link>
            </div>
            <div className="blog-home-grid">
              {latestPosts.map((post) => (
                <article key={post.slug} className="blog-home-card">
                  <Link href={`/blog/${post.slug}`} className="blog-home-card-link">
                    {post.coverImageUrl ? (
                      <div className="blog-home-card-thumb-wrap">
                        <img
                          src={post.coverImageUrl}
                          alt=""
                          className="blog-home-card-thumb"
                          loading="lazy"
                        />
                      </div>
                    ) : null}
                    <div className="blog-home-card-body">
                      <div className="blog-home-card-meta">
                        <span className="blog-badge">{post.category}</span>
                        {post.publishedAt ? (
                          <time dateTime={post.publishedAt.slice(0, 10)}>
                            {post.publishedAt.slice(0, 10)}
                          </time>
                        ) : null}
                      </div>
                      <h3 className="blog-home-card-title">{post.title}</h3>
                      <p className="blog-home-card-summary">{post.summary}</p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            <style>{`
              .blog-home-section {
                margin-top: 40px;
                margin-bottom: 32px;
                padding: 32px;
                background: #ffffff;
                border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
                border-radius: 28px;
                box-shadow: 0 4px 20px rgba(36, 38, 33, 0.04);
              }
              .blog-home-heading {
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
                margin-bottom: 24px;
                gap: 16px;
                flex-wrap: wrap;
              }
              .blog-home-eyebrow {
                margin: 0 0 6px;
                font: 700 0.68rem var(--font-geist-mono), monospace;
                letter-spacing: 0.12em;
                color: var(--accent, #a74628);
                text-transform: uppercase;
              }
              .blog-home-title {
                margin: 0;
                font-size: clamp(1.4rem, 2.4vw, 1.85rem);
                font-weight: 700;
                color: var(--ink, #242621);
                letter-spacing: -0.03em;
              }
              .blog-home-viewall {
                font-size: 0.88rem;
                font-weight: 600;
                color: var(--accent, #a74628);
                transition: color 0.2s;
                text-decoration: none;
              }
              .blog-home-viewall:hover {
                text-decoration: underline;
              }
              .blog-home-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 20px;
              }
              .blog-home-card {
                background: var(--paper, #f5f2eb);
                border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
                border-radius: 18px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
              }
              .blog-home-card:hover {
                transform: translateY(-3px);
                box-shadow: 0 8px 24px rgba(36, 38, 33, 0.08);
              }
              .blog-home-card-link {
                display: flex;
                flex-direction: column;
                height: 100%;
                text-decoration: none;
                color: inherit;
              }
              .blog-home-card-thumb-wrap {
                width: 100%;
                height: 170px;
                overflow: hidden;
                background: #e2ddd3;
              }
              .blog-home-card-thumb {
                width: 100%;
                height: 100%;
                object-fit: cover;
                transition: transform 0.3s ease;
              }
              .blog-home-card:hover .blog-home-card-thumb {
                transform: scale(1.03);
              }
              .blog-home-card-body {
                padding: 18px 20px;
                display: flex;
                flex-direction: column;
                flex-grow: 1;
              }
              .blog-home-card-meta {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 10px;
                font-size: 0.78rem;
                color: var(--muted, #6e6d65);
              }
              .blog-badge {
                display: inline-block;
                padding: 2px 8px;
                border-radius: 6px;
                background: var(--accent-tint, #fbf0eb);
                color: var(--accent, #a74628);
                font: 700 0.7rem var(--font-geist-mono), monospace;
                letter-spacing: 0.04em;
              }
              .blog-home-card-title {
                margin: 0 0 8px;
                font-size: 1.05rem;
                font-weight: 700;
                line-height: 1.35;
                color: var(--ink, #242621);
                letter-spacing: -0.02em;
              }
              .blog-home-card-summary {
                margin: 0;
                font-size: 0.85rem;
                line-height: 1.55;
                color: var(--ink-secondary, #4a4d45);
                display: -webkit-box;
                -webkit-line-clamp: 3;
                -webkit-box-orient: vertical;
                overflow: hidden;
              }
            `}</style>
          </section>
        )}

        <div className="hero-product-wall works-index-wall" id="works-index" aria-label="한스트리의 모든 제품과 공간">
          <div className="hero-product-wall-heading">
            <div>
              <p>THE FULL CATALOGUE</p>
              <h2>제품과 창작 공간 바로가기</h2>
            </div>
            <p className="works-wall-sub">아이콘을 누르면 각 제품과 작업의 소개 페이지로 바로 이동합니다.</p>
          </div>
          <div className="hero-product-grid" role="list">
            <Link className="hero-product hero-product-space" href="/space/hanstree" role="listitem" aria-label="한스트리 스튜디오 자세히 보기">
              <div className="hero-product-thumb-wrap">
                <Image className="app-icon hanstree-product-icon" src="/hanstree/studio-symbol-dark.jpeg" alt="" width={886} height={886} sizes="38px" />
              </div>
              <span className="hero-product-copy"><strong>한스트리 스튜디오</strong><small>Hanstree Studio</small></span>
            </Link>
            {apps.map((app) => (
              <Link className={`hero-product hero-product-${app.slug}`} href={`/apps/${app.slug}`} key={app.slug} role="listitem" aria-label={`${app.name} 제품 자세히 보기`}>
                <div className="hero-product-thumb-wrap">
                  <AppIcon app={app} />
                </div>
                <span className="hero-product-copy"><strong>{homeKoreanNames[app.slug] ?? app.name}</strong><small>{app.english}</small></span>
              </Link>
            ))}
            <Link className="hero-product hero-product-instagram" href="/space/hanstree/instagram" role="listitem" aria-label="먹탐자 Instagram 자세히 보기">
              <div className="hero-product-thumb-wrap">
                <Image className="app-icon" src="/instagram/meoktamja-hero.jpeg" alt="" width={960} height={638} sizes="38px" />
              </div>
              <span className="hero-product-copy"><strong>먹탐자</strong><small>Instagram · @armsone</small></span>
            </Link>
            <a className="hero-product hero-product-short" href="/short" role="listitem" aria-label="주소 줄이기 자세히 보기">
              <div className="hero-product-thumb-wrap">
                <svg className="app-icon" width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect width="38" height="38" rx="10" fill="url(#short-url-bg)" />
                  <defs>
                    <linearGradient id="short-url-bg" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#D96B43" />
                      <stop offset="1" stopColor="#A74628" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M16.4 21.6a4.2 4.2 0 0 1 0-5.94l3.18-3.18a4.2 4.2 0 0 1 5.94 5.94l-1.45 1.45"
                    stroke="#FFF8F4"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M21.6 16.4a4.2 4.2 0 0 1 0 5.94l-3.18 3.18a4.2 4.2 0 0 1-5.94-5.94l1.45-1.45"
                    stroke="#FFF8F4"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="hero-product-copy"><strong>주소 줄이기</strong><small>Short URL</small></span>
            </a>
            <Link className="hero-product hero-product-tmb" href="/tmb" role="listitem" aria-label="TMB (Tesla-MBMB) 자세히 보기">
              <div className="hero-product-thumb-wrap">
                <svg className="app-icon" width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect width="38" height="38" rx="10" fill="url(#tmb-car-bg)" />
                  <defs>
                    <linearGradient id="tmb-car-bg" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#2F3338" />
                      <stop offset="1" stopColor="#1B1D20" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M9.5 21.5l1.9-5.1A2.2 2.2 0 0 1 13.46 15h11.08a2.2 2.2 0 0 1 2.06 1.4l1.9 5.1"
                    stroke="#F5F2EB"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="8.5" y="20.5" width="21" height="5.5" rx="2" stroke="#F5F2EB" strokeWidth="2" />
                  <circle cx="13" cy="26.5" r="1.8" fill="#F5F2EB" />
                  <circle cx="25" cy="26.5" r="1.8" fill="#F5F2EB" />
                </svg>
              </div>
              <span className="hero-product-copy"><strong>TMB</strong><small>Tesla-MBMB</small></span>
            </Link>
            {projects.map((project) => (
              <Link
                className={`hero-product hero-product-${project.slug}`}
                href={project.href}
                key={project.slug}
                role="listitem"
                aria-label={`${project.name} 자세히 보기`}
              >
                <div className="hero-product-thumb-wrap">
                  <project.icon className="app-icon" width={38} height={38} aria-hidden="true" />
                </div>
                <span className="hero-product-copy"><strong>{project.name}</strong><small>{project.label}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="signal-bar" aria-label="사이트 요약">
        <div className="shell signal-grid">
          <p><strong>{String(workCount).padStart(2, "0")}</strong><span>지금 만날 수 있는 결과물</span></p>
          <p><strong>08</strong><span>iPhone · iPad · macOS · Android · Google TV · Web · NasOS · Windows</span></p>
          <p><strong>01</strong><span>한 사람의 꾸준한 기록</span></p>
        </div>
      </section>

      <section className="apps-section shell" id="apps">
        <div className="section-heading reveal">
          <div>
            <p className="eyebrow">THE APPS & TOOLS</p>
            <h2>용도별 제품 카탈로그</h2>
          </div>
          <p>
            직접 쓰려고 만들었기에 더 꼼꼼히 챙겼습니다.
            제품마다 한 줄 약속과 대표 이미지를 먼저 보고, 지원 기기와 받는 방법까지 바로 이어집니다.
          </p>
        </div>

        {/* 제품군 이동: 해시 링크만 사용해 직접 링크·키보드 포커스를 그대로 유지합니다. 목록을 지나는 동안 상단에 붙어 있어 어디서든 다른 제품군으로 건너뜁니다. */}
        <nav className="family-nav" aria-label="제품군 바로가기">
          <a href="#apps">전체 <small>{apps.length}</small></a>
          {productFamilies.map((family, familyIndex) => (
            <a href={`#family-${family.id}`} key={family.id}><b>{String(familyIndex + 1).padStart(2, "0")}</b>{family.name} <small>{familyApps(family).length}</small></a>
          ))}
        </nav>

        <div className="app-list">
          {productFamilies.map((family, familyIndex) => {
            const nextFamily = productFamilies[familyIndex + 1];
            return (
            // 제품군마다 details로 묶어 작은 화면에서 접어 둘 수 있게 합니다. 기본은 모두 펼침.
            <details className="app-family" id={`family-${family.id}`} key={family.id} open>
              <summary className="app-family-heading">
                <span className="app-family-index">{String(familyIndex + 1).padStart(2, "0")}</span>
                <span className="app-family-title"><small>{family.english}</small><strong>{family.name}</strong></span>
                <span className="app-family-summary">{family.summary} · {familyApps(family).length}개</span>
              </summary>
              {/* 제품군 안 빠른 이동: 큰 카드를 다 내리지 않고 아이콘·이름만 보고 바로 제품 페이지로 갑니다. */}
              <ul className="app-family-quick" aria-label={`${family.name} 제품 바로가기`}>
                {familyApps(family).map((app) => (
                  <li key={app.slug}>
                    <Link href={`/apps/${app.slug}`}><span className="app-family-quick-icon" aria-hidden="true"><AppIcon app={app} /></span><span>{homeKoreanNames[app.slug] ?? app.name}</span></Link>
                  </li>
                ))}
              </ul>
              <div className="app-family-list">
                {familyApps(family).map((app) => {
                  const index = apps.indexOf(app); // 전체 카탈로그 기준 번호를 이어갑니다
                  return (
                    <article className={`app-row app-row-${app.slug} reveal theme-${app.theme}`} key={app.slug}>
                      <div className="app-card-head">
                        <span className="app-card-index">{String(index + 1).padStart(2, "0")}</span>
                        <div className="app-title-line">
                          <AppIcon app={app} />
                          <div>
                            <p>{app.english}</p>
                            <h3>
                              <Link href={`/apps/${app.slug}`}>{homeKoreanNames[app.slug] ?? app.name}</Link>
                            </h3>
                          </div>
                        </div>
                      </div>
                      <p className="app-tagline">{app.tagline}</p>

                      <Link className="app-row-representative" href={`/apps/${app.slug}`} aria-label={`${app.name} 제품 자세히 보기`}>
                        <Image
                          src={appCardImage(app)}
                          alt={`${app.name} 대표 이미지`}
                          width={1280}
                          height={853}
                          sizes="(max-width: 600px) 100vw, (max-width: 920px) 50vw, 560px"
                          unoptimized
                        />
                        <span><small>REPRESENTATIVE SCENE</small><strong>{app.features[0]?.title ?? app.tagline}</strong></span>
                      </Link>

                      <div className="app-card-foot">
                        <div className="chip-row">
                          {app.platforms.map((platform) => (
                            <AppStatus key={platform.name} platform={platform} appSlug={app.slug} />
                          ))}
                        </div>
                        <Link className="editorial-detail-link" href={`/apps/${app.slug}`}>
                          제품 자세히 보기 <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="app-family-foot">
                <a className="app-family-top" href="#apps">제품군 목록으로 <span aria-hidden="true">↑</span></a>
                {nextFamily ? <a className="app-family-next" href={`#family-${nextFamily.id}`}>다음 · {nextFamily.name} <span aria-hidden="true">↓</span></a> : <a className="app-family-next" href="#testflight">TestFlight 체험으로 <span aria-hidden="true">↓</span></a>}
              </div>
            </details>
            );
          })}
        </div>
      </section>

      <section className="tmb-home-section shell reveal" aria-label="개인 프로젝트 소개">
        <Link className="tmb-home-banner" href="/tmb">
          <div className="tmb-home-copy">
            <p className="tmb-home-eyebrow">PERSONAL PROJECT · NOT FOR RELEASE</p>
            <h2 className="tmb-home-title">TMB <span>(Tesla-MBMB)</span></h2>
            <p className="tmb-home-desc">
              일하다 휴대전화를 꺼내지 않고 맥 메뉴 막대에서 내 차를 보고 싶어 만든 비공식 개인 프로젝트입니다.
              공개 배포는 하지 않지만, 만든 모습만 가볍게 소개합니다.
            </p>
            <span className="tmb-home-cta">
              만든 이야기 구경하기 <span aria-hidden="true">→</span>
            </span>
          </div>
          <div className="tmb-home-thumb-wrap" aria-hidden="true">
            <img
              className="tmb-home-thumb"
              src="/apps/tmb/screens/dashboard.png"
              alt=""
              width={912}
              height={1388}
              loading="lazy"
            />
          </div>
        </Link>
        <style>{`
          .tmb-home-section {
            margin-top: -56px;
            margin-bottom: 96px;
          }
          .tmb-home-banner {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            align-items: center;
            gap: 28px 40px;
            padding: 32px 38px;
            border-radius: 28px;
            background: var(--paper-card, #ffffff);
            border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
            box-shadow: 0 12px 36px rgba(36, 38, 33, 0.05);
            transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease), border-color 0.25s ease;
          }
          .tmb-home-banner:hover {
            transform: translateY(-3px);
            border-color: var(--line-strong, rgba(36, 38, 33, 0.22));
            box-shadow: 0 20px 48px rgba(36, 38, 33, 0.09);
          }
          .tmb-home-banner:focus-visible {
            outline: 2px solid var(--accent, #a74628);
            outline-offset: 3px;
          }
          .tmb-home-eyebrow {
            margin: 0 0 10px;
            font: 700 0.68rem/1 var(--font-geist-mono), monospace;
            letter-spacing: 0.13em;
            color: var(--accent, #a74628);
            text-transform: uppercase;
          }
          .tmb-home-title {
            margin: 0;
            font-size: clamp(1.7rem, 3vw, 2.35rem);
            line-height: 1.1;
            letter-spacing: -0.04em;
            font-weight: 740;
            color: var(--ink, #242621);
          }
          .tmb-home-title span {
            font-size: 0.62em;
            font-weight: 600;
            color: var(--muted, #6e6d65);
            letter-spacing: -0.02em;
          }
          .tmb-home-desc {
            margin: 12px 0 0;
            max-width: 580px;
            font-size: 0.94rem;
            line-height: 1.68;
            color: var(--ink-secondary, #4a4d45);
          }
          .tmb-home-cta {
            margin-top: 20px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            min-height: 44px;
            font-size: 0.88rem;
            font-weight: 700;
            color: var(--accent, #a74628);
          }
          .tmb-home-thumb-wrap {
            width: 148px;
            padding: 10px;
            border-radius: 20px;
            background: var(--paper-subtle, #eeeae1);
            border: 1px solid var(--line, rgba(36, 38, 33, 0.12));
            display: flex;
            justify-content: center;
          }
          .tmb-home-thumb {
            width: 100%;
            height: auto;
            max-height: 196px;
            object-fit: contain;
            border-radius: 12px;
            filter: drop-shadow(0 8px 18px rgba(36, 38, 33, 0.12));
          }
          @media (max-width: 720px) {
            .tmb-home-section {
              margin-top: -32px;
              margin-bottom: 72px;
            }
            .tmb-home-banner {
              grid-template-columns: 1fr;
              padding: 24px;
              gap: 20px;
            }
            .tmb-home-thumb-wrap {
              width: 124px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .tmb-home-banner {
              transition: none;
            }
          }
        `}</style>
      </section>

      <section className="testflight-section" id="testflight">
        <div className="shell">
          <div className="section-heading reveal">
            <div><p className="eyebrow">EARLY ACCESS</p><h2 className="section-brand-title"><img src="/brands/testflight.jpg" alt="TestFlight" /><span>iPhone·iPad TestFlight 현황</span></h2></div>
            <p>정식 공개 전 다음 버전을 iPhone·iPad에서 먼저 써 볼 수 있습니다. 지금 체험할 수 있는 앱과 남은 기간을 함께 보여드립니다.</p>
          </div>
          <TestFlightTracker builds={testFlightBuilds} />
        </div>
      </section>

      <section className="testflight-invite-section" id="downloads">
        <div className="shell">
          <div className="section-heading reveal">
            <div><p className="eyebrow">PUBLIC BETA LINKS</p><h2 className="section-brand-title"><img src="/brands/testflight.jpg" alt="TestFlight" /><span>iPhone·iPad 공개 베타 참여</span></h2></div>
            <p>앱별 공개 TestFlight 링크를 한곳에 모았습니다. 준비된 앱은 신청서 없이 바로 참여할 수 있습니다.</p>
          </div>
          <TestFlightInviteLinks />
        </div>
      </section>

      <section className="android-release-section" id="android-releases">
        <div className="shell">
          <div className="section-heading reveal">
            <div><p className="eyebrow">READY FOR ANDROID</p><h2 className="section-brand-title"><span className="android-title-icon"><img src="/brands/android.svg" alt="Android" /></span><span>Android APK 직접 설치</span></h2></div>
            <p>스토어를 거치지 않고, 원하는 제품의 아이콘을 골라 공식 최신판을 바로 받으세요. 출처와 APK 정보는 홈페이지가 확인한 경우에만 표시합니다.</p>
          </div>
          <div className="install-update-note reveal" style={{ marginBottom: 36 }}>
            <strong>앱 안 업데이트를 준비하고 있습니다</strong>
            <p>직접 배포하는 Mac·Android 앱은 다음 공개판부터 시작할 때 새 버전을 확인하고, 자동 다운로드를 켜거나 끌 수 있으며, 필요할 때 직접 확인하고 받을 수도 있습니다. iPhone·iPad TestFlight 앱은 TestFlight가 업데이트를 관리합니다.</p>
          </div>
          <AndroidReleaseTracker />
        </div>
      </section>

      <SiteCounter />

      <section className="principles shell reveal">
        <div className="principles-lead">
          <p className="eyebrow">BUILT WITH INTENT</p>
          <h2>소란스럽지 않게,<br />필요한 만큼<br />정확하게.</h2>
        </div>
        <div className="principle-grid">
          <article>
            <span>01</span>
            <div>
              <AdvantageVisual variant={principleVisuals[0]} />
              <h3>쓰임에서 시작합니다</h3>
              <p>기능의 수보다 사용자가 해결하려는 한 가지 일을 먼저 봅니다.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <AdvantageVisual variant={principleVisuals[1]} />
              <h3>진행 과정을 공개합니다</h3>
              <p>완성된 기능과 검증 중인 기능, 앞으로의 계획을 구분해 기록합니다.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <AdvantageVisual variant={principleVisuals[2]} />
              <h3>플랫폼에 자연스럽게</h3>
              <p>iOS, Android와 macOS 각각의 익숙한 방식과 접근성을 존중합니다.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="contact-band shell reveal" id="contact">
        <div>
          <p className="eyebrow">TALK WITH THE MAKER</p>
          <h2>마음에 드는 걸 써보고, 이야기해 주세요.</h2>
          <p className="maker-title"><strong>한병기</strong><span>바이브 코더</span></p>
          <p>저는 개발자가 아닙니다. 그래서 개발자보다 조금 낮춰 부르는 ‘코더’를 제 방식대로 붙였습니다. 거기에 바이브를 더해, 만들고 싶은 생각을 실제 앱으로 완성해 갑니다.</p>
          <p>버그 제보와 기능 제안은 공개된 GitHub 공간에서 함께 확인할 수 있습니다.</p>
        </div>
        <div className="contact-actions">
          <Link className="button button-light" href="https://github.com/armsone">
            GitHub에서 소통하기 <span aria-hidden="true">↗</span>
          </Link>
          <ContactReveal />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
