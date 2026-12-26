import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { getSiteBrand } from "../site-brand";
import "./tmb.css";

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getSiteBrand();
  const title = `TMB (Tesla-MBMB) — 맥 메뉴 막대 개인 프로젝트 | ${brand.koreanName}`;
  const description =
    "차 창문을 다 닫았는지 궁금할 때마다 휴대폰을 찾다가 맥 메뉴 막대에 아예 차 한 대를 들여놨습니다. 개인용 프로젝트 TMB(Tesla-MBMB)를 소개합니다.";

  return {
    title,
    description,
    alternates: { canonical: `${brand.canonical}/tmb` },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      siteName: brand.koreanName,
      title,
      description,
      url: `${brand.canonical}/tmb`,
      images: [
        {
          url: "/apps/tmb/screens/dashboard.png",
          width: 912,
          height: 1388,
          alt: "TMB(Tesla-MBMB) 맥 메뉴 막대 팝오버 예시 화면",
        },
      ],
    },
  };
}

const storyMoments = [
  {
    num: "01",
    title: "열린 문과 창문, 그림으로 한눈에",
    body: "주차하고 자리에 앉았는데 '오른쪽 뒷좌석 창문을 닫았던가?' 싶을 때가 있습니다. 메뉴 막대를 누르면 차 그림 위에 열린 문과 창문이 바로 표시돼 한눈에 확인할 수 있습니다.",
  },
  {
    num: "02",
    title: "충전량과 완료까지 남은 시간",
    body: "충전기를 꽂아 두고 일할 때 지금 얼마나 찼는지, 충전 완료까지 시간이 얼마나 남았는지 메뉴 막대에서 잠깐 보고 닫습니다.",
  },
  {
    num: "03",
    title: "실내 온도와 좌석 열선 조절",
    body: "나가야 할 시간이 다가오면 책상 앞에서 미리 실내 온도를 맞추고 필요한 좌석의 열선을 켜 둘 수 있습니다.",
  },
  {
    num: "04",
    title: "5분 동안 입력이 없으면 자동 조회 쉬기",
    body: "맥에 5분 동안 입력이 없으면 자동 조회를 쉽니다. 다시 일을 시작하면 갱신할 시간이 됐는지 확인하고, 필요한 경우에만 차에 소식을 묻습니다.",
  },
] as const;

export default function TmbPage() {
  return (
    <main className="tmb-page">
      <SiteHeader currentPageName="TMB" />

      <section className="tmb-hero shell" aria-labelledby="tmb-page-title">
        <div className="tmb-hero-grid">
          <div className="tmb-hero-copy">
            <div className="tmb-kicker">
              <span className="tmb-badge">PERSONAL PROJECT</span>
              <span className="tmb-badge tmb-badge-muted">비공식 개인 프로젝트</span>
            </div>

            <h1 className="tmb-title" id="tmb-page-title">
              TMB
              <span className="tmb-title-sub">Tesla-MBMB · 맥 메뉴 막대 위의 내 차</span>
            </h1>

            <p className="tmb-lead">
              차 창문, 다 닫았던가? 그 생각이 들 때마다 휴대폰을 찾다가, 맥 메뉴 막대에
              아예 차 한 대를 들여놨습니다.
            </p>

            <div className="tmb-notice-box" role="note" aria-label="개인 프로젝트 안내">
              <strong>개인용으로 만든 앱입니다</strong>
              <p>
                제 차와 제 맥에 맞춰 만든 개인용 앱이라 설치 파일은 배포하지 않습니다.
                대신 제가 가장 마음에 드는 화면을 보여드릴게요.
              </p>
            </div>

            <div className="tmb-hero-actions">
              <Link className="tmb-back-link" href="/#apps">
                <span aria-hidden="true">←</span> 공개 제품 목록으로 돌아가기
              </Link>
            </div>
          </div>

          <figure className="tmb-hero-visual">
            <div className="tmb-screen-stage">
              <img
                className="tmb-screen-img"
                src="/apps/tmb/screens/dashboard.png"
                alt="프렁크와 2열 오른쪽 창문이 열린 차량 탑뷰, 좌석 열선, 충전 상태, 실내 온도가 함께 보이는 TMB 앱 예시 화면"
                width={912}
                height={1388}
              />
            </div>
            <figcaption className="tmb-screen-caption">
              <span className="tmb-caption-tag">화면 예시</span>
              <span>프렁크와 2열 오른쪽 창문이 열린 상태, 좌석 열선, 충전과 실내 온도를 한 화면에 담은 예시입니다.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="tmb-story-section shell" aria-labelledby="tmb-story-heading">
        <div className="tmb-section-head">
          <p className="eyebrow">MAKER&apos;S NOTE</p>
          <h2 id="tmb-story-heading">책상 앞에서 차를 떠올리는 네 가지 순간</h2>
          <p>
            일하다가 차 생각이 날 때, 메뉴 막대에서 바로 확인하고 조작하는 네 가지입니다.
          </p>
        </div>

        <div className="tmb-story-grid">
          {storyMoments.map((item) => (
            <article className="tmb-story-card" key={item.num}>
              <span className="tmb-card-num">{item.num}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tmb-closing shell" aria-label="개인 프로젝트 마무리 안내">
        <div className="tmb-closing-card">
          <div className="tmb-closing-copy">
            <h2>테슬라와 무관한 비공식 개인 프로젝트입니다</h2>
            <p>
              TMB(Tesla-MBMB)는 Tesla와 무관하게 혼자 쓰려고 만든 비공식 개인 프로젝트입니다.
              오늘도 제 맥 메뉴 막대 한쪽에서 조용히 차 소식을 전해 주고 있습니다.
            </p>
          </div>
          <Link className="tmb-back-link" href="/">
            한스트리 홈으로 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <SiteFooter currentPageName="TMB" />
    </main>
  );
}
