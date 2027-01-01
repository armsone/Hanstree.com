import type { ReactNode } from "react";
import Link from "next/link";
import { findApp } from "../data";
import { testFlightBuilds } from "../testflight";
import { AppIcon } from "./AppVisuals";
import { ContactReveal } from "./ContactReveal";
import { MakerHashReveal } from "./MakerHashReveal";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import Image from "./SiteImage";
import { TestFlightSummary } from "./TestFlightSummary";
import styles from "./MakerHome.module.css";

const featuredWorks = [
  {
    slug: "hantool",
    name: "한툴",
    kind: "번역과 화면 캡처",
    text: "화면을 캡처하고 필요한 글을 바로 번역합니다.",
    shot: { src: "/apps/hantool/screens/tools.png", width: 1800, height: 1132 },
  },
  {
    slug: "nasfinder",
    name: "나스파인더",
    kind: "사진·영상 관리",
    text: "NAS에 쌓인 사진과 영상을 찾고 정리합니다.",
    shot: { src: "/apps/nasfinder/screens/editor-mac.png", width: 2140, height: 1628 },
  },
  {
    slug: "hanclip",
    name: "한클립",
    kind: "짧은 영상 편집",
    text: "휴대폰에서 짧은 영상을 간편하게 편집합니다.",
    shot: { src: "/apps/hanclip/screens/android-editor-pets.png", width: 828, height: 1899, portrait: true },
  },
];

type MakerHomeProps = {
  workCount: number;
  /** workCount 가운데 앱 카탈로그 밖의 프로젝트 등으로 더한 건수 */
  extraWorkCount: number;
  posts: { slug: string; title: string }[];
  productWall: ReactNode;
  tmbBanner: ReactNode;
  catalog: ReactNode;
  betaInvites: ReactNode;
  betaStatus: ReactNode;
  androidReleases: ReactNode;
  records: ReactNode;
  principles: ReactNode;
};

// 긴 목록은 기존 ID를 그대로 품은 채 접어 둡니다. 해시로 들어오면 MakerHashReveal이 펼칩니다.
function Fold({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <details className={styles.fold} suppressHydrationWarning>
      <summary>
        <span className={styles.foldTitle}>{title}</span>
        <span className={styles.foldNote}>{note}</span>
      </summary>
      <div className={`home-hanstree ${styles.foldBody}`}>{children}</div>
    </details>
  );
}

export function MakerHome({
  workCount, extraWorkCount, posts, productWall, tmbBanner, catalog, betaInvites, betaStatus, androidReleases, records, principles,
}: MakerHomeProps) {
  return (
    <div className={styles.home}>
      <MakerHashReveal />
      <SiteHeader variant="maker" />

      <main>
        <section className={styles.hero}>
          <div className={styles.stage}>
            <div className={styles.heroCopy}>
              <p className={styles.who}>한병기 · 바이브 코더</p>
              <h1>개발자가 아닌데,<br /><span>직접 만들었습니다.</span></h1>
              <p className={styles.lead}>필요한 앱이 없어서 AI와 함께 하나씩 만들기 시작했습니다.</p>
              <div className={styles.actions}>
                <a className={styles.btn} href="#works">대표작 보기</a>
                <a className={`${styles.btn} ${styles.ghost}`} href="#about">만든 사람 이야기</a>
              </div>
            </div>
            <Image
              className={styles.heroPhoto}
              src="/hanstree/maker-desk.webp"
              alt="조명이 비추는 어두운 작업실 책상에 노트북과 휴대전화가 놓인 모습. AI로 연출한 이미지"
              width={1942}
              height={809}
              sizes="(max-width: 820px) 200vw, 100vw"
              priority
            />
          </div>
          <TestFlightSummary builds={testFlightBuilds} />
          <div className={styles.facts}>
            <ul className={styles.stats}>
              <li><strong>{workCount}</strong><span>결과물</span></li>
              <li><strong>8</strong><span>플랫폼</span></li>
              <li><strong>1</strong><span>만든 사람</span></li>
            </ul>
            <p className={styles.count}>
              {workCount}개는 앱을 지원 기기별로 나눠 센 {workCount - extraWorkCount}건에 프로젝트 등 {extraWorkCount}건을 더한 수입니다.
            </p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.works}`} id="works">
          <div className={styles.wrap}>
            <h2>대표작</h2>
            <div className={styles.cards}>
              {featuredWorks.map((work) => {
                const app = findApp(work.slug);
                return (
                  <article className={styles.card} key={work.slug}>
                    {app && <AppIcon app={app} />}
                    <h3>{work.name}</h3>
                    <p className={styles.kind}>{work.kind}</p>
                    <p className={styles.desc}>{work.text}</p>
                    <Link className={styles.more} href={`/apps/${work.slug}`}>{work.name} 알아보기</Link>
                    <div className={`${styles.shot}${work.shot.portrait ? ` ${styles.portrait}` : ""}`}>
                      <Image src={work.shot.src} alt={`${work.name} 앱 화면`} width={work.shot.width} height={work.shot.height} sizes="(max-width: 920px) 440px, 360px" />
                    </div>
                  </article>
                );
              })}
            </div>
            <p className={styles.all}><a className={`${styles.btn} ${styles.ghost}`} href="#apps">전체 제품 보기</a></p>
          </div>
        </section>

        <section className={styles.section} id="about">
          <div className={`${styles.wrap} ${styles.aboutGrid}`}>
            <Image src="/hanstree/sign.jpg" alt="회색 벽에 걸린 hanstree.com 나무 간판" width={1024} height={768} sizes="(max-width: 920px) 100vw, 560px" />
            <div>
              <p className={styles.kicker}>만든 사람</p>
              <h2>불편해서<br />시작했습니다.</h2>
              <p>저는 개발자가 아닙니다. 일상에서 마주친 불편을 그냥 넘기기 어려워 AI와 함께 직접 만들기 시작했습니다.</p>
              <p>내가 먼저 써 보고, 부족한 점은 다시 고칩니다. 필요한 것을 스스로 만들 수 있다는 경험을 차곡차곡 쌓고 있습니다.</p>
            </div>
          </div>
          <div className={`${styles.wrap} ${styles.contact}`} id="contact">
            <div>
              <h3>써보고, 이야기해 주세요.</h3>
              <p>버그 제보와 기능 제안은 공개된 GitHub 공간에서 함께 확인할 수 있습니다.</p>
            </div>
            <div className={styles.contactActions}>
              <Link className={styles.btn} href="https://github.com/armsone">GitHub에서 소통하기</Link>
              <ContactReveal />
            </div>
          </div>
        </section>

        {posts.length > 0 && (
          <section className={`${styles.section} ${styles.blog}`} aria-labelledby="maker-blog-title">
            <div className={styles.wrap}>
              <h2 id="maker-blog-title">만들며 남긴 글</h2>
              <div className={styles.posts}>
                {posts.map((post) => <Link href={`/blog/${post.slug}`} key={post.slug}>{post.title}</Link>)}
              </div>
              <Link className={styles.more} href="/blog">전체 글 보기</Link>
            </div>
          </section>
        )}

        <section className={styles.explore} aria-labelledby="maker-explore-title">
          <h2 id="maker-explore-title">더 둘러보기</h2>
          <Fold title="용도별 전체 제품" note="iPhone · iPad · macOS · Android · Google TV · Web · NasOS · Windows">
            {catalog}
            <nav className={`shell ${styles.resources}`} aria-label="한툴 자료">
              <strong>한툴 자료</strong>
              <Link href="/apps/hantool/manual">그림 사용 설명서</Link>
              <a href="/apps/hantool/pamphlet.html">발표용 팸플릿</a>
              <a href="/apps/hantool/presentation.pptx">발표 템플릿 · PPTX</a>
            </nav>
          </Fold>
          <Fold title="제품과 창작 공간 바로가기" note="한스트리 스튜디오, 먹탐자, TMB와 개인 프로젝트까지 아이콘으로 찾기">
            <div className={`shell ${styles.wallSlot}`}>{productWall}</div>
            {tmbBanner}
          </Fold>
          <Fold title="iPhone·iPad 공개 베타" note="TestFlight 참여 링크와 남은 체험 기간">
            {betaInvites}
            {betaStatus}
          </Fold>
          <Fold title="Android 앱 받기" note="공식 최신 APK와 설치 안내">
            {androidReleases}
          </Fold>
          <Fold title="사이트 기록과 만드는 원칙" note="방문·다운로드 집계와 제품을 만드는 기준">
            {records}
            {principles}
          </Fold>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
