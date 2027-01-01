"use client";

import type { TestFlightBuild } from "../testflight";
import styles from "./MakerHome.module.css";
import { useTestFlightBuilds, type getBuildState } from "./useTestFlightBuilds";

function statusText(build: TestFlightBuild, state: ReturnType<typeof getBuildState>, settled: boolean) {
  if (!state) return settled ? "확인 안 됨" : "확인 중";
  if (build.inviteAvailable === false) return "링크 준비";
  if (!state.isPublic) return build.publicBetaState === "waitingForReview" ? "심사 중" : "빌드 준비";
  return state.expired ? "만료" : `${state.daysRemaining}일`;
}

// 첫 화면에서 앱별 남은 일수만 한눈에 보여 줍니다. 띠 전체가 상세 현황(#testflight)으로 가는 링크 하나입니다.
export function TestFlightSummary({ builds }: { builds: TestFlightBuild[] }) {
  const { rows, settled } = useTestFlightBuilds(builds);
  return (
    <div className={styles.beta}>
      <div className={styles.betaInner}>
        <a className={styles.betaLink} href="#testflight">TestFlight 남은 기간</a>
        <ul className={styles.betaList}>
          {rows.map(({ build, state }) => (
            <li key={build.slug}>
              <span>{build.appName}</span>{" "}
              <strong>{statusText(build, state, settled)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
