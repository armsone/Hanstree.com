import type { ComponentType, SVGProps } from "react";

export type ProjectIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type Project = {
  slug: string;
  name: string;
  label: string;
  lead: string;
  description: string;
  href: string;
  icon: ProjectIcon;
};

export function NasFinderTvIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="nasfinder-tv-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#244A6E" />
          <stop offset="1" stopColor="#0D2238" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#nasfinder-tv-bg)" />
      <rect x="7.5" y="9" width="23" height="17" rx="3.5" stroke="#F7FAFC" strokeWidth="1.9" />
      <path d="M14 16.8l5 2.6-5 2.6V16.8Z" fill="#F7FAFC" />
      <path d="M12 22.8h10M12 24.6h6" stroke="#F7FAFC" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
      <path d="M17 32h4" stroke="#F7FAFC" strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function BkAndroidMirrorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="bk-android-mirror-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#176A63" />
          <stop offset="1" stopColor="#0C3B3A" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#bk-android-mirror-bg)" />
      <rect x="6.5" y="9.5" width="13" height="19" rx="3" stroke="#F4FBF8" strokeWidth="1.9" />
      <rect x="9.5" y="12.5" width="6" height="9" rx="1" stroke="#F4FBF8" strokeWidth="1.4" opacity=".8" />
      <circle cx="13" cy="26.5" r="1.15" fill="#F4FBF8" />
      <path d="M20.5 18.5h1.8" stroke="#F4FBF8" strokeWidth="1.6" strokeLinecap="round" opacity=".75" />
      <path d="M22 16.5l1.8 2-1.8 2" stroke="#F4FBF8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="23.5" y="11" width="9" height="15" rx="2.5" stroke="#F4FBF8" strokeWidth="1.7" opacity=".82" />
      <path d="M25.5 14.5h4.5M25.5 17.5h3" stroke="#F4FBF8" strokeWidth="1.3" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}

export function HanLabIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="hanlab-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4A3470" />
          <stop offset="1" stopColor="#241839" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#hanlab-bg)" />
      <rect x="6.5" y="9" width="25" height="20" rx="3.5" stroke="#F6F1FF" strokeWidth="1.9" />
      <path d="M6.5 18.5h25M16 9v20" stroke="#F6F1FF" strokeWidth="1.4" opacity=".55" />
      <circle cx="10.5" cy="14" r="1.2" fill="#F6F1FF" opacity=".85" />
      <path d="M20 13.5h6M20 16.5h4.5" stroke="#F6F1FF" strokeWidth="1.5" strokeLinecap="round" opacity=".8" />
      <path d="M20 22.5h6M20 25.5h3.5" stroke="#F6F1FF" strokeWidth="1.2" strokeLinecap="round" opacity=".5" />
    </svg>
  );
}

export function CodexProfileSyncIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="codex-sync-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2B4F8A" />
          <stop offset="1" stopColor="#142A4F" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#codex-sync-bg)" />
      <path d="M21.5 12a8.5 8.5 0 1 1-2.7-6.1" stroke="#F4F8FF" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M21.5 3.5v6h-6" stroke="#F4F8FF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 24.5h6" stroke="#F4F8FF" strokeWidth="1.5" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function MaxRelayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="max-relay-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A35A1E" />
          <stop offset="1" stopColor="#6C3312" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#max-relay-bg)" />
      <path
        d="M5.5 10.5h14.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H13l-5.5 4.5v-4.5H5.5a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2Z"
        stroke="#FFF7EC"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M8.5 15h5.5M8.5 17.5h3.5" stroke="#FFF7EC" strokeWidth="1.4" strokeLinecap="round" opacity=".8" />
      <path d="M24.5 12.5l2.2-2 2.2 2" stroke="#FFF7EC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24.5 17.5l2.2-2 2.2 2" stroke="#FFF7EC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FinderWebDavIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="finder-webdav-bg" x1="6" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2C7053" />
          <stop offset="1" stopColor="#174534" />
        </linearGradient>
      </defs>
      <rect width="38" height="38" rx="10" fill="url(#finder-webdav-bg)" />
      <path
        d="M7 11.5a2 2 0 0 1 2-2h5.2l1.8 2H29a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-13Z"
        stroke="#F3FBF6"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="23" r="4.2" stroke="#F3FBF6" strokeWidth="1.8" />
      <path d="M26.8 26l2.5 2.5" stroke="#F3FBF6" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export const projects: Project[] = [
  {
    slug: "nasfinder-tv",
    name: "나스파인더 TV",
    label: "NasFinder TV",
    lead: "개인 NAS에 모아 둔 영상의 자막과 포스터를 한 화면에서 확인하는 미디어 플레이어입니다.",
    description:
      "영상 목록을 훑다가 마음에 드는 작품을 고르고, 재생 전에 자막과 포스터로 내용을 가늠할 수 있습니다. 자막을 켜 두면 장면의 대사를 놓치지 않고, 포스터 미리보기로 다음에 볼 작품을 빠르게 찾기에도 도움이 됩니다.",
    href: "/projects/nasfinder-tv",
    icon: NasFinderTvIcon,
  },
  {
    slug: "bk-android-mirror",
    name: "BK Android Mirror",
    label: "Mac · Android",
    lead: "맥에서 안드로이드 기기의 화면을 그대로 미러링해 확인하는 앱입니다.",
    description:
      "안드로이드 폰에서 앱을 실행하며 반응을 살펴보거나, 기기 조작을 맥의 큰 화면에서 함께 보고 싶을 때 사용합니다. 화면 회전이나 터치 반응처럼 작은 기기에서 놓치기 쉬운 변화를 확인할 때도 적합합니다.",
    href: "/projects/bk-android-mirror",
    icon: BkAndroidMirrorIcon,
  },
  {
    slug: "hanlab",
    name: "HanLab",
    label: "작업 공간",
    lead: "작업마다 개발과 실행 환경을 분리해 관리하는 독립 작업 공간입니다.",
    description:
      "프로젝트를 오가며 개발 환경과 실행 설정을 섞지 않고, 각 작업에 필요한 구성만 따로 열어 둘 때 사용합니다. 예를 들어 여러 프로젝트를 번갈아 진행하는 날에도 작업별로 창을 나누어 두고 필요한 환경만 골라 열 수 있습니다.",
    href: "/projects/hanlab",
    icon: HanLabIcon,
  },
  {
    slug: "codeprofile",
    name: "코덱스 동기화",
    label: "CodexProfile",
    lead: "새 Mac에서 기존 Codex 작업 설정을 이어 쓰는 동기화 도구입니다.",
    description:
      "맥을 바꾸거나 새 머신에서 작업을 시작할 때, 설정을 처음부터 다시 맞추는 수고를 줄이는 데 씁니다. 기존에 사용하던 작업 환경을 불러와 익숙한 흐름으로 Codex 작업을 이어가고 싶을 때 유용합니다.",
    href: "/projects/codeprofile",
    icon: CodexProfileSyncIcon,
  },
  {
    slug: "max-relay",
    name: "맥스 릴레이",
    label: "Max Relay",
    lead: "질문이나 조사 요청을 AI 맥스에 전달하고, 돌아온 답을 이어서 확인하는 중계 도구입니다.",
    description:
      "여러 창을 오가며 같은 요청을 다시 정리하는 대신, 하나의 요청 흐름 안에서 맥스의 답을 받아보고 싶을 때 사용합니다. 특정 주제의 배경 자료를 조사해 달라고 맡기고, 결과를 다른 작업에 참고하기 전에 한눈에 훑어보는 식으로 활용할 수 있습니다.",
    href: "/projects/max-relay",
    icon: MaxRelayIcon,
  },
  {
    slug: "finder-webdav",
    name: "WebDAV 호환 도구",
    label: "Finder WebDAV",
    lead: "맥 Finder에서 시놀로지 폴더가 누락되는 문제를 다루는 문제 해결 안내입니다.",
    description:
      "Finder의 WebDAV 연결이 정상적으로 보이지 않을 때 확인해야 할 지점을 정리한 기존 가이드로 이어집니다. 폴더가 사라진 것처럼 보이는 상황에서 연결 설정과 표시 상태를 차분히 점검할 때 참고할 수 있습니다.",
    href: "/guides/webdav-macos-folders",
    icon: FinderWebDavIcon,
  },
];

export const introProjects = projects.filter((project) => project.slug !== "finder-webdav");

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getIntroProject(slug: string) {
  return introProjects.find((project) => project.slug === slug);
}
