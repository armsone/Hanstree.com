/** Public short URL service for Hanstree.com using Cloudflare D1. */

export interface ShortLinksEnv {
  DB: D1Database;
  SHORT_LINK_SALT?: string;
}

const MAX_REQUEST_BYTES = 4096;
const MAX_URL_LENGTH = 2048;
const CODE_LENGTH = 8;
const CODE_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MAX_CODE_ATTEMPTS = 5;

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour rolling window
const RATE_LIMIT_RETENTION_MS = 24 * 60 * 60 * 1000; // 24 hours retention for rate limit buckets
const SALT_RETENTION_DAYS = 2; // Prune daily salts older than 2 days
const RATE_LIMIT_MAX_CREATIONS = 20;
const GLOBAL_MAX_LINKS = 50_000;

const CODE_PATTERN = /^[0-9A-Za-z]{6,16}$/;
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

const BASE_SECURITY_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

const CREATOR_CSP =
  "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

const INTERSTITIAL_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

let schemaReadyPromise: Promise<void> | null = null;
let statsSchemaReadyPromise: Promise<void> | null = null;

function ensureSchema(db: D1Database): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS short_links (
            code TEXT PRIMARY KEY,
            target_url TEXT NOT NULL,
            target_host TEXT NOT NULL,
            created_at INTEGER NOT NULL
          )`
        )
        .run();
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS short_link_rate_limits (
            bucket TEXT PRIMARY KEY,
            window_start INTEGER NOT NULL,
            count INTEGER NOT NULL
          )`
        )
        .run();
      await db
        .prepare(
          `CREATE INDEX IF NOT EXISTS idx_short_link_rate_limits_window_start
            ON short_link_rate_limits (window_start)`
        )
        .run();
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS short_link_daily_salts (
            day TEXT PRIMARY KEY,
            salt TEXT NOT NULL,
            created_at INTEGER NOT NULL
          )`
        )
        .run();
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function ensureStatsSchema(db: D1Database): Promise<void> {
  if (!statsSchemaReadyPromise) {
    statsSchemaReadyPromise = db
      .prepare(
        `CREATE TABLE IF NOT EXISTS short_link_stats (
           code TEXT PRIMARY KEY,
           views INTEGER NOT NULL DEFAULT 0,
           last_viewed_at INTEGER
         )`
      )
      .run()
      .then(() => undefined)
      .catch((err) => {
        statsSchemaReadyPromise = null;
        throw err;
      });
  }
  return statsSchemaReadyPromise;
}

async function recordShortLinkView(db: D1Database, code: string, nowMs: number): Promise<void> {
  await ensureStatsSchema(db);
  await db
    .prepare(
      `INSERT INTO short_link_stats (code, views, last_viewed_at)
       SELECT ?1, 1, ?2
       WHERE EXISTS (SELECT 1 FROM short_links WHERE short_links.code = ?1)
       ON CONFLICT(code) DO UPDATE SET
         views = short_link_stats.views + 1,
         last_viewed_at = ?2`
    )
    .bind(code, nowMs)
    .run();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function jsonResponse(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function htmlResponse(html: string, status: number, csp: string): Response {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": csp,
      ...BASE_SECURITY_HEADERS,
    },
  });
}

function isPrivateOrLocalIPv4(hostname: string): boolean {
  const parts = hostname.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : -1));
  if (nums.some((n) => n < 0 || n > 255)) return false;

  const [a, b, c] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // Link-local
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrLocalIPv6(hostname: string): boolean {
  if (!hostname.startsWith("[") || !hostname.endsWith("]")) return false;
  const raw = hostname.slice(1, -1).toLowerCase();
  if (raw === "::" || raw === "::1") return true;
  if (raw.startsWith("fc") || raw.startsWith("fd")) return true; // Unique local
  if (/^fe[89ab]/.test(raw)) return true; // Link-local
  if (raw.startsWith("ff")) return true; // Multicast
  if (raw.startsWith("::ffff:")) return true; // IPv4-mapped
  if (raw.startsWith("2001:db8:")) return true; // Documentation
  return false;
}

function isDisallowedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, "");
  if (!lower) return true;
  if (
    lower === "localhost" ||
    lower.endsWith(".localhost") ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".home.arpa")
  ) {
    return true;
  }
  if (isPrivateOrLocalIPv6(lower)) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) {
    return isPrivateOrLocalIPv4(lower);
  }
  // Reject single-label hostnames and numeric-only hosts
  if (!lower.includes(".")) return true;
  return false;
}

function isOwnShortLoop(parsed: URL, requestHostname: string): boolean {
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const reqHost = requestHostname.toLowerCase().replace(/\.$/, "");
  const isOwnHost =
    host === reqHost || host === "hanstree.com" || host === "www.hanstree.com";
  if (!isOwnHost) return false;
  const p = parsed.pathname;
  return p === "/s" || p.startsWith("/s/") || p === "/short" || p.startsWith("/api/short-links");
}

function validateDestinationUrl(
  rawInput: string,
  requestHostname: string
): { ok: true; url: string; hostname: string } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: "주소를 입력해 주세요." };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return { ok: false, error: `주소는 최대 ${MAX_URL_LENGTH}자까지 입력할 수 있습니다.` };
  }
  if (CONTROL_CHAR_PATTERN.test(trimmed)) {
    return { ok: false, error: "허용되지 않는 문자가 포함되어 있습니다." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "올바른 http:// 또는 https:// 주소를 입력해 주세요." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "http:// 또는 https:// 주소만 단축할 수 있습니다." };
  }
  if (parsed.username !== "" || parsed.password !== "") {
    return { ok: false, error: "아이디나 비밀번호가 포함된 주소는 허용되지 않습니다." };
  }
  if (isDisallowedHostname(parsed.hostname)) {
    return { ok: false, error: "로컬 또는 내부 네트워크 주소는 단축할 수 없습니다." };
  }
  if (isOwnShortLoop(parsed, requestHostname)) {
    return { ok: false, error: "Hanstree 단축 링크 자체는 다시 단축할 수 없습니다." };
  }

  // parsed.toString() preserves duplicate query parameters and fragments per WHATWG URL spec.
  return {
    ok: true,
    url: parsed.toString(),
    hostname: parsed.hostname.toLowerCase(),
  };
}

function generateCompactCode(): string {
  const alphabetLen = CODE_ALPHABET.length; // 62
  const maxValidByte = 256 - (256 % alphabetLen); // 248 (rejection sampling, no modulo bias)
  const chars: string[] = [];
  const buf = new Uint8Array(CODE_LENGTH * 2);

  while (chars.length < CODE_LENGTH) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length && chars.length < CODE_LENGTH; i++) {
      const b = buf[i];
      if (b < maxValidByte) {
        chars.push(CODE_ALPHABET[b % alphabetLen]);
      }
    }
  }
  return chars.join("");
}

async function getOrCreateDailySalt(db: D1Database, day: string, nowMs: number): Promise<string> {
  await db
    .prepare(
      `INSERT INTO short_link_daily_salts (day, salt, created_at)
       VALUES (?1, lower(hex(randomblob(32))), ?2)
       ON CONFLICT(day) DO NOTHING`
    )
    .bind(day, nowMs)
    .run();

  const row = await db
    .prepare("SELECT salt FROM short_link_daily_salts WHERE day = ?1")
    .bind(day)
    .first<{ salt: string }>();

  if (!row?.salt) {
    throw new Error("Failed to load daily salt for rate limiting.");
  }
  return row.salt;
}

async function computeDailyIpBucket(request: Request, env: ShortLinksEnv, nowMs: number): Promise<string> {
  const ip =
    request.headers.get("CF-Connecting-IP") ??
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown";
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const configuredSalt = env.SHORT_LINK_SALT?.trim();
  const salt = configuredSalt
    ? configuredSalt
    : await getOrCreateDailySalt(env.DB, day, nowMs);
  const data = new TextEncoder().encode(`${salt}:${day}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest).slice(0, 16);
  let hex = "";
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, "0");
  }
  return `${day}:${hex}`;
}

async function readBoundedJson(
  request: Request
): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader) {
    const len = Number(contentLengthHeader);
    if (Number.isFinite(len) && len > MAX_REQUEST_BYTES) {
      return { ok: false, status: 413, error: "요청 크기가 너무 큽니다." };
    }
  }

  if (!request.body) {
    return { ok: false, status: 400, error: "요청 본문이 비어 있습니다." };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, error: "요청 크기가 너무 큽니다." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "요청 본문을 읽을 수 없습니다." };
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(merged);
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: "올바른 JSON 형식이 아닙니다." };
  }
}

async function handleCreateShortLink(request: Request, url: URL, env: ShortLinksEnv): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ error: "허용되지 않는 요청 방식입니다." }, 405, { Allow: "POST" });
  }

  const origin = request.headers.get("Origin");
  if (!origin || origin !== url.origin) {
    return jsonResponse({ error: "동일한 사이트에서만 요청할 수 있습니다." }, 403);
  }

  const contentType = (request.headers.get("Content-Type") ?? "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return jsonResponse({ error: "JSON 요청만 지원합니다." }, 415);
  }

  const parsedBody = await readBoundedJson(request);
  if (!parsedBody.ok) {
    return jsonResponse({ error: parsedBody.error }, parsedBody.status);
  }

  if (
    typeof parsedBody.value !== "object" ||
    parsedBody.value === null ||
    typeof (parsedBody.value as Record<string, unknown>).url !== "string"
  ) {
    return jsonResponse({ error: "url 문자열 필드가 필요합니다." }, 400);
  }

  const validation = validateDestinationUrl(
    (parsedBody.value as Record<string, unknown>).url as string,
    url.hostname
  );
  if (!validation.ok) {
    return jsonResponse({ error: validation.error }, 400);
  }

  await ensureSchema(env.DB);
  const nowMs = Date.now();
  const cutoffDay = new Date(nowMs - SALT_RETENTION_DAYS * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  await env.DB
    .prepare("DELETE FROM short_link_rate_limits WHERE window_start < ?1")
    .bind(nowMs - RATE_LIMIT_RETENTION_MS)
    .run();
  await env.DB
    .prepare("DELETE FROM short_link_daily_salts WHERE day < ?1")
    .bind(cutoffDay)
    .run();

  const bucket = await computeDailyIpBucket(request, env, nowMs);
  const rateResult = await env.DB
    .prepare(
      `INSERT INTO short_link_rate_limits (bucket, window_start, count)
       VALUES (?1, ?2, 1)
       ON CONFLICT(bucket) DO UPDATE SET
         window_start = CASE WHEN ?2 - short_link_rate_limits.window_start >= ?3 THEN ?2 ELSE short_link_rate_limits.window_start END,
         count = CASE WHEN ?2 - short_link_rate_limits.window_start >= ?3 THEN 1 ELSE short_link_rate_limits.count + 1 END
       WHERE (?2 - short_link_rate_limits.window_start >= ?3) OR (short_link_rate_limits.count < ?4)`
    )
    .bind(bucket, nowMs, RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_CREATIONS)
    .run();

  if (!rateResult.meta.changes) {
    return jsonResponse(
      { error: "단축 URL 생성 한도를 잠시 초과했습니다. 나중에 다시 시도해 주세요." },
      429
    );
  }

  const countRow = await env.DB
    .prepare("SELECT COUNT(*) AS cnt FROM short_links")
    .first<{ cnt: number }>();
  if ((countRow?.cnt ?? 0) >= GLOBAL_MAX_LINKS) {
    return jsonResponse(
      { error: "현재 저장 용량이 가득 차 새 단축 URL을 만들 수 없습니다." },
      503
    );
  }

  let createdCode: string | null = null;
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const candidate = generateCompactCode();
    const insertResult = await env.DB
      .prepare(
        `INSERT INTO short_links (code, target_url, target_host, created_at)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(code) DO NOTHING`
      )
      .bind(candidate, validation.url, validation.hostname, nowMs)
      .run();

    if (insertResult.meta.changes === 1) {
      createdCode = candidate;
      break;
    }
  }

  if (!createdCode) {
    return jsonResponse({ error: "단축 코드를 생성하지 못했습니다. 다시 시도해 주세요." }, 503);
  }

  const shortUrl = `${url.origin}/s/${createdCode}`;
  return jsonResponse(
    {
      code: createdCode,
      shortUrl,
      targetHost: validation.hostname,
    },
    201
  );
}

function renderCreatorPage(): string {
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="referrer" content="no-referrer" />
  <title>Hanstree 단축 URL</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f6f8fb;
      --card: #ffffff;
      --text: #111827;
      --muted: #4b5563;
      --border: #e5e7eb;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --danger-bg: #fef2f2;
      --danger-border: #fecaca;
      --danger-text: #991b1b;
      --ok-bg: #eff6ff;
      --ok-border: #bfdbfe;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", "Segoe UI", sans-serif;
      line-height: 1.5;
    }
    main {
      width: 100%;
      max-width: 560px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 32px 24px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
      color: var(--accent);
      text-decoration: none;
      margin-bottom: 12px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 26px;
      letter-spacing: -0.02em;
    }
    .subtitle {
      margin: 0 0 24px;
      font-size: 15px;
      color: var(--muted);
    }
    label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    input[type="url"] {
      width: 100%;
      padding: 13px 14px;
      font-size: 16px;
      color: var(--text);
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input[type="url"]:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
    }
    .actions {
      margin-top: 14px;
      display: flex;
      gap: 10px;
    }
    button {
      appearance: none;
      border: 0;
      border-radius: 12px;
      padding: 13px 18px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, opacity 0.15s ease;
    }
    button:focus-visible {
      outline: 3px solid rgba(37, 99, 235, 0.35);
      outline-offset: 2px;
    }
    .primary {
      width: 100%;
      background: var(--accent);
      color: #ffffff;
    }
    .primary:hover:not(:disabled) {
      background: var(--accent-hover);
    }
    .primary:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    .secondary {
      background: #e2e8f0;
      color: #0f172a;
      white-space: nowrap;
    }
    .secondary:hover {
      background: #cbd5e1;
    }
    .alert {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid var(--danger-border);
      background: var(--danger-bg);
      color: var(--danger-text);
      font-size: 14px;
    }
    .result {
      margin-top: 18px;
      padding: 16px;
      border-radius: 14px;
      border: 1px solid var(--ok-border);
      background: var(--ok-bg);
    }
    .result-label {
      font-size: 13px;
      font-weight: 600;
      color: #1e40af;
      margin-bottom: 8px;
    }
    .result-row {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }
    .result-url {
      flex: 1 1 220px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #bfdbfe;
      background: #ffffff;
      color: var(--text);
      font-size: 15px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      word-break: break-all;
    }
    .copy-status {
      margin: 8px 0 0;
      font-size: 13px;
      color: #1e40af;
      min-height: 18px;
    }
    .notice {
      margin-top: 22px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      font-size: 13px;
      color: var(--muted);
    }
    [hidden] { display: none !important; }
  </style>
</head>
<body>
  <main>
    <a class="brand" href="/">Hanstree.com</a>
    <h1>단축 URL 만들기</h1>
    <p class="subtitle">긴 웹 주소를 짧고 공유하기 쉬운 주소로 바꿉니다. 이동 전에는 항상 실제 도메인을 먼저 보여줍니다.</p>

    <form id="short-form" novalidate>
      <label for="long-url">원래 주소 (http:// 또는 https://)</label>
      <input
        id="long-url"
        name="url"
        type="url"
        inputmode="url"
        autocomplete="off"
        placeholder="https://example.com/path?query=1"
        required
      />
      <div class="actions">
        <button id="submit-btn" class="primary" type="submit">단축 URL 만들기</button>
      </div>
    </form>

    <div id="error-box" class="alert" role="alert" aria-live="polite" hidden></div>

    <section id="result-box" class="result" aria-live="polite" hidden>
      <div class="result-label">생성된 단축 URL</div>
      <div class="result-row">
        <input id="short-url-output" class="result-url" type="text" readonly aria-label="생성된 단축 URL" />
        <button id="copy-btn" class="secondary" type="button">복사</button>
      </div>
      <p id="copy-status" class="copy-status"></p>
    </section>

    <p class="notice">
      개인정보 안내: 입력한 원래 주소는 단축 링크 연결을 위해 서버에 저장되며, 이 단축 링크를 가진 사람은 누구나 원래 전체 주소를 볼 수 있습니다.
      비밀번호·토큰·개인정보가 포함된 주소는 입력하지 마세요.
      남용 방지를 위해 하루 단위로 바뀌는 무작위 값으로 암호화된(해시) 요청 제한 정보만 24시간 내외로 임시 보관하며, 원본 IP 주소는 저장하지 않습니다.
    </p>
  </main>

  <script>
    (() => {
      const form = document.getElementById("short-form");
      const input = document.getElementById("long-url");
      const submitBtn = document.getElementById("submit-btn");
      const errorBox = document.getElementById("error-box");
      const resultBox = document.getElementById("result-box");
      const output = document.getElementById("short-url-output");
      const copyBtn = document.getElementById("copy-btn");
      const copyStatus = document.getElementById("copy-status");

      function showError(msg) {
        errorBox.textContent = msg;
        errorBox.hidden = false;
        resultBox.hidden = true;
      }

      function clearError() {
        errorBox.textContent = "";
        errorBox.hidden = true;
      }

      function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
        document.body.removeChild(ta);
        return ok;
      }

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearError();
        copyStatus.textContent = "";

        const rawUrl = input.value.trim();
        if (!rawUrl) {
          showError("단축할 주소를 입력해 주세요.");
          input.focus();
          return;
        }

        submitBtn.disabled = true;
        const originalLabel = submitBtn.textContent;
        submitBtn.textContent = "만드는 중...";

        try {
          const res = await fetch("/api/short-links", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: rawUrl }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.shortUrl) {
            showError(data.error || "단축 URL을 만들지 못했습니다. 다시 시도해 주세요.");
            return;
          }
          output.value = data.shortUrl;
          resultBox.hidden = false;
          output.focus();
          output.select();
        } catch {
          showError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });

      copyBtn.addEventListener("click", async () => {
        const text = output.value;
        if (!text) return;
        let copied = false;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          try {
            await navigator.clipboard.writeText(text);
            copied = true;
          } catch {
            copied = fallbackCopy(text);
          }
        } else {
          copied = fallbackCopy(text);
        }
        copyStatus.textContent = copied
          ? "클립보드에 복사했습니다."
          : "자동 복사에 실패했습니다. 주소를 직접 선택해 복사해 주세요.";
      });
    })();
  </script>
</body>
</html>`;
}

function renderInterstitialPage(targetHost: string, targetUrl: string): string {
  const safeHost = escapeHtml(targetHost);
  const safeUrl = escapeHtml(targetUrl);
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="referrer" content="no-referrer" />
  <title>이동 확인 · Hanstree 단축 URL</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f6f8fb;
      --card: #ffffff;
      --text: #111827;
      --muted: #4b5563;
      --border: #e5e7eb;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", "Segoe UI", sans-serif;
      line-height: 1.5;
    }
    main {
      width: 100%;
      max-width: 560px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 32px 24px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
    }
    .eyebrow {
      font-size: 13px;
      font-weight: 700;
      color: var(--accent);
      margin: 0 0 10px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 24px;
      letter-spacing: -0.02em;
    }
    .desc {
      margin: 0 0 20px;
      font-size: 15px;
      color: var(--muted);
    }
    .host-card {
      padding: 16px;
      border-radius: 14px;
      border: 1px solid #bfdbfe;
      background: #eff6ff;
      margin-bottom: 16px;
    }
    .host-label {
      font-size: 12px;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 4px;
    }
    .host-value {
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      word-break: break-all;
    }
    .full-url {
      margin: 0 0 22px;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: #f8fafc;
      font-size: 13px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      word-break: break-all;
    }
    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 13px 18px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
    }
    .primary {
      flex: 1 1 180px;
      background: var(--accent);
      color: #ffffff;
    }
    .primary:hover {
      background: var(--accent-hover);
    }
    .secondary {
      background: #e2e8f0;
      color: #0f172a;
    }
    .secondary:hover {
      background: #cbd5e1;
    }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">Hanstree 단축 URL</p>
    <h1>아래 사이트로 이동합니다</h1>
    <p class="desc">안전을 위해 자동 이동하지 않습니다. 실제 도메인 주소를 확인한 뒤 계속 이동하세요.</p>

    <div class="host-card">
      <div class="host-label">이동할 도메인</div>
      <div class="host-value">${safeHost}</div>
    </div>

    <p class="full-url">${safeUrl}</p>

    <div class="actions">
      <a class="btn primary" href="${safeUrl}" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer">계속 이동하기</a>
      <a class="btn secondary" href="/short">취소</a>
    </div>
  </main>
</body>
</html>`;
}

function renderNotFoundPage(): string {
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="referrer" content="no-referrer" />
  <title>링크를 찾을 수 없음 · Hanstree</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background: #f6f8fb;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", "Segoe UI", sans-serif;
    }
    main {
      width: 100%;
      max-width: 480px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 20px;
      padding: 32px 24px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
    }
    h1 { margin: 0 0 8px; font-size: 22px; }
    p { margin: 0 0 20px; color: #4b5563; font-size: 15px; }
    a {
      display: inline-block;
      padding: 12px 18px;
      border-radius: 12px;
      background: #2563eb;
      color: #ffffff;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <main>
    <h1>단축 링크를 찾을 수 없습니다</h1>
    <p>주소가 잘못되었거나 존재하지 않는 단축 링크입니다.</p>
    <a href="/short">단축 URL 만들기</a>
  </main>
</body>
</html>`;
}

async function handleResolveShortLink(
  request: Request,
  url: URL,
  code: string,
  env: ShortLinksEnv
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD", ...BASE_SECURITY_HEADERS },
    });
  }

  if (!CODE_PATTERN.test(code)) {
    return htmlResponse(renderNotFoundPage(), 404, INTERSTITIAL_CSP);
  }

  await ensureSchema(env.DB);
  const row = await env.DB
    .prepare("SELECT target_url, target_host FROM short_links WHERE code = ?1")
    .bind(code)
    .first<{ target_url: string; target_host: string }>();

  if (!row) {
    return htmlResponse(renderNotFoundPage(), 404, INTERSTITIAL_CSP);
  }

  const recheck = validateDestinationUrl(row.target_url, url.hostname);
  if (!recheck.ok) {
    return htmlResponse(renderNotFoundPage(), 404, INTERSTITIAL_CSP);
  }

  if (request.method === "GET") {
    try {
      await recordShortLinkView(env.DB, code, Date.now());
    } catch {
      // View statistics are best-effort and must never break link resolution.
    }
  }

  return htmlResponse(renderInterstitialPage(recheck.hostname, recheck.url), 200, INTERSTITIAL_CSP);
}

export async function handleShortLinks(
  request: Request,
  env: ShortLinksEnv
): Promise<Response | null> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === "/short") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD", ...BASE_SECURITY_HEADERS },
      });
    }
    return htmlResponse(renderCreatorPage(), 200, CREATOR_CSP);
  }

  if (pathname === "/api/short-links") {
    return handleCreateShortLink(request, url, env);
  }

  if (pathname.startsWith("/s/")) {
    const code = pathname.slice(3);
    return handleResolveShortLink(request, url, code, env);
  }

  return null;
}
