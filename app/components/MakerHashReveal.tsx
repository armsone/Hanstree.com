"use client";

import { useEffect } from "react";

// 접어 둔 영역 안의 기존 해시(#apps, #downloads, #records 등)로 들어와도 목적지가 보이도록 상위 details를 먼저 펼칩니다.
function findTarget(hash: string) {
  const fragment = hash.replace(/^#/, "");
  if (!fragment) return null;
  try {
    return document.getElementById(decodeURIComponent(fragment));
  } catch {
    return document.getElementById(fragment);
  }
}

function openAncestors(target: HTMLElement) {
  let opened = false;
  for (let details = target.closest("details"); details; details = details.parentElement?.closest("details") ?? null) {
    if (details.open) continue;
    details.open = true;
    opened = true;
  }
  return opened;
}

function focusTarget(target: HTMLElement) {
  const element = target instanceof HTMLDetailsElement ? target.querySelector<HTMLElement>("summary") ?? target : target;
  if (element.tabIndex < 0) element.tabIndex = -1;
  element.focus({ preventScroll: true });
}

export function MakerHashReveal() {
  useEffect(() => {
    const revealCurrentHash = () => {
      const target = findTarget(window.location.hash);
      if (target && openAncestors(target)) requestAnimationFrame(() => target.scrollIntoView());
    };

    // 캡처 단계에서 펼쳐 두면 이어지는 브라우저·라우터의 기본 이동이 펼쳐진 위치로 갑니다.
    // 주소가 같아 hashchange가 생기지 않는 재클릭도 여기서 처리됩니다.
    const revealBeforeNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self")) return;
      if (link.origin !== window.location.origin || link.pathname !== window.location.pathname || link.search !== window.location.search) return;
      const target = findTarget(link.hash);
      if (!target) return;
      openAncestors(target);
      link.closest("details.nav-mobile, details.nav-space-menu")?.removeAttribute("open");
      // 키보드로 이동했을 때는 다음 Tab이 목적지에서 이어지게 합니다.
      if (event.detail === 0) requestAnimationFrame(() => focusTarget(target));
    };

    revealCurrentHash();
    window.addEventListener("hashchange", revealCurrentHash);
    window.addEventListener("click", revealBeforeNavigation, true);
    return () => {
      window.removeEventListener("hashchange", revealCurrentHash);
      window.removeEventListener("click", revealBeforeNavigation, true);
    };
  }, []);

  return null;
}
