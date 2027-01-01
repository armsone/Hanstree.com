"use client";

import Link from "next/link";
import Image from "./SiteImage";
import type { TestFlightBuild } from "../testflight";
import { appCardIconBySlug } from "../media";
import { ClientDownloadQrCode } from "./ClientDownloadQrCode";
import { useNearViewport } from "./useNearViewport";
import { useTestFlightBuilds } from "./useTestFlightBuilds";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Seoul",
  }).format(date);
}

export function TestFlightTracker({ builds }: { builds: TestFlightBuild[] }) {
  const [containerRef, isNearViewport] = useNearViewport<HTMLDivElement>();
  const { rows } = useTestFlightBuilds(builds, isNearViewport);

  return (
    <div className="testflight-grid" ref={containerRef}>
      {rows.map(({ build, state }) => {
        return (
          <article className="testflight-card" key={build.slug}>
            <div className="testflight-card-head">
              <div><Image className="release-app-icon" src={appCardIconBySlug(build.slug)} alt={`${build.appName} 앱 아이콘`} width={256} height={256} sizes="52px" unoptimized /><div><span className="flight-dot" /><h3>{build.appName}</h3></div></div>
              <Link href={`/apps/${build.slug}`}>앱 보기</Link>
            </div>
            {state ? <>
              <div className="flight-days"><strong>{state.expired ? "만료" : state.daysRemaining}</strong>{!state.expired && <span>일 남음</span>}</div>
              <div className="flight-track" role="progressbar" aria-label={`${build.appName} TestFlight 90일 사용 기간`} aria-valuemin={0} aria-valuemax={90} aria-valuenow={90 - state.daysRemaining}>
                <span style={{ width: `${state.progress}%` }} />
              </div>
              <dl>
                <div><dt>업로드</dt><dd>{formatDate(state.uploaded)}</dd></div>
                <div><dt>만료 예정</dt><dd>{formatDate(state.expires)}</dd></div>
                {state.build && <div><dt>빌드</dt><dd>{state.build}</dd></div>}
              </dl>
              {build.publicBetaState === "rejected" && <span className="flight-link flight-link-pending">Apple 수정 요청 · 새 빌드 필요</span>}
              {build.publicBetaState === "waitingForReview" && <span className="flight-link flight-link-pending">최신 빌드 Apple 심사 대기</span>}
              {build.inviteAvailable !== false && build.inviteUrl
                ? <><a className="flight-link" href={build.inviteUrl}>{build.publicBetaState === "waitingForReview" ? "기존 공개 링크 열기" : "TestFlight 참여"} <span aria-hidden="true">↗</span></a><ClientDownloadQrCode className="testflight-card-qr" href={build.inviteUrl} label={`${build.appName} TestFlight 공개 링크`} /></>
                : build.publicBetaState === "waitingForReview" && <span className="flight-link flight-link-pending">Apple 외부 베타 심사 중</span>}
            </> : <div className="flight-empty"><strong>최신 빌드 확인 중</strong><p>Apple에서 업로드·만료 일정을 확인하면 표시합니다.</p><div className="flight-track"><span /></div></div>}
          </article>
        );
      })}
    </div>
  );
}
