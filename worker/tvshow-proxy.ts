/**
 * /tvshow 제한 역프록시. 방문자 주소창에는 nasfinder.com/tvshow, hanstree.com/tvshow 만 보이고,
 * 실제 NAS 주소는 응답 어디에도 노출하지 않는다.
 * - 고정 업스트림 한 곳, 정확한 파일 허용목록만 통과(경로 탈출·DSM 관리경로 불가)
 * - 쿠키는 nftv_dev / nftv_out / nftv_lk 만 양방향 허용(Path=/tvshow/ 재지정)
 * - 인증 헤더·그 밖의 쿠키·Referer 는 업스트림에 전달하지 않음
 */

const UPSTREAM = "https://hanstree.synology.me:5004/webman/3rdparty/NasFinderTV/";
const UPSTREAM_ORIGIN = new URL(UPSTREAM).origin;
const PUBLIC_HOSTS = new Set(["nasfinder.com", "www.nasfinder.com", "hanstree.com", "www.hanstree.com"]);
const BASE_PATH = "/tvshow/";
const COOKIES = new Set(["nftv_dev", "nftv_out", "nftv_lk"]);

// 공개 경로 -> 업스트림 파일명. 이 표에 없는 경로는 모두 404.
const FILES: Record<string, string> = {
  "/tvshow/": "index.html",
  "/tvshow/index.html": "index.html",
  "/tvshow/folders.js": "folders.js",
  "/tvshow/subtitles.js": "subtitles.js",
  "/tvshow/sw.js": "sw.js",
  "/tvshow/nftv-dsm.js": "nftv-dsm.js",
  "/tvshow/tv.cgi": "tv.cgi",
};

const RESPONSE_HEADERS = [
  "content-type", "content-length", "content-range", "accept-ranges", "content-disposition",
];
const REQUEST_HEADERS = ["accept", "accept-language", "range", "content-type", "user-agent"];
const MAX_QUERY = 2048;
const MAX_BODY = 64 * 1024;

function reply(status: number, extra: Record<string, string> = {}): Response {
  return new Response(status === 204 ? null : status === 405 ? "Method Not Allowed" : "Not Found", {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      ...extra,
    },
  });
}

function fail(status: number): Response {
  return new Response(status === 502 ? "Bad Gateway" : "Not Found", {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** 허용 쿠키만 골라 업스트림용 Cookie 헤더로 만든다. */
function filterRequestCookies(header: string | null): string {
  if (!header) return "";
  const out: string[] = [];
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 1) continue;
    const name = part.slice(0, i).trim();
    if (COOKIES.has(name)) out.push(`${name}=${part.slice(i + 1).trim()}`);
  }
  return out.join("; ");
}

/** 업스트림 Set-Cookie 를 허용 이름만 남기고 Path/Domain 을 재지정한다. */
function rewriteSetCookie(raw: string): string | null {
  const parts = raw.split(";").map((p) => p.trim());
  const first = parts.shift() ?? "";
  const eq = first.indexOf("=");
  if (eq < 1 || !COOKIES.has(first.slice(0, eq).trim())) return null;
  const kept = [first];
  let sameSite = "";
  for (const attr of parts) {
    const key = attr.split("=")[0].trim().toLowerCase();
    if (key === "path" || key === "domain" || key === "secure" || key === "httponly") continue;
    if (key === "samesite") { sameSite = attr; continue; }
    if (key === "expires" || key === "max-age") kept.push(attr);
  }
  kept.push(`Path=${BASE_PATH}`, "Secure", "HttpOnly", sameSite || "SameSite=Strict");
  return kept.join("; ");
}

/** POST 는 같은 출처 + X-NFTV 일 때만. 통과하면 true. */
function strictSameOrigin(request: Request, url: URL): boolean {
  if (request.headers.get("x-nftv") !== "1") return false;
  const site = (request.headers.get("sec-fetch-site") ?? "").toLowerCase();
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (origin !== url.origin) return false; // 정확히 일치(없음·null·타 출처 거부)
  return true;
}

export function isTvshowRequest(url: URL): boolean {
  return PUBLIC_HOSTS.has(url.hostname)
    && (url.pathname === "/tvshow" || url.pathname.startsWith(BASE_PATH));
}

export async function handleTvshow(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === "/tvshow" && (request.method === "GET" || request.method === "HEAD")) {
    // 서비스워커 범위상 /tvshow/ 로만 정규화(기존 쿼리 버림, 같은 도메인 상대 경로).
    return new Response(null, {
      status: 302,
      headers: { Location: BASE_PATH, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
    });
  }
  const file = FILES[url.pathname];
  if (!file) return fail(404);

  const method = request.method;
  const isCgi = file === "tv.cgi";
  if (method !== "GET" && method !== "HEAD" && !(method === "POST" && isCgi)) {
    return reply(405, { Allow: isCgi ? "GET, HEAD, POST" : "GET, HEAD" });
  }
  if (isCgi && url.search.length > MAX_QUERY) return fail(404);

  const site = (request.headers.get("sec-fetch-site") ?? "").toLowerCase();
  if (isCgi) {
    // 교차 출처 호출 거부(GET 포함): 쿠키 인증 API 이므로.
    if (site && site !== "same-origin" && site !== "none") return fail(404);
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return fail(404);
  }
  if (method === "POST" && !strictSameOrigin(request, url)) return fail(404);

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const v = request.headers.get(name);
    if (v) headers.set(name, v);
  }
  const cookie = filterRequestCookies(request.headers.get("cookie"));
  if (cookie) headers.set("cookie", cookie);
  if (method === "POST") {
    headers.set("x-nftv", "1");
    headers.set("origin", UPSTREAM_ORIGIN);
    headers.set("sec-fetch-site", "same-origin");
  } else if (request.headers.get("x-nftv") === "1") {
    headers.set("x-nftv", "1");
  }

  let body: ArrayBuffer | undefined;
  if (method === "POST") {
    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_BODY) return fail(404);
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY) return fail(404);
  }

  let upstream: Response;
  try {
    upstream = await fetch(UPSTREAM + file + (isCgi ? url.search : ""), {
      method, headers, body, redirect: "manual",
    });
  } catch {
    return fail(502);
  }

  // 리다이렉트·정적 파일 오류 페이지는 주소가 섞일 수 있어 일반 응답으로 대체.
  if (upstream.status >= 300 && upstream.status < 400) return fail(502);
  const type = (upstream.headers.get("content-type") ?? "").toLowerCase();
  if (!isCgi && upstream.status !== 200) return fail(upstream.status === 404 ? 404 : 502);
  if (isCgi && upstream.status >= 400 && !type.startsWith("application/json")) return fail(502);

  const out = new Headers();
  for (const name of RESPONSE_HEADERS) {
    const v = upstream.headers.get(name);
    if (v) out.set(name, v);
  }
  for (const c of upstream.headers.getSetCookie()) {
    const rewritten = rewriteSetCookie(c);
    if (rewritten) out.append("set-cookie", rewritten);
  }
  out.set("Cache-Control", "no-store");
  out.set("Referrer-Policy", "no-referrer");
  out.set("X-Content-Type-Options", "nosniff");

  if (file === "index.html" && upstream.status === 200 && method !== "HEAD") {
    let html = await upstream.text();
    const tag = `<base href="${BASE_PATH}">`;
    html = /<head[^>]*>/i.test(html)
      ? html.replace(/<head[^>]*>/i, (m) => `${m}\n  ${tag}`)
      : tag + html;
    out.delete("content-length");
    out.set("Content-Type", "text/html; charset=utf-8");
    return new Response(html, { status: 200, headers: out });
  }

  return new Response(method === "HEAD" ? null : upstream.body, { status: upstream.status, headers: out });
}
