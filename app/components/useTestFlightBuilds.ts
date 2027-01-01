"use client";

import { useEffect, useState } from "react";
import type { TestFlightBuild } from "../testflight";
import { loadTestFlight } from "./ReleasePlatform";

// 첫 화면 요약과 상세 현황이 같은 빌드·만료 기준·순서·조회를 쓰도록 한곳에 둡니다.
const DAY_MS = 24 * 60 * 60 * 1000;
const LIFE_MS = 90 * DAY_MS;

export function getBuildState(build: TestFlightBuild, now: number) {
  // 공개 링크로 지금 설치할 수 있는 승인 빌드가 기준입니다. 확인되지 않으면 최신 업로드를 쓰되 공개 빌드로 표시하지 않습니다.
  const shown = build.approvedBuild ?? build;
  if (!shown.uploadedAt) return null;
  const uploaded = new Date(shown.uploadedAt);
  const expires = shown.expiresAt ? new Date(shown.expiresAt) : new Date(uploaded.getTime() + LIFE_MS);
  const elapsed = Math.max(0, now - uploaded.getTime());
  const remaining = Math.max(0, expires.getTime() - now);
  return {
    build: shown.build,
    isPublic: build.inviteAvailable !== false && Boolean(build.approvedBuild || build.publicBetaState === "approved"),
    uploaded,
    expires,
    daysRemaining: Math.ceil(remaining / DAY_MS),
    progress: Math.min(100, (elapsed / LIFE_MS) * 100),
    expired: remaining === 0,
  };
}

export function sortByExpiry(builds: TestFlightBuild[], now: number) {
  return builds
    .map((build) => ({ build, state: getBuildState(build, now) }))
    .sort((left, right) => {
      if (!left.state) return right.state ? 1 : 0;
      if (!right.state) return -1;
      return left.state.expires.getTime() - right.state.expires.getTime();
    });
}

export function useTestFlightBuilds(initialBuilds: TestFlightBuild[], enabled = true) {
  const [builds, setBuilds] = useState(initialBuilds);
  const [now, setNow] = useState(() => Date.now());
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let complete = false;
    let loadedDay = "";

    const refresh = () => {
      loadedDay = new Date().toDateString();
      loadTestFlight().then((live) => {
        if (!active) return;
        setSettled(true);
        setNow(Date.now());
        complete = Array.isArray(live) && initialBuilds.every(({ slug }) => live.some((build) => build?.slug === slug && build.uploadedAt));
        if (!Array.isArray(live)) return;
        // slug 기준으로 병합해, 일부만 도착한 응답이 이미 확인한 다른 앱의 정보를 지우지 않게 합니다.
        setBuilds((current) => current.map((build) => live.find((item) => item?.slug === build.slug && item.uploadedAt) ?? build));
      });
    };
    // 화면을 켜 둔 채 만료 시각이나 자정을 지나도 남은 일수가 맞도록 1분마다 다시 계산합니다.
    // 서버 조회는 날짜가 바뀌었거나 아직 확인하지 못한 앱이 있을 때만 다시 합니다.
    const tick = () => {
      if (document.hidden) return;
      setNow(Date.now());
      if (!complete || loadedDay !== new Date().toDateString()) refresh();
    };

    refresh();
    const timer = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [initialBuilds, enabled]);

  return { rows: sortByExpiry(builds, now), settled };
}
