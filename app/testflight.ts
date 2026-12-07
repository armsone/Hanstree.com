// 공개 링크로 지금 설치할 수 있는 승인된 빌드입니다. 최신 빌드가 심사 중일 때는 최신 빌드와 다를 수 있습니다.
export type TestFlightApprovedBuild = {
  build: string;
  marketingVersion: string | null;
  uploadedAt: string;
  expiresAt: string | null;
};

export type TestFlightBuild = {
  slug: "nasfinder" | "hanclip" | "stand" | "starmanager" | "button" | "denimdex" | "barobogi" | "hana";
  appName: string;
  build: string | null;
  // ASC 실시간 조회로만 채우는 사용자용 버전(preReleaseVersion). 정적 목록에는 넣지 않습니다.
  marketingVersion?: string | null;
  uploadedAt: string | null;
  expiresAt?: string | null;
  inviteUrl: string | null;
  inviteAvailable?: boolean;
  publicBetaState: "unverified" | "approved" | "waitingForReview" | "rejected" | "needsExternalBuild" | "needsReviewAccount" | "internalOnly";
  // ASC 실시간 조회로만 채웁니다(정적 목록에는 없음). 확인된 승인 빌드가 없으면 null이며, 링크 폐쇄를 뜻하지 않습니다.
  approvedBuild?: TestFlightApprovedBuild | null;
};

// 초대 주소는 제품 식별 정보입니다. 최신 업로드·사용 기한·승인 상태는
// App Store Connect 응답을 받을 때만 표시합니다.
export const testFlightBuilds: TestFlightBuild[] = [
  { slug: "nasfinder", appName: "나스파인더", inviteUrl: "https://testflight.apple.com/join/3m3bhwJz", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "hanclip", appName: "한클립", inviteUrl: "https://testflight.apple.com/join/m2YsgUJW", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "stand", appName: "S.tand", inviteUrl: "https://testflight.apple.com/join/mGUYTjdp", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "starmanager", appName: "Stargram", inviteUrl: "https://testflight.apple.com/join/nzmW4WxW", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "button", appName: "OurButton", inviteUrl: "https://testflight.apple.com/join/RKcxgTkc", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "denimdex", appName: "데님덱스", inviteUrl: "https://testflight.apple.com/join/5pBrz6ME", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "barobogi", appName: "바로보기", inviteUrl: "https://testflight.apple.com/join/98v2mG4q", build: null, uploadedAt: null, publicBetaState: "unverified" },
  { slug: "hana", appName: "하나", inviteUrl: "https://testflight.apple.com/join/ss4nfE3z", build: null, uploadedAt: null, publicBetaState: "unverified" },
];
