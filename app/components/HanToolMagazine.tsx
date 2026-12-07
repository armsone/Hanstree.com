import Link from "next/link";
import Image from "./SiteImage";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { ReleaseLink, ReleaseVersion } from "./ReleasePlatform";
import type { AppData } from "../data";
import sections from "../hantool-guide.json";
import styles from "./HanToolMagazine.module.css";

const product = "/apps/hantool";
const art = product + "/guide-art/";
const book = product + "/manual.html";
const leaflet = product + "/pamphlet.html";
const slides = product + "/presentation.pptx";
const useCase = [
  { id: "translate", title: "외국어 문의를 읽고", text: "Apple Mail에서 편지를 골라 표와 그림이 있는 원래 배치로 읽습니다." },
  { id: "capture", title: "답을 화면으로 보여주고", text: "설명할 곳에 화살표를 그리거나, 클릭 위치가 확대되는 짧은 영상을 만듭니다." },
  { id: "planner", title: "후속 작업을 맡깁니다", text: "비서와 나눈 대화를 플래너에 넘기고, 프로젝트에서 결과 보고서를 확인합니다." },
];

function ProductLead({ app, home = false }: { app: AppData; home?: boolean }) {
  const mac = app.platforms.find((platform) => platform.name === "Mac")!;
  return (
    <section className={styles.lead} id={home ? "hantool-cover" : "top"}>
      <div className={styles.leadGrid}>
        <div className={styles.leadCopy}>
          <div className={styles.identity}><Image unoptimized src="/apps/hantool/icon.png" width={42} height={42} alt="" /><span>한툴 <b>HanTool</b></span></div>
          <h1>{home ? <>읽던 자료에서<br />다음 할 일까지.</> : <>한툴로 일하는<br />열두 가지 방법.</>}</h1>
          <p>{home ? "외국어 자료를 읽고, 필요한 화면을 찍어 설명하고, 다음 작업을 AI 비서에 맡기세요. 한스트리가 만든 Mac 작업 도구입니다." : "한브라에서 자료를 찾는 순간부터 번역, 기록, 작업 전달, Mac 정리까지. 하고 싶은 일을 골라 실제 사용 순서와 결과를 살펴보세요."}</p>
          <div className={styles.actions}><ReleaseLink platform={mac} className={styles.primary} /><a className={styles.secondary} href={home ? product : "#features"}>{home ? "제품 살펴보기" : "기능 찾아보기"}</a></div>
          <div className={styles.textLinks}><a href={book}>그림 사용 설명서</a><a href={leaflet}>발표용 팸플릿</a><a href={slides}>발표 템플릿 · PPTX</a></div>
          <small>Apple Silicon · macOS 15.4 이상 <ReleaseVersion platform={mac} appSlug={app.slug} /></small>
        </div>
        <figure className={styles.heroPhoto}><Image unoptimized priority src={art+"studio.webp"} alt="책상 위 종이 자료와 Mac 화면을 함께 살펴보는 작업 장면" width={1440} height={810} /><figcaption>자료를 읽고 설명하는 작업을 표현한 연출 이미지</figcaption></figure>
      </div>
    </section>
  );
}

function UseCase({ home = false }: { home?: boolean }) {
  return <section className={styles.case}><div className={styles.shell}>
    <div className={styles.caseHead}><h2>외국어 문의에 답하는 날</h2><p>수정 도면을 요청받은 담당자가 금요일 회신을 준비하는 예입니다.</p></div>
    <div className={styles.sequence}>{useCase.map((item) => <a key={item.id} href={(home ? product : "") + "#" + item.id}>
      <Image unoptimized src={art + item.id + ".webp"} width={144} height={144} alt="" /><div><h3>{item.title}</h3><p>{item.text}</p></div></a>)}</div>
    <div className={styles.evidence} aria-label="사용 예시의 입력과 결과">
      <div><span>받은 메일 · 예문</span><p lang="en">Could you send the revised drawing by Friday?</p></div>
      <div><span>번역해 확인한 요청</span><p>금요일까지 수정 도면을 보내 주시겠어요?</p></div>
      <div><span>플래너에 남길 일</span><p>수정 도면 확인 후 금요일까지 회신 초안 작성</p></div>
    </div>
  </div></section>;
}

export function HanToolCover({ app }: { app: AppData }) {
  return <div className={styles.exhibit}><ProductLead app={app} home /><UseCase home /></div>;
}

const desks = [
  { id: "read", title: "자료를 찾고 이해하기", ids: ["browser","lounge","translate"] },
  { id: "make", title: "맡기고, 받고, 설명하기", ids: ["planner","download","capture"] },
  { id: "input", title: "목소리와 손으로 기록하기", ids: ["dictation","clipboard","keyboard"] },
  { id: "control", title: "작업 환경 돌보기", ids: ["care","server","settings"] },
];
const landmarks = ["chapter-03","chapter-01","chapter-04","chapter-05","chapter-07","capture-studio","dictation-tools","clipboard-tools","chapter-06","mac-care","server-monitor","chapter-02"];
function Feature({ item, index }: { item: typeof sections[number]; index: number }) {
  return <article id={item.id} className={styles.feature}>
    <span id={landmarks[index]} />
    <div className={styles.featureIntro}>
      <Image unoptimized src={art+item.id+".webp"} alt={item.alt} width={440} height={440} />
      <div><p className={styles.kicker}>{item.label}</p><h3>{item.title}</h3><p>{item.summary}</p></div>
    </div>
    <p className={styles.example}>{item.example}</p>
    <ol className={styles.steps}>{item.steps.map(step=><li key={step}>{step}</li>)}</ol>
    {item.id === "keyboard" && <figure className={styles.inlineProof}>
      <a href={art+"trackpad-region.webp"} aria-label="활성화 영역 편집기 크게 보기"><Image unoptimized src={art+"trackpad-region.webp"} width={760} height={475} alt="트랙패드에서 초록색 영역의 꼭짓점을 조절하는 실제 편집기" /></a>
      <figcaption>1.59.90 기본 설정 화면 · 초록 영역을 터치하면 입력이 다시 활성화됩니다.</figcaption>
    </figure>}
    <details className={styles.more}><summary>세부 기능 {item.topics.length}개와 사용 방법</summary><dl>{item.topics.map(topic=><div key={topic.title}><dt>{topic.title}</dt><dd>{topic.body}</dd></div>)}</dl></details>
    <a className={styles.chapterLink} href={book+"#"+item.id}>설명서에서 이 장 열기</a>
  </article>;
}

export function HanToolPage({ app }: { app: AppData }) {
  return <><SiteHeader currentPageName={app.name} /><main className={styles.exhibit}>
    <ProductLead app={app} /><UseCase />
    <section className={styles.studioProof}><div className={styles.shell}>
      <div><p className={styles.kicker}>캡처·녹화 스튜디오</p><h2>한 장의 설명이<br />필요한 순간</h2><p>짧은 사용법을 보여줄 때는 영역을 드래그해 녹화합니다. 작업 전체를 담고 싶다면 디스플레이를 고릅니다. 촬영 후에는 클릭한 곳을 확대하고 주석을 더해 MP4로 내보냅니다.</p><a href="#capture">촬영부터 내보내기까지</a></div>
      <figure><Image unoptimized src={art+"recording-choice.webp"} width={920} height={308} alt="한툴 녹화 선택 창에서 영역 드래그와 전체 디스플레이 녹화를 고르는 화면" /><figcaption>한툴 1.59.90의 녹화 선택 화면 · 예시 디스플레이로 렌더링</figcaption></figure>
    </div></section>
    <nav id="features" className={styles.directory} aria-label="기능별 바로가기"><div className={styles.shell}>
      <h2>어떤 일을 하시나요?</h2><div className={styles.indexGrid}>{sections.map(item=><a key={item.id} href={"#"+item.id}><Image unoptimized width={60} height={60} src={art+item.id+".webp"} alt="" />{item.label}</a>)}</div>
    </div></nav>
    {desks.map(desk=><section key={desk.id} className={styles.desk} aria-labelledby={desk.id}><div className={styles.shell}>
      <h2 id={desk.id}>{desk.title}</h2><div className={styles.featureGrid}>{desk.ids.map(id=>{
        const index=sections.findIndex(item=>item.id===id);
        return <Feature key={id} item={sections[index]} index={index}/>;
      })}</div></div></section>)}
    <section id="chapter-08" className={styles.resources}><div className={styles.shell}><div className={styles.resourcesHead}><Image unoptimized src={art+"settings.webp"} width={88} height={88} alt="" /><div><h2>준비되면 Mac에서 시작하세요</h2><p>제품 안내는 한툴 1.59.90 기준입니다. 화면 기록·마이크·손쉬운 사용 등은 해당 기능을 쓸 때 설정합니다.</p></div></div>
      <div className={styles.resourceGrid}><div><h3>설치와 실습</h3><a href={book+"#settings"}>설치·권한 안내</a><a href={book}>기능별 설명서</a><a href={leaflet}>팸플릿 보기·인쇄</a><a href={slides}>편집 가능한 발표 템플릿 받기</a></div>
      <div id="chapter-09"><h3>지원 플랫폼</h3><p>Mac용 한툴은 Apple Silicon에서 사용할 수 있습니다. Windows용 한툴은 준비 중입니다.</p><Link href="/apps/barobogi">다른 기기의 바로보기</Link></div>
      <div id="chapter-10"><h3>개인정보와 지원</h3><p>오프라인 받아쓰기는 기기 안에서 처리합니다. 웹 번역·AI 질문·계정 동기화는 선택한 서비스와 통신합니다.</p><Link href={product+"/privacy"}>개인정보처리방침</Link><Link href={product+"/support"}>사용 문의</Link><a href="https://github.com/armsone/HanTool">공식 저장소</a></div></div></div></section>
  </main><SiteFooter /></>;
}
