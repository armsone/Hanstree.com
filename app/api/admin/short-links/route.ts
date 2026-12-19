import { isRequestAuthenticated } from "../../../testflight-auth";
import { getD1 } from "../../../../db";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const CODE_PATTERN = /^[0-9A-Za-z]{6,16}$/;

interface ShortLinkRow {
  code: string;
  targetUrl: string;
  createdAt: number;
  views: number;
  lastViewedAt: number | null;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function buildLikePattern(value: string): string {
  return `%${value.replace(/[!%_]/g, (ch) => `!${ch}`)}%`;
}

async function ensureShortLinkTables(db: D1Database): Promise<void> {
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
      `CREATE TABLE IF NOT EXISTS short_link_stats (
         code TEXT PRIMARY KEY,
         views INTEGER NOT NULL DEFAULT 0,
         last_viewed_at INTEGER
       )`
    )
    .run();
}

export async function GET(request: Request): Promise<Response> {
  if (!(await isRequestAuthenticated(request))) {
    return jsonResponse({ error: "인증이 필요합니다." }, 401);
  }

  try {
    const url = new URL(request.url);
    const rawPage = url.searchParams.get("page");
    const parsedPage = rawPage === null ? 1 : Number(rawPage);
    const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;
    const rawQuery = url.searchParams.get("q");
    const query = rawQuery && rawQuery.trim() ? rawQuery.trim() : null;
    const db = await getD1();

    await ensureShortLinkTables(db);

    const offset = (page - 1) * PAGE_SIZE;
    const pattern = query ? buildLikePattern(query) : null;
    const whereClause = "(l.code LIKE ?1 ESCAPE '!' OR l.target_url LIKE ?1 ESCAPE '!')";

    const countResult = query
      ? await db
          .prepare(
            `SELECT COUNT(*) AS cnt,
                    COALESCE(SUM(COALESCE(s.views, 0)), 0) AS total_views
             FROM short_links l
             LEFT JOIN short_link_stats s ON s.code = l.code
             WHERE ${whereClause}`
          )
          .bind(pattern)
          .first<{ cnt: number; total_views: number }>()
      : await db
          .prepare(
            `SELECT COUNT(*) AS cnt,
                    COALESCE(SUM(COALESCE(s.views, 0)), 0) AS total_views
             FROM short_links l
             LEFT JOIN short_link_stats s ON s.code = l.code`
          )
          .first<{ cnt: number; total_views: number }>();

    const itemsResult = query
      ? await db
          .prepare(
            `SELECT l.code AS code,
                    l.target_url AS targetUrl,
                    l.created_at AS createdAt,
                    COALESCE(s.views, 0) AS views,
                    s.last_viewed_at AS lastViewedAt
             FROM short_links l
             LEFT JOIN short_link_stats s ON s.code = l.code
             WHERE ${whereClause}
             ORDER BY l.created_at DESC, l.code DESC
             LIMIT ?2 OFFSET ?3`
          )
          .bind(pattern, PAGE_SIZE, offset)
          .all<ShortLinkRow>()
      : await db
          .prepare(
            `SELECT l.code AS code,
                    l.target_url AS targetUrl,
                    l.created_at AS createdAt,
                    COALESCE(s.views, 0) AS views,
                    s.last_viewed_at AS lastViewedAt
             FROM short_links l
             LEFT JOIN short_link_stats s ON s.code = l.code
             ORDER BY l.created_at DESC, l.code DESC
             LIMIT ?1 OFFSET ?2`
          )
          .bind(PAGE_SIZE, offset)
          .all<ShortLinkRow>();

    const total = Number(countResult?.cnt ?? 0);
    const totalViews = Number(countResult?.total_views ?? 0);
    return jsonResponse({
      items: itemsResult.results ?? [],
      total,
      page,
      pageSize: PAGE_SIZE,
      totalViews,
    });
  } catch {
    return jsonResponse({ error: "단축 링크를 불러오지 못했습니다." }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  if (!(await isRequestAuthenticated(request))) {
    return jsonResponse({ error: "인증이 필요합니다." }, 401);
  }

  try {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (!origin || origin !== url.origin) {
      return jsonResponse({ error: "동일한 사이트에서만 요청할 수 있습니다." }, 403);
    }

    const codes = url.searchParams.getAll("code");
    const code = codes.length === 1 ? codes[0] : null;
    if (!code || !CODE_PATTERN.test(code)) {
      return jsonResponse({ error: "단축 링크를 찾을 수 없습니다." }, 404);
    }

    const db = await getD1();
    await ensureShortLinkTables(db);

    const existing = await db
      .prepare("SELECT 1 AS present FROM short_links WHERE code = ?1")
      .bind(code)
      .first<{ present: number }>();

    if (!existing) {
      return jsonResponse({ error: "단축 링크를 찾을 수 없습니다." }, 404);
    }

    await db.batch([
      db.prepare("DELETE FROM short_links WHERE code = ?1").bind(code),
      db.prepare("DELETE FROM short_link_stats WHERE code = ?1").bind(code),
    ]);

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ error: "단축 링크를 삭제하지 못했습니다." }, 500);
  }
}
