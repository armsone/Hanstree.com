import guide from "../../../hantool-guide.json";
import { SiteHeader, SiteFooter } from "../../../components/SiteChrome";
import { PrintManual } from "./PrintManual";
import "./manual.css";

export const metadata = { title: "한툴 사용 설명서", description: "그림과 단계별 사용법으로 찾아보는 한툴 Mac 설명서" };
const chapterIds = ["settings", "browser", "lounge", "translate", "planner", "download", "capture", "dictation", "clipboard", "keyboard", "care", "server"];
const chapters = chapterIds.map(id => guide.find(group => group.id === id)!);
const art = "/apps/hantool/guide-art/";

export default function HanToolManual() {
  return <div className="manualPage">
    <SiteHeader currentPageName="한툴" />
    <main className="manualContent">
    <header className="cover wrap">
      <div>
      <small>Mac용 한툴 · 기본 안내 1.59.90 · 명령창 1.59.94</small>
      <h1>한툴 사용 설명서</h1>
      <p>하고 싶은 일의 그림을 고르세요. 각 장에서 시작할 곳, 필요한 설정과 권한, 완료한 결과를 찾는 방법을 설명합니다.</p>
      <a href="#story">세 단계 사용 예부터 보기</a>
      </div>
      <figure>
      <img src="/apps/hantool/guide-art/studio.webp" alt="종이 자료와 노트북을 함께 살펴보는 작업 장면" />
      <figcaption>한툴을 사용하는 상황을 표현한 연출 이미지</figcaption>
      </figure>
      </header>
    <section className="contents" id="contents"><div className="wrap"><h2>기능별 찾아보기</h2>
      <div className="index">{chapters.map(g => <a key={g.id} href={"#"+g.id}><img src={art+g.id+".webp"} alt="" />{g.label}</a>)}</div>
    </div></section>
    <section className="story" id="story">
      <div className="wrap">
      <h2>도면 수정 문의에 답하기</h2>
      <p>번역·캡처·플래너를 한 업무에 사용하는 연습 예문입니다.</p>
      <div className="scenario">
      <article>
      <img src="/apps/hantool/guide-art/translate.webp" alt="" />
      <h3>
      <a href="#translate">문의의 약속을 확인하세요</a>
      </h3>
      <p>“Could you send the revised drawing by Friday?”를 “금요일까지 수정 도면을 보내 주시겠어요?”로 읽습니다.</p>
      </article>
      <article>
      <img src="/apps/hantool/guide-art/capture.webp" alt="" />
      <h3>
      <a href="#capture">도면에 수정 위치를 표시하세요</a>
      </h3>
      <p>캡처 스튜디오에서 도면의 창을 찍습니다. 수정할 부분에 화살표를 넣고 PNG로 저장합니다.</p>
      </article>
      <article>
      <img src="/apps/hantool/guide-art/planner.webp" alt="" />
      <h3>
      <a href="#planner">남은 일을 기록하세요</a>
      </h3>
      <p>플래너의 프로젝트에 “수정 도면 확인 후 금요일까지 회신 초안 작성”을 입력하고, 보고서를 열어 결과를 확인합니다.</p>
      </article>
      </div>
      </div>
      </section>
    {chapters.map((g, i) => <section key={g.id} id={g.id} className="chapter"><div className="wrap">
      <span id={["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "clipboard-history", "c9", "c10", "c11"][i]}/><div className="opening"><img src={art+g.id+".webp"} alt={g.alt} />
      <div><span className="eyebrow">{g.label}</span><h2>{g.title}</h2><p>{g.summary}</p><p className="example">{g.example}</p></div></div>
      <ol className="steps">{g.steps.map(step => <li key={step}>{step}</li>)}</ol>
      {g.id === "capture" && <figure className="actual">
      <img alt="영역 드래그와 디스플레이 녹화를 고르는 실제 한툴 화면" src="/apps/hantool/guide-art/recording-choice.webp" />
      <figcaption>한툴 1.59.90 녹화 선택 화면. 실제 화면 코드를 예시 디스플레이로 렌더링했습니다.</figcaption>
      </figure>}
      {g.id === "keyboard" && <figure className="actual">
      <img alt="트랙패드 모서리의 활성화 영역을 직접 조절하는 편집기" src="/apps/hantool/guide-art/trackpad-region.webp" />
      <figcaption>한툴 1.59.90 입력 도우미의 실제 영역 편집기를 기본값으로 렌더링했습니다. 꼭짓점을 끌어 터치 영역을 조절합니다.</figcaption>
      </figure>}
      {g.id === "browser" && <figure className="actual"><img src={art+"command-contacts.png"} alt="가상 이름을 입력한 뒤 연락처 검색 켜기를 선택하는 한툴 명령창"/><figcaption>1.59.94 명령창 · 연락처 검색을 처음 사용할 때 Mac의 접근 허용을 요청합니다.</figcaption></figure>}
      <dl className="ref">{g.topics.map((t,n) => <div key={t.title} id={g.id+"-tip-"+(n+1)}><dt>{t.title}</dt><dd>{t.body}</dd></div>)}</dl>
      <a className="up" href={"/apps/hantool#"+g.id}>{g.label} 기능 소개로 돌아가기</a>
    </div></section>)}
    <div className="manualExtras wrap"><PrintManual /><a download href="/apps/hantool/manual-offline.html">설명서 저장</a><a href="/apps/hantool/pamphlet.html">팸플릿</a><a href="/apps/hantool/presentation.pptx">발표 자료</a></div>
    </main>
    <nav className="manualReturn" aria-label="설명서 이동"><a href="/">홈페이지</a><a href="/apps/hantool#features">← 한툴 기능 보기</a><a href="#contents">설명서 목차 ↑</a></nav>
    <SiteFooter currentPageName="한툴" />
  </div>;
}
