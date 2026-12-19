"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ShortLinkItem = {
  code: string;
  targetUrl: string;
  createdAt: number | null;
  views: number;
  lastViewedAt: number | null;
};

type ShortLinksResponse = {
  items: ShortLinkItem[];
  total: number;
  page: number;
  pageSize: number;
  totalViews: number;
  error?: string;
};

const PAGE_SIZE = 20;

const kstFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatKst(timestamp: number | null): string {
  if (timestamp === null || !Number.isFinite(timestamp)) {
    return "아직 없음";
  }
  return `${kstFormatter.format(new Date(timestamp))} KST`;
}

function getOriginalHost(targetUrl: string): string {
  try {
    return new URL(targetUrl).host || targetUrl;
  } catch {
    return targetUrl;
  }
}

function buildShortUrl(code: string): string {
  const path = `/s/${encodeURIComponent(code)}`;
  if (typeof window === "undefined") {
    return path;
  }
  return `${window.location.origin}${path}`;
}

export function ShortLinksAdmin() {
  const [items, setItems] = useState<ShortLinkItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalViews, setTotalViews] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ShortLinkItem | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  const requestSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const fetchLinks = useCallback(async (targetPage: number, targetQuery: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      if (targetQuery) {
        params.set("q", targetQuery);
      }

      const response = await fetch(`/api/admin/short-links?${params.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const data = (await response.json()) as Partial<ShortLinksResponse>;

      if (seq !== requestSeqRef.current) {
        return;
      }

      if (!response.ok) {
        setItems([]);
        setTotal(0);
        setTotalViews(0);
        setError(data.error || "짧은 주소 목록을 불러오지 못했습니다.");
        return;
      }

      const nextItems = Array.isArray(data.items) ? data.items : [];
      const nextTotal = typeof data.total === "number" ? data.total : 0;
      const nextPage = typeof data.page === "number" ? data.page : targetPage;
      const nextPageSize = typeof data.pageSize === "number" && data.pageSize > 0 ? data.pageSize : PAGE_SIZE;
      const nextTotalViews = typeof data.totalViews === "number" ? data.totalViews : 0;

      setItems(nextItems);
      setTotal(nextTotal);
      setPage(nextPage);
      setPageSize(nextPageSize);
      setTotalViews(nextTotalViews);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (seq !== requestSeqRef.current) {
        return;
      }
      setItems([]);
      setTotal(0);
      setTotalViews(0);
      setError("서버와 통신할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchLinks(page, query);
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchLinks, page, query]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextQuery = searchInput.trim();
    setNotice(null);
    setConfirmTarget(null);
    if (nextQuery === query && page === 1) {
      void fetchLinks(1, nextQuery);
      return;
    }
    setPage(1);
    setQuery(nextQuery);
  };

  const handleSearchReset = () => {
    setSearchInput("");
    setNotice(null);
    setConfirmTarget(null);
    if (query === "" && page === 1) {
      void fetchLinks(1, "");
      return;
    }
    setPage(1);
    setQuery("");
  };

  const handleCopy = async (code: string) => {
    const shortUrl = buildShortUrl(code);
    setError(null);
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(code);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCode((current) => (current === code ? null : current));
      }, 2000);
    } catch {
      setError("주소를 복사하지 못했습니다. 직접 선택해 복사해 주세요.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmTarget || deletingCode !== null) {
      return;
    }
    const target = confirmTarget;
    setDeletingCode(target.code);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch(`/api/admin/short-links?code=${encodeURIComponent(target.code)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (response.status === 404) {
        setError(`'${target.code}' 주소를 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.`);
        setConfirmTarget(null);
        await fetchLinks(page, query);
        return;
      }

      if (!response.ok || !data.ok) {
        setError(data.error || "짧은 주소를 삭제하지 못했습니다.");
        return;
      }

      setConfirmTarget(null);
      setNotice(`'${target.code}' 짧은 주소를 삭제했습니다.`);
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchLinks(page, query);
      }
    } catch {
      setError("삭제 요청 중 통신 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setDeletingCode(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section
      aria-labelledby="short-links-admin-heading"
      style={{
        marginBottom: "28px",
        padding: "20px",
        background: "#ffffff",
        border: "1px solid var(--line, rgba(36, 38, 33, 0.12))",
        borderRadius: "16px",
        color: "var(--ink, #242621)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2 id="short-links-admin-heading" style={{ margin: "0 0 6px", fontSize: "1.18rem", lineHeight: 1.3 }}>
            주소 줄이기 관리
          </h2>
          <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--muted, #6e6d65)", lineHeight: 1.5 }}>
            조회수는 집계 시작 이후 중간 안내 화면이 열린 횟수만 셉니다.
          </p>
        </div>
        <a
          href="/short"
          className="button button-primary"
          style={{
            display: "inline-flex",
            alignItems: "center",
            whiteSpace: "nowrap",
            textDecoration: "none",
          }}
        >
          주소 줄이기 열기 →
        </a>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "16px",
          fontSize: "0.9rem",
        }}
      >
        <div
          style={{
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid var(--line, rgba(36, 38, 33, 0.12))",
            background: "rgba(36, 38, 33, 0.03)",
          }}
        >
          {query ? "검색된 링크" : "전체 링크"}: <strong>{total.toLocaleString("ko-KR")}개</strong>
        </div>
        <div
          style={{
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid var(--line, rgba(36, 38, 33, 0.12))",
            background: "rgba(36, 38, 33, 0.03)",
          }}
        >
          {query ? "검색 결과 조회수 합계" : "전체 조회수 합계"}: <strong>{totalViews.toLocaleString("ko-KR")}회</strong>
        </div>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "16px",
        }}
      >
        <label htmlFor="short-links-search" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)" }}>
          코드 또는 원본 주소 검색
        </label>
        <input
          id="short-links-search"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="코드 또는 원본 주소 검색"
          style={{
            flex: "1 1 220px",
            minWidth: 0,
            padding: "10px 12px",
            borderRadius: "10px",
            border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
            fontSize: "0.92rem",
            color: "var(--ink, #242621)",
            background: "#ffffff",
          }}
        />
        <button type="submit" className="button button-primary" disabled={loading}>
          검색
        </button>
        {(query || searchInput) && (
          <button
            type="button"
            className="button"
            onClick={handleSearchReset}
            disabled={loading}
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
              background: "#ffffff",
              color: "var(--ink, #242621)",
              cursor: loading ? "default" : "pointer",
            }}
          >
            초기화
          </button>
        )}
      </form>

      {error ? (
        <div className="admin-error-banner" role="alert" style={{ marginBottom: "14px" }}>
          {error}
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          style={{
            marginBottom: "14px",
            padding: "10px 14px",
            borderRadius: "10px",
            background: "rgba(42, 110, 62, 0.08)",
            border: "1px solid rgba(42, 110, 62, 0.24)",
            color: "#1f5430",
            fontSize: "0.9rem",
          }}
        >
          {notice}
        </div>
      ) : null}

      {confirmTarget ? (
        <div
          role="alertdialog"
          aria-modal="false"
          aria-labelledby="short-link-delete-title"
          style={{
            marginBottom: "16px",
            padding: "14px 16px",
            borderRadius: "12px",
            border: "1px solid rgba(167, 70, 40, 0.35)",
            background: "rgba(167, 70, 40, 0.06)",
          }}
        >
          <p id="short-link-delete-title" style={{ margin: "0 0 8px", fontWeight: 700, fontSize: "0.95rem" }}>
            이 짧은 주소를 삭제할까요?
          </p>
          <p style={{ margin: "0 0 4px", fontSize: "0.88rem", overflowWrap: "anywhere", wordBreak: "break-word" }}>
            짧은 주소: <strong>/s/{confirmTarget.code}</strong>
          </p>
          <p style={{ margin: "0 0 12px", fontSize: "0.88rem", overflowWrap: "anywhere", wordBreak: "break-word" }}>
            원본 호스트: <strong>{getOriginalHost(confirmTarget.targetUrl)}</strong>
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <button
              type="button"
              onClick={() => void handleDeleteConfirm()}
              disabled={deletingCode !== null}
              style={{
                padding: "8px 14px",
                borderRadius: "10px",
                border: "none",
                background: "var(--accent, #a74628)",
                color: "#ffffff",
                fontWeight: 600,
                cursor: deletingCode !== null ? "default" : "pointer",
                opacity: deletingCode !== null ? 0.65 : 1,
              }}
            >
              {deletingCode === confirmTarget.code ? "삭제 중..." : "삭제 확인"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmTarget(null)}
              disabled={deletingCode !== null}
              style={{
                padding: "8px 14px",
                borderRadius: "10px",
                border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
                background: "#ffffff",
                color: "var(--ink, #242621)",
                cursor: deletingCode !== null ? "default" : "pointer",
              }}
            >
              취소
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <p style={{ margin: "18px 0", fontSize: "0.92rem", color: "var(--muted, #6e6d65)" }}>
          짧은 주소 목록을 불러오는 중입니다...
        </p>
      ) : items.length === 0 ? (
        <p style={{ margin: "18px 0", fontSize: "0.92rem", color: "var(--muted, #6e6d65)" }}>
          {query ? `'${query}'에 맞는 짧은 주소가 없습니다.` : "등록된 짧은 주소가 없습니다."}
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {items.map((item) => {
            const shortUrl = buildShortUrl(item.code);
            const isDeleting = deletingCode === item.code;
            return (
              <article
                key={item.code}
                style={{
                  padding: "14px",
                  borderRadius: "12px",
                  border: "1px solid var(--line, rgba(36, 38, 33, 0.12))",
                  background: "rgba(36, 38, 33, 0.015)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "8px",
                  }}
                >
                  <div style={{ minWidth: 0, flex: "1 1 240px" }}>
                    <a
                      href={`/s/${encodeURIComponent(item.code)}`}
                      style={{
                        display: "inline-block",
                        fontWeight: 700,
                        color: "var(--accent, #a74628)",
                        textDecoration: "none",
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                        marginBottom: "4px",
                      }}
                    >
                      {shortUrl}
                    </a>
                    <div
                      style={{
                        fontSize: "0.86rem",
                        color: "var(--muted, #6e6d65)",
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                      }}
                    >
                      {item.targetUrl}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.code)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
                        background: "#ffffff",
                        color: "var(--ink, #242621)",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {copiedCode === item.code ? "복사됨" : "복사"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setError(null);
                        setConfirmTarget(item);
                      }}
                      disabled={deletingCode !== null}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        border: "1px solid rgba(167, 70, 40, 0.35)",
                        background: "#ffffff",
                        color: "var(--accent, #a74628)",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        cursor: deletingCode !== null ? "default" : "pointer",
                        opacity: isDeleting ? 0.6 : 1,
                      }}
                    >
                      {isDeleting ? "삭제 중..." : "삭제"}
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px 16px",
                    fontSize: "0.82rem",
                    color: "var(--muted, #6e6d65)",
                  }}
                >
                  <span>생성: {formatKst(item.createdAt)}</span>
                  <span>마지막 조회: {formatKst(item.lastViewedAt)}</span>
                  <span>조회수: <strong>{item.views.toLocaleString("ko-KR")}회</strong></span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {total > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            marginTop: "16px",
            paddingTop: "12px",
            borderTop: "1px solid var(--line, rgba(36, 38, 33, 0.1))",
            fontSize: "0.88rem",
          }}
        >
          <span style={{ color: "var(--muted, #6e6d65)" }}>
            {page} / {totalPages} 페이지
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={loading || page <= 1}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
                background: "#ffffff",
                color: "var(--ink, #242621)",
                cursor: loading || page <= 1 ? "default" : "pointer",
                opacity: loading || page <= 1 ? 0.5 : 1,
              }}
            >
              이전
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={loading || page >= totalPages}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                border: "1px solid var(--line, rgba(36, 38, 33, 0.2))",
                background: "#ffffff",
                color: "var(--ink, #242621)",
                cursor: loading || page >= totalPages ? "default" : "pointer",
                opacity: loading || page >= totalPages ? 0.5 : 1,
              }}
            >
              다음
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
