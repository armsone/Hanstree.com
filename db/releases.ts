import { getD1 } from "./index";
import { RELEASE_DOWNLOADS, type DownloadKey } from "../app/releases";
import type { ReleaseInfo } from "../app/releaseInfo";

type Asset = { name: string; state: string; size: number; browser_download_url: string; digest?: string | null };
type Release = { id: number; tag_name: string; html_url: string; published_at: string | null; draft: boolean; prerelease: boolean; assets: Asset[] };
const TTL = 5 * 60_000;

// 운영에서 이미 안내한 지정 버전 가운데 ID·태그·파일 전송까지 직접 확인한 공개 릴리스입니다.
// GitHub API로 확인할 수 없고 저장된 확인 기록도 없을 때만, 정확히 같은 앱과 ID에 한해 사용합니다.
const VERIFIED_RELEASES: Partial<Record<DownloadKey, { releaseId: number; tagName: string; assetName: string }>> = {
  "HanClip-Android": { releaseId: 474523306, tagName: "android-v2.6.0", assetName: "HanClip-Android-2.6.0.apk" },
  "S.tand-Android": { releaseId: 461669343, tagName: "android-v2.6.13", assetName: "S.tand-Android-2.6.13.apk" },
  "Hana-Android": { releaseId: 503582107, tagName: "android-v0.9.0", assetName: "Hana-Android-0.9.0.apk" },
  "OurButton-Android": { releaseId: 412375832, tagName: "android-v2.2.1", assetName: "OurButton-Android-2.2.1.apk" },
  "Stargram-Android": { releaseId: 474515695, tagName: "android-v2.8.2", assetName: "Stargram-Android-2.8.2.apk" },
  "DenimDex-Android": { releaseId: 431046818, tagName: "android-v0.3.8", assetName: "DenimDex-Android-0.3.8.apk" },
  "SMTranslator-MacOS": { releaseId: 505850637, tagName: "v1.85.5", assetName: "HanTool-1.85.5.dmg" },
  AIBI: { releaseId: 474523921, tagName: "v0.5.8", assetName: "AIBI-0.5.8.zip" },
};

async function github<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, { headers: { Accept: "application/vnd.github+json", "User-Agent": "Hanstree-release-info", "X-GitHub-Api-Version": "2026-03-10" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`GitHub release lookup: ${response.status}`);
  return response.json() as Promise<T>;
}

function assetUrlAllowed(key: DownloadKey, url: string) {
  return url.startsWith(`https://github.com/armsone/${RELEASE_DOWNLOADS[key].repo}/releases/download/`);
}

function bootstrap(key: DownloadKey): ReleaseInfo {
  const config = RELEASE_DOWNLOADS[key];
  const url = new URL(config.fallbackUrl, "https://hanstree.com");
  const parts = url.pathname.split("/");
  const tagName = config.fallbackUrl.startsWith("/") ? "" : decodeURIComponent(parts[5] || "");
  const name = decodeURIComponent(parts.at(-1) || "");
  return { key, releaseId: null, tagName, version: (tagName || name).match(/\d+\.\d+\.\d+/)?.[0] ?? null, publishedAt: null, checkedAt: null, source: "bootstrap", preview: Boolean(config.allowPreview), downloadUrl: config.fallbackUrl, releaseUrl: tagName ? `https://github.com/armsone/${config.repo}/releases/tag/${encodeURIComponent(tagName)}` : "https://github.com/armsone/Hanstree.com/releases", asset: config.releasePage ? null : { name, size: null, sha256: null }, build: null, versionCode: null, minimumOS: null };
}

async function fromRelease(key: DownloadKey, release: Release): Promise<ReleaseInfo | null> {
  const config = RELEASE_DOWNLOADS[key];
  if (release.draft || (release.prerelease && !config.allowPreview && !config.pinnedPreviewTag) ||
    (config.tagPattern && !config.tagPattern.test(release.tag_name)) ||
    !release.html_url.startsWith(`https://github.com/armsone/${config.repo}/releases/tag/`)) return null;
  const assets = release.assets.filter((asset) => asset.state === "uploaded" && asset.size > 0 && config.assetPattern.test(asset.name) && assetUrlAllowed(key, asset.browser_download_url));
  if (!config.releasePage && assets.length !== 1) {
    if (assets.length > 1) throw new Error(`Ambiguous release assets: ${key}`);
    return null;
  }
  const asset = assets[0];
  const info: ReleaseInfo = { key, releaseId: release.id, tagName: release.tag_name, version: release.tag_name.match(/\d+\.\d+\.\d+/)?.[0] ?? asset?.name.match(/\d+\.\d+\.\d+/)?.[0] ?? null, publishedAt: release.published_at, checkedAt: new Date().toISOString(), source: "github", preview: release.prerelease, downloadUrl: config.releasePage ? release.html_url : asset.browser_download_url, releaseUrl: release.html_url, asset: asset ? { name: asset.name, size: asset.size, sha256: asset.digest?.replace(/^sha256:/, "") ?? null } : null, build: asset?.name.match(/-(\d{12})(?:\.|-)/)?.[1] ?? null, versionCode: null, minimumOS: null };
  const metadata = release.assets.find((item) => item.name === "release.json" && item.state === "uploaded" && item.size > 0 && item.size <= 65536 && assetUrlAllowed(key, item.browser_download_url));
  if (metadata && asset) {
    const response = await fetch(metadata.browser_download_url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Release metadata unavailable");
    const body = await response.text();
    if (body.length > 65536) throw new Error("Release metadata too large");
    const data = JSON.parse(body) as { schemaVersion: number; downloads: { key: string; version: string; build?: string; versionCode?: number; minimumOS?: string; asset: { name: string; size: number; sha256: string } }[] };
    if (data.schemaVersion !== 1 || !Array.isArray(data.downloads)) throw new Error("Invalid release metadata");
    const entries = data.downloads.filter((item) => item.key === key);
    if (entries.length !== 1) throw new Error("Missing or ambiguous release metadata");
    const entry = entries[0];
    if (entry.version !== info.version || entry.asset.name !== asset.name || entry.asset.size !== asset.size || !/^[a-f0-9]{64}$/i.test(entry.asset.sha256) || (info.asset?.sha256 && info.asset.sha256 !== entry.asset.sha256)) throw new Error("Release metadata does not match asset");
    info.asset!.sha256 = entry.asset.sha256;
    info.build = typeof entry.build === "string" && /^\d{1,20}$/.test(entry.build) ? entry.build : info.build;
    info.versionCode = Number.isSafeInteger(entry.versionCode) && entry.versionCode! > 0 ? entry.versionCode! : null;
    info.minimumOS = typeof entry.minimumOS === "string" && entry.minimumOS.length <= 100 ? entry.minimumOS : null;
  }
  return info;
}

// GitHub API가 403/429로 막힐 때만, 일반 정식 최신 채널의 공개 release.json으로 현재 릴리스를 확인합니다. APK는 내려받지 않습니다.
async function fromPublicMetadata(key: DownloadKey): Promise<ReleaseInfo> {
  const config = RELEASE_DOWNLOADS[key];
  const prefix = `/armsone/${config.repo}/releases/download/`;
  // latest -> tag의 release.json 주소로 가는 첫 리다이렉트만 직접 확인하고, 그 뒤 저장소 CDN 리다이렉트는 따라갑니다.
  const hop = await fetch(`https://github.com/armsone/${encodeURIComponent(config.repo)}/releases/latest/download/release.json`, { redirect: "manual", signal: AbortSignal.timeout(8000) });
  const location = hop.headers.get("location");
  if (hop.status < 300 || hop.status > 399 || !location) throw new Error("Public release metadata unavailable");
  const finalUrl = new URL(location, "https://github.com");
  const rest = finalUrl.pathname.slice(prefix.length).split("/");
  if (finalUrl.origin !== "https://github.com" || !finalUrl.pathname.startsWith(prefix) || rest.length !== 2 || rest[1] !== "release.json") throw new Error("Public release metadata unavailable");
  const tagName = decodeURIComponent(rest[0]);
  if (config.tagPattern && !config.tagPattern.test(tagName)) throw new Error("Public release metadata tag mismatch");
  const response = await fetch(finalUrl, { redirect: "follow", signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Public release metadata unavailable");
  const body = await response.text();
  if (body.length > 65536) throw new Error("Release metadata too large");
  const data = JSON.parse(body) as { schemaVersion: number; downloads: { key: string; version: string; build?: string; versionCode?: number; minimumOS?: string; asset: { name: string; size: number; sha256: string } }[] };
  if (data.schemaVersion !== 1 || !Array.isArray(data.downloads)) throw new Error("Invalid release metadata");
  const entries = data.downloads.filter((item) => item.key === key);
  if (entries.length !== 1) throw new Error("Missing or ambiguous release metadata");
  const entry = entries[0];
  const version = tagName.match(/\d+\.\d+\.\d+/)?.[0];
  if (!version || entry.version !== version || typeof entry.asset?.name !== "string" || !config.assetPattern.test(entry.asset.name) || !Number.isSafeInteger(entry.asset.size) || entry.asset.size <= 0 || !/^[a-f0-9]{64}$/i.test(entry.asset.sha256)) throw new Error("Invalid public release metadata");
  const build = typeof entry.build === "string" && /^\d{1,20}$/.test(entry.build) ? entry.build : null;
  const versionCode = Number.isSafeInteger(entry.versionCode) && entry.versionCode! > 0 ? entry.versionCode! : null;
  if (build === null && entry.build !== undefined) throw new Error("Invalid public release metadata");
  if (entry.versionCode !== undefined && versionCode === null) throw new Error("Invalid public release metadata");
  const downloadUrl = `https://github.com${prefix}${encodeURIComponent(tagName)}/${encodeURIComponent(entry.asset.name)}`;
  const head = await fetch(downloadUrl, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) });
  const length = head.headers.get("content-length");
  if (head.status !== 200 || (length !== null && Number(length) !== entry.asset.size)) throw new Error("Public release asset unavailable");
  return { key, releaseId: null, tagName, version, publishedAt: null, checkedAt: new Date().toISOString(), source: "github", preview: false, downloadUrl, releaseUrl: `https://github.com/armsone/${config.repo}/releases/tag/${encodeURIComponent(tagName)}`, asset: { name: entry.asset.name, size: entry.asset.size, sha256: entry.asset.sha256.toLowerCase() }, build, versionCode, minimumOS: typeof entry.minimumOS === "string" && entry.minimumOS.length <= 100 ? entry.minimumOS : null };
}

async function current(key: DownloadKey): Promise<ReleaseInfo> {
  const config = RELEASE_DOWNLOADS[key];
  const base = `/repos/armsone/${encodeURIComponent(config.repo)}/releases`;
  if (config.pinnedPreviewTag) {
    const info = await fromRelease(key, await github<Release>(`${base}/tags/${encodeURIComponent(config.pinnedPreviewTag)}`));
    if (!info) throw new Error("Pinned release asset missing");
    return info;
  }
  // Mixed product/preview repositories need their own channel, not the repository-wide Latest.
  if (!config.tagPattern && !config.allowPreview) {
    let latest: Release;
    try { latest = await github<Release>(`${base}/latest`); } catch (error) {
      if (config.releasePage || !/: (403|429)$/.test(error instanceof Error ? error.message : "")) throw error;
      return fromPublicMetadata(key);
    }
    const info = await fromRelease(key, latest);
    if (info) return info;
  }
  let releases: Release[];
  try {
    releases = await github<Release[]>(`${base}?per_page=100`);
  } catch (error) {
    if (
      (key === "Hana-Android" || key === "Max-Relay") &&
      error instanceof Error &&
      (error.message === "GitHub release lookup: 403" ||
        error.message === "GitHub release lookup: 429")
    ) {
      return fromPublicMetadata(key);
    }
    throw error;
  }
  // Sort releases by descending published_at timestamp, null last
  releases.sort((a, b) => {
    // If both are null, maintain original order
    if (a.published_at === null && b.published_at === null) return 0;
    // If only a is null, b comes first (nulls last)
    if (a.published_at === null) return 1;
    // If only b is null, a comes first
    if (b.published_at === null) return -1;
    // Both are non-null, sort by descending timestamp
    return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
  });
  for (const release of releases) {
    const info = await fromRelease(key, release);
    if (info) return info;
  }
  throw new Error(`No published release for ${key}`);
}

function verifiedRelease(key: DownloadKey): ReleaseInfo | null {
  const entry = VERIFIED_RELEASES[key];
  if (!entry) return null;
  const base = `https://github.com/armsone/${RELEASE_DOWNLOADS[key].repo}/releases`;
  const tag = encodeURIComponent(entry.tagName);
  return { key, releaseId: entry.releaseId, tagName: entry.tagName, version: entry.tagName.match(/\d+\.\d+\.\d+/)?.[0] ?? null, publishedAt: null, checkedAt: null, source: "saved", preview: false, downloadUrl: `${base}/download/${tag}/${encodeURIComponent(entry.assetName)}`, releaseUrl: `${base}/tag/${tag}`, asset: { name: entry.assetName, size: null, sha256: null }, build: null, versionCode: null, minimumOS: null };
}

// 공개 메타데이터에는 릴리스 ID가 없습니다. 같은 앱의 같은 태그·같은 파일로 이미 확인한 ID만 이어받습니다.
function keepVerifiedId(info: ReleaseInfo, previous: ReleaseInfo): ReleaseInfo {
  if (info.releaseId !== null) return info;
  const known = [previous, verifiedRelease(info.key)].find((item) => item?.releaseId && item.key === info.key &&
    item.tagName === info.tagName && item.downloadUrl === info.downloadUrl &&
    (!item.asset?.size || item.asset.size === info.asset?.size) &&
    (!item.asset?.sha256 || item.asset.sha256.toLowerCase() === info.asset?.sha256?.toLowerCase()));
  return known ? { ...info, releaseId: known.releaseId, publishedAt: info.publishedAt ?? known.publishedAt } : info;
}

// 확인한 릴리스를 "앱#ID" 행으로 따로 남겨, 최신 기록이 새 버전으로 바뀐 뒤에도 이전에 안내한 지정 링크를 확인할 수 있게 합니다.
const pinnedKey = (key: DownloadKey, releaseId: number | string) => `${key}#${releaseId}`;

async function rememberRelease(info: ReleaseInfo) {
  if (!info.releaseId || !info.checkedAt) return;
  try {
    await getD1().prepare(`INSERT INTO release_snapshots (key, record_json, checked_at, retry_after) VALUES (?, ?, ?, '')
      ON CONFLICT(key) DO UPDATE SET record_json = excluded.record_json, checked_at = excluded.checked_at`)
      .bind(pinnedKey(info.key, info.releaseId), JSON.stringify(info), info.checkedAt).run();
  } catch { /* 보관 실패가 현재 배포 정보 응답을 막지 않습니다. */ }
}

async function rememberedRelease(key: DownloadKey, selected: string): Promise<ReleaseInfo | null> {
  let info: ReleaseInfo | null = null;
  try {
    const row = await getD1().prepare("SELECT record_json FROM release_snapshots WHERE key = ?").bind(pinnedKey(key, selected)).first<{ record_json: string }>();
    if (row) info = JSON.parse(row.record_json) as ReleaseInfo;
  } catch { /* 아래의 확인된 목록을 이어서 봅니다. */ }
  info ??= verifiedRelease(key);
  const config = RELEASE_DOWNLOADS[key];
  if (!info || info.key !== key || String(info.releaseId) !== selected ||
    (info.preview && !config.allowPreview && !config.pinnedPreviewTag) ||
    (config.tagPattern && !config.tagPattern.test(info.tagName))) return null;
  const allowed = config.releasePage
    ? info.downloadUrl.startsWith(`https://github.com/armsone/${config.repo}/releases/tag/`)
    : assetUrlAllowed(key, info.downloadUrl) && Boolean(info.asset && config.assetPattern.test(info.asset.name));
  return allowed ? { ...info, source: "saved" } : null;
}

// 기록에만 의존해 내려보내는 경우, 그사이 비공개로 바뀌거나 다른 파일로 교체됐으면 연결하지 않습니다.
async function assertStillPublic(info: ReleaseInfo) {
  let head: Response;
  try {
    head = await fetch(info.downloadUrl, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) });
  } catch { return; /* 일시적인 연결 오류는 릴리스가 사라졌다는 뜻이 아닙니다. */ }
  const length = head.headers.get("content-length");
  if (head.status === 404 || head.status === 410 || (head.ok && length !== null && info.asset?.size && Number(length) !== info.asset.size)) throw new Error("Selected release no longer available");
}

export async function readRelease(key: DownloadKey): Promise<ReleaseInfo> {
  let saved: ReleaseInfo | null = null;
  const db = getD1();
  const row = await db.prepare("SELECT record_json, retry_after FROM release_snapshots WHERE key = ?").bind(key).first<{ record_json: string; retry_after: string }>();
  if (row) {
    try { saved = JSON.parse(row.record_json) as ReleaseInfo; } catch { /* Keep the bootstrap address available if a stored row is invalid. */ }
    if (saved && Date.parse(row.retry_after) > Date.now()) return saved;
  }
  const previous = saved ?? bootstrap(key);
  const now = new Date().toISOString();
  // One refresh lease per product across Workers. Other requests keep the previous coherent snapshot.
  const lease = await db.prepare(`INSERT INTO release_snapshots (key, record_json, checked_at, retry_after) VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET retry_after = excluded.retry_after WHERE release_snapshots.retry_after <= ? RETURNING key`)
    .bind(key, JSON.stringify(previous), previous.checkedAt ?? "", new Date(Date.now() + 60_000).toISOString(), now).first();
  if (!lease) return { ...previous, source: previous.checkedAt ? "saved" : "bootstrap" };
  try {
    const info = keepVerifiedId(await current(key), previous);
    if (previous.releaseId !== info.releaseId) await rememberRelease(previous);
    await rememberRelease(info);
    await db.prepare("UPDATE release_snapshots SET record_json = ?, checked_at = ?, retry_after = ? WHERE key = ?")
      .bind(JSON.stringify(info), info.checkedAt, new Date(Date.now() + TTL).toISOString(), key).run();
    return info;
  } catch (error) {
    console.warn("Release refresh failed", key, error instanceof Error ? error.message : "unknown");
    const fallback = { ...previous, source: previous.checkedAt ? "saved" as const : "bootstrap" as const };
    await db.prepare("UPDATE release_snapshots SET record_json = ?, retry_after = ? WHERE key = ?")
      .bind(JSON.stringify(fallback), new Date(Date.now() + 60_000).toISOString(), key).run();
    return fallback;
  }
}

export async function readSelectedRelease(key: DownloadKey, selected: string | null): Promise<ReleaseInfo> {
  if (selected === "bootstrap") return bootstrap(key);
  const info = await readRelease(key);
  if (!selected || String(info.releaseId) === selected) return info;
  if (!/^\d{1,16}$/.test(selected)) throw new Error("Invalid release selection");
  let release: Release;
  try {
    release = await github<Release>(`/repos/armsone/${encodeURIComponent(RELEASE_DOWNLOADS[key].repo)}/releases/${selected}`);
  } catch (error) {
    // 없는 릴리스라는 답은 그대로 따릅니다. 호출 제한·연결 오류일 때만 같은 앱·같은 ID로 확인해 둔 기록을 씁니다.
    if (/: (404|410|451)$/.test(error instanceof Error ? error.message : "")) throw error;
    const remembered = await rememberedRelease(key, selected);
    if (!remembered) throw error;
    await assertStillPublic(remembered);
    return remembered;
  }
  const pinned = await fromRelease(key, release);
  if (!pinned) throw new Error("Selected release no longer available");
  await rememberRelease(pinned);
  return pinned;
}
