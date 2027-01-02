import Link from "next/link";
import Image from "./SiteImage";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { ReleaseLink, ReleaseVersion } from "./ReleasePlatform";
import type { AppData } from "../data";
import sections from "../hantool-guide.json";
import { HanToolTopicFinder } from "./HanToolTopicFinder";
import styles from "./HanToolMagazine.module.css";

const product = "/apps/hantool";
const art = product + "/guide-art/";
const book = product + "/manual";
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
          <h1>{home ? <>읽던 자료에서<br />다음 할 일까지.</> : <>번역부터 화면 녹화,<br />AI 작업 관리까지.</>}</h1>
          <p>{home ? "외국어 자료를 읽고, 필요한 화면을 찍어 설명하고, 다음 작업을 AI 비서에 맡기세요. 한스트리가 만든 Mac 작업 도구입니다." : "한툴은 브라우저와 AI 플래너, 화면 기록 도구를 한곳에 담은 Mac 앱입니다. 읽던 페이지를 요약하고, 설명 영상을 만들고, 다음 할 일을 팀에 맡길 수 있습니다."}</p>
          <div className={styles.actions}><ReleaseLink platform={mac} className={styles.primary} /><a className={styles.secondary} href={home ? product : "#features"}>{home ? "제품 살펴보기" : "기능 찾아보기"}</a></div>
          <div className={styles.textLinks}><a href={book}>그림 사용 설명서</a><a href={leaflet}>발표용 팸플릿</a><a href={slides}>발표 템플릿 · PPTX</a>{home && <a href="#works-index">다른 제품 보기</a>}</div>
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
  return <div className={styles.exhibit}><ProductLead app={app} home /><CapabilityMap home /><CommandBarStory /><UseCase home /></div>;
}

const workflows = [
  { id: "read", name: "자료 조사", summary: "뉴스·웹페이지를 모아 보고 외국어 메일·문서를 번역합니다", title: "해외 자료를 원문 곁에서 읽습니다", intro: "아침마다 확인할 뉴스는 라운지에 모으고, 원문은 한브라에서 엽니다. 외국어 메일은 표와 그림의 배치를 유지한 채 읽을 수 있습니다.", tools: [
    { id: "lounge", anchor: "chapter-01", note: "뉴스·시세·웹페이지 일부를 모아 나만의 시작 화면을 만듭니다. 라운지 넥서스에서 읽던 자리는 다음에 열 때도 이어서 볼 수 있습니다. 넥서스에는 AI 6명(GPT·Claude·Gemini 두 계정·LG 엑사원·맥스)과 의장이 참여합니다. 답변을 준비하는 AI는 아이콘과 점 3개로 표시하고, 새 글은 줄별로 나타나며 아이콘 위치도 다듬었습니다. 하나와 코덱스는 넥서스 참여에서만 빠지고 지난 글과 작성자 표시는 그대로 남습니다. 라운지의 빠방이는 카테고리를 끌어 순서를 바꿀 수 있고, 마지막으로 고른 카테고리를 이 Mac에 기억해 두었다가 다음에 열 때 다시 보여 줍니다. 라이브위젯은 사이트별 자동 번역 설정에 따라 글자만 번역합니다. 위젯 색상은 기본으로 라운지 테마에 맞추며, 위젯 메뉴의 ‘테마 맞추기’에서 위젯별로 끌 수 있습니다. 같은 가로줄에 위젯이 두 개일 때 하나에서 ½을 고르면 두 개 모두 ½로, 세 개일 때 ⅓을 고르면 세 개 모두 ⅓로 맞춰집니다.", tips: [3, 7, 9] },
    { id: "browser", anchor: "chapter-03", note: "자료 탭을 전환하고, 즐겨찾기 묶음을 공유하거나 긴 페이지를 PNG로 남깁니다. 탭 줄의 새싹 버튼을 누르면 놀이터를 열거나 이미 열어 둔 놀이터 탭으로 돌아갑니다. 한툴 1.80.5 기준, 롤링 탭은 입력이 없을 때 선택한 화면을 순환해 보여줍니다.", extra: "글 선택이나 우클릭이 막힌 페이지에서는 ‘우클릭 해제’를 자동 해제·강제 해제·사용 안 함 중에서 고릅니다. 모든 사이트와 개별 사이트 설정을 나눠 정하고 주소줄에 고정할 수도 있습니다. 일부 웹페이지에서는 해제되지 않을 수 있습니다. 설치한 웹 앱은 한툴의 로그인·기능을 쓰는 전용 창으로 열리며, ‘별도 계정’을 고르면 저장소를 분리합니다.", tips: [1, 8, 9, 26] },
    { id: "translate", anchor: "chapter-04", note: "화면 속 문장과 Apple Mail의 제목·본문을 번역합니다. 한툴 브라우저에서는 이미지를 우클릭해 한 장만 번역할 수 있습니다. 페이지를 우클릭해 ‘번역’을 고르면 자동 번역 설정은 그대로 두고 현재 페이지만 한 번 즉시 번역합니다. 웹 번역에 필요한 언어 팩이 없으면 한툴에서 macOS 다운로드를 승인한 뒤 번역을 다시 누르세요. 영어·일본어·중국어 간체·한국어 기본팩은 ‘빠진 기본팩 모두 받기’로 받고 ‘상태 다시 확인’으로 확인합니다.", tips: [1, 2, 4, 8] }
  ] },
  { id: "make", name: "콘텐츠와 AI", summary: "화면을 녹화하고 웹 영상을 저장하며 AI 비서에게 일을 맡깁니다", title: "설명 영상을 만들고 후속 작업을 맡깁니다", intro: "한브라에서 찾은 영상은 화질과 자막을 골라 저장합니다. 직접 시연할 때는 화면을 녹화하고, 후속 과제는 AI 플래너의 프로젝트에서 관리합니다.", tools: [
    { id: "capture", anchor: "capture-studio", note: "화면에 화살표를 그리거나 클릭을 확대한 녹화를 MP4로 내보냅니다.", tips: [1, 2, 3] },
    { id: "download", anchor: "chapter-07", note: "웹 영상과 자막을 저장하고, 라이브 방송 녹화와 토렌트 이어받기를 관리합니다.", tips: [8, 3, 4] },
    { id: "planner", anchor: "chapter-05", note: "읽고 있는 페이지를 요약하고 비서에게 맡긴 일의 결과를 보고서에서 확인합니다.", tips: [3, 2, 5] }
  ] },
  { id: "input", name: "음성과 문서 입력", summary: "말로 초안을 쓰고, 복사 기록을 꺼내며, 오타·입력 언어를 다듬습니다", title: "말로 초안을 쓰고, 쓰던 표현을 다시 꺼냅니다", intro: "떠오른 생각을 받아쓰고 복사해 둔 인용문을 붙입니다. 메일과 편집기를 오갈 때는 앱마다 정한 언어로 입력을 시작합니다.", tools: [
    { id: "dictation", anchor: "dictation-tools", note: "앱에 포함된 TinyASR 한국어로 내려받기 없이 받아씁니다. Fn(🌐)을 두 번 눌러 말하면 녹음 표시 창에 중간 결과가 실시간으로 보이고, 한 번 더 누르면 최종 문장을 한 번 입력합니다. Esc는 취소입니다. 음성은 Mac 안에서 처리합니다.", tips: [1, 2] },
    { id: "clipboard", anchor: "clipboard-tools", note: "전에 복사한 항목을 찾아 다시 붙여 넣고 필요한 기록을 보관합니다.", tips: [1, 2] },
    { id: "keyboard", anchor: "chapter-06", note: "한영 오타를 고치고 문장을 번역합니다. 글자 키를 누르는 동안 포인터 위치를 고정할 수 있으며, 외장 마우스에도 적용됩니다. ‘제스쳐 → 단축키’에서 앱, 폴더, 사이트, 검색, 길찾기에 키를 지정하면 주소창 명령 오른쪽에 표시됩니다. 손쉬운 사용 권한이 있으면 한툴이 실행 중일 때 등록한 전역 단축키를 같은 키의 다른 앱 단축키보다 먼저 처리하도록 시도합니다. macOS가 먼저 처리하는 키나 보안 입력 중에는 시스템 동작이 앞설 수 있습니다. ⌃⌥⌘M은 현재 창을 다음 모니터로 옮깁니다. ‘제스쳐 → 트랙패드’에서는 네 손가락으로 아래로 쓸 때의 동작을 닫기에서 다른 동작으로 바꾸거나 끌 수 있습니다. ⌘를 누른 채 내장 트랙패드 가장자리를 한 손가락으로 조작하면 왼쪽은 주 화면, 오른쪽은 확장 화면 밝기(확장 화면이 없으면 양쪽 모두 주 화면), 아래쪽은 음량을 조절합니다. 위쪽 1~4칸에는 음소거·앱·폴더·밝기 프리셋을 지정하며, 밝기 프리셋은 길게 대서 저장합니다. 가장자리 크기는 기본 상하 20%, 좌우 10%이며 조절할 수 있습니다.", tips: [3, 6, 7] }
  ] },
  { id: "control", name: "Mac과 서버 관리", summary: "저장 공간·개발 캐시를 정리하고 서버 사용량과 권한을 확인합니다", title: "작업을 마치면 저장 공간과 서버를 점검합니다", intro: "개발 캐시와 개인 파일을 살펴 정리 대상을 고르고, 연결한 서버의 사용량을 확인합니다. 한툴에서 쓸 도구와 권한도 직접 선택합니다.", tools: [
    { id: "care", anchor: "mac-care", note: "저장 공간을 점검하고 개발 캐시를 휴지통으로 옮기거나 USB 드라이브를 관리합니다. 한툴 메뉴에서 다운로드 중 화면을 켜 두거나 Finder의 숨김 파일 표시를 바꿀 수 있습니다.", tips: [2, 5, 6, 10] },
    { id: "server", anchor: "server-monitor", note: "Gemini 계정별 잔여 한도와 초기화 시각을 확인합니다. 맥스 릴레이는 진행 중인 요청 수, 오늘 처리 건수와 성공률, 최근 24시간 처리 그래프를 보여 줍니다.", tips: [1, 2] },
    { id: "settings", anchor: "chapter-02", note: "번역·입력·관리 기능을 골라 켜고 기능별 시스템 권한을 설정합니다.", extra: "스피커 동시 재생으로 여러 출력을 함께 듣고 음량과 지연을 맞춥니다. MacBook 내장 스피커는 실제 음량을 그대로 조절합니다.", tips: [1, 3, 6, 14] }
  ] }
];

function CapabilityMap({ home = false }: { home?: boolean }) {
  return <nav id="features" className={styles.overview} aria-label="한툴 기능 한눈에 보기"><div className={styles.shell}>
    <h2>한툴의 기능 한눈에 보기</h2>
    <div className={styles.map}>{workflows.map(w => <a key={w.id} href={(home ? product : "")+"#"+w.id}>
      <Image unoptimized src={art+w.tools[0].id+".webp"} alt="" width={96} height={96}/>
      <strong>{w.name}</strong><span>{w.summary}</span><small>{w.tools.map(tool => sections.find(group => group.id === tool.id)!.label).join(" · ")}</small>
    </a>)}</div>
  </div></nav>;
}

function CommandBarStory() {
  return <section id="command-bar" className={styles.studioProof}><div className={styles.shell}>
    <div><p className={styles.kicker}>한브라 명령창 · 한툴 1.59.94 기준</p>
      <h2>이름 하나로 사이트, 앱, 폴더, 연락처까지</h2>
      <p>‘계산기’는 앱을 실행하고 ‘다운로드’는 Finder 폴더를 엽니다. 즐겨찾기는 주소를 보고 고르고, 사람 이름을 입력하면 전화·문자·연락처 카드 중 필요한 동작을 선택합니다.</p>
      <a href={book+"#browser-tip-19"}>명령창 사용법 다섯 가지 보기</a></div>
    <figure><Image unoptimized src={art+"command-contacts.png"} width={840} height={642} alt="명령창에서 가상인물을 입력했을 때 검색 추천 위에 보이는 연락처 검색 켜기 버튼" />
      <figcaption>한툴 설치본에서 가상 이름으로 확인한 화면. 연락처는 Mac에서 접근을 허용한 뒤 찾을 수 있습니다.</figcaption></figure>
  </div></section>;
}

function Workflows() {
  return <><CapabilityMap />
  <CommandBarStory />
  {workflows.map(w => <section className={styles.spread} key={w.id} id={w.id}><div className={styles.shell}>
    <header className={styles.spreadHead}><p>{w.name}</p><h2>{w.title}</h2><p>{w.intro}</p></header>
    <div className={styles.capabilities}>{w.tools.map(tool => {
      const group = sections.find(g => g.id === tool.id)!;
      return <article key={tool.id} id={tool.id}><span id={tool.anchor}/><Image unoptimized src={art+tool.id+".webp"} alt={group.alt} width={168} height={168}/>
        <div><h3>{group.label}</h3><p>{tool.note}</p>{"extra" in tool && <p>{tool.extra}</p>}<ul>{tool.tips.map(n => <li key={n}><a href={book+"#"+tool.id+"-tip-"+n}>{group.topics[n-1].title}</a></li>)}</ul></div>
      </article>;
    })}</div>
    {w.id === "make" && <figure className={styles.demo}><Image unoptimized src={art+"recording-choice.webp"} width={920} height={308} alt="영역 드래그와 전체 디스플레이 녹화를 선택하는 창"/><figcaption><strong>화면 녹화</strong>필요한 영역을 드래그하거나 디스플레이 전체를 선택해 녹화를 시작합니다. 한툴의 녹화 선택 창을 예시 화면으로 재현했습니다.</figcaption></figure>}
    {w.id === "input" && <figure className={styles.demo}><Image unoptimized src={art+"trackpad-region.webp"} width={760} height={475} alt="터치로 잠금을 해제할 영역을 조절하는 트랙패드 편집기"/><figcaption><strong>트랙패드 잠금 해제</strong>글자 키를 누르는 동안 포인터 위치를 고정해 손바닥이나 외장 마우스로 움직이는 것을 막습니다. 키에서 손을 뗀 후 약 1초가 지나거나 지정한 영역을 새로 터치하면 해제됩니다. 그림은 한툴의 영역 편집 화면입니다.</figcaption></figure>}
  </div></section>)}</>;
}

export function HanToolPage({ app }: { app: AppData }) {
  return <><SiteHeader currentPageName={app.name} /><main className={styles.exhibit}>
    <ProductLead app={app} /><Workflows /><UseCase /><HanToolTopicFinder />
    <section id="chapter-08" className={styles.resources}><div className={styles.shell}><div className={styles.resourcesHead}><Image unoptimized src={art+"settings.webp"} width={88} height={88} alt="" /><div><h2>준비되면 Mac에서 시작하세요</h2><p>화면 기록·마이크·손쉬운 사용 등은 해당 기능을 쓸 때 설정합니다.</p><p>새로 설치하면 놀이터에 로그인해 저장된 설정을 자동으로 복원하거나, 계정 없이 이 Mac에서 시작할 수 있습니다. 권한은 한 항목씩 안내하고, AI 비서용 AI 서비스 로그인(한 곳 이상)은 나중에 해도 됩니다. 기본 단축키는 Shift 두 번 한툴, Command 두 번 AI 비서이며 이미 맞춘 설정은 유지됩니다.</p></div></div>
      <div className={styles.resourceGrid}><div><h3>설치와 실습</h3><a href={book+"#settings"}>설치·권한 안내</a><a href={book}>기능별 설명서</a><a href={leaflet}>팸플릿 보기·인쇄</a><a href={slides}>편집 가능한 발표 템플릿 받기</a></div>
      <div id="chapter-09"><h3>지원 플랫폼</h3><p>Mac용 한툴은 Apple Silicon에서 사용할 수 있습니다. Windows용 한툴은 준비 중입니다.</p><a href="https://github.com/armsone/HanTool/releases">버전별 변경 이력</a><Link href="/apps/barobogi">다른 기기의 바로보기</Link></div>
      <div id="chapter-10"><h3>개인정보와 지원</h3><p>오프라인 받아쓰기는 기기 안에서 처리합니다. 웹 번역·AI 질문은 선택한 서비스와, 계정 동기화는 하나 계정과 통신합니다. 스피커 정밀 믹싱을 직접 켠 경우에만 시스템 오디오 접근을 사용하며, 소리는 저장하거나 외부로 전송하지 않습니다. 한브라에 저장한 로그인 정보는 이 Mac에서 암호화한 뒤 올립니다.</p><Link href={product+"/privacy"}>개인정보처리방침</Link><Link href={product+"/support"}>사용 문의</Link><a href="https://github.com/armsone/HanTool">공식 저장소</a></div></div></div></section>
  </main><SiteFooter /></>;
}
