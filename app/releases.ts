// 홈페이지가 다운로드를 안내하는 GitHub Release 자산의 허용 목록입니다.
// /api/release-download는 이 목록에 있는 항목만 최신 정식 릴리스로 연결하며,
// key는 사이트 집계(site_counters)의 다운로드 키와 동일하게 사용합니다.
export const DOWNLOAD_KEYS = [
  "NasFinder-Android",
  "Hana-Android",
  "NasFinder-Mac",
  "NasFinder-Super-Thumbnail",
  "HanClip-Android",
  "S.tand-macOS",
  "S.tand-Android",
  "BTN",
  "TrackpadGuard",
  "DenimDex-Android",
  "OurButton-Android",
  "Stargram-Android",
  "Alfred-Playground",
  "SMTranslator-MacOS",
  "AIBI",
  "HanAI-JVM",
  "HanAI-Swift",
  "NasOS",
  "Hanstree-Village",
  "Barobogi-Windows-Chrome",
  "Barobogi-Windows-Whale",
  "Barobogi-Android",
  "Max-Relay",
] as const;

export type DownloadKey = (typeof DOWNLOAD_KEYS)[number];

export function sortDownloadKeysByCount(
  keys: readonly DownloadKey[],
  downloads?: Readonly<Record<string, number>>,
) {
  return keys
    .map((key, index) => ({ key, index, count: downloads?.[key] ?? 0 }))
    .sort((left, right) => right.count - left.count || left.index - right.index)
    .map(({ key }) => key);
}

export type ReleaseDownload = {
  pinnedPreviewTag?: string;
  label: string;
  repo: string;
  assetPattern: RegExp;
  // GitHub 조회가 실패했을 때만 사용하는, 마지막으로 확인된 공식 주소입니다.
  fallbackUrl: string;
  releasePage?: boolean;
  tagPattern?: RegExp;
  allowPreview?: boolean;
};

export const RELEASE_DOWNLOADS: Record<DownloadKey, ReleaseDownload> = {
  "Hana-Android": { label: "하나 Android", repo: "Hana-Download", tagPattern: /^android-v/, assetPattern: /^Hana-Android-\d+\.\d+\.\d+\.apk$/i, fallbackUrl: "https://github.com/armsone/Hana-Download/releases/download/android-v0.8.2/Hana-Android-0.8.2.apk" },
  AIBI: { label: "AIBI 소스", repo: "AIBI", assetPattern: /^AIBI-.*\.zip$/i, fallbackUrl: "https://github.com/armsone/AIBI/releases/download/v0.5.8/AIBI-0.5.8.zip" },
  "HanAI-JVM": { label: "한양 Kotlin/JVM", repo: "HanAI", assetPattern: /^hanai-core-.*\.jar$/i, fallbackUrl: "https://github.com/armsone/HanAI/releases/download/jvm-v0.5.0/hanai-core-0.5.0.jar" },
  "HanAI-Swift": { label: "한양 Swift", repo: "HanAI", assetPattern: /^$/, releasePage: true, tagPattern: /^(?:swift-v\d|v0\.3\.0$)/, fallbackUrl: "https://github.com/armsone/HanAI/releases/tag/swift-v0.5.0" },
  NasOS: { label: "NasOS 서버 설정", repo: "NasOS", assetPattern: /^$/, releasePage: true, tagPattern: /^v\d/, fallbackUrl: "https://github.com/armsone/NasOS/releases/tag/v0.2.0" },
  "Hanstree-Village": { label: "한스트리 마을", repo: "NasOS", assetPattern: /^Hanstree-Village-.*\.mcpack$/i, tagPattern: /^village-v/, fallbackUrl: "https://github.com/armsone/NasOS/releases/download/village-v0.6.3/Hanstree-Village-0.6.3.mcpack" },
  "Barobogi-Windows-Chrome": { label: "바로보기 Windows Chrome 시험판", repo: "Hanstree.com", assetPattern: /^Barobogi-Windows-Chrome-.*\.zip$/i, tagPattern: /^windows-v/, allowPreview: true, fallbackUrl: "https://github.com/armsone/Hanstree.com/releases/download/windows-v0.5.0/Barobogi-Windows-Chrome-0.5.0.zip" },
  "Barobogi-Windows-Whale": { label: "바로보기 Windows Whale 시험판", repo: "Hanstree.com", assetPattern: /^Barobogi-Windows-Whale-.*\.zip$/i, tagPattern: /^windows-v/, allowPreview: true, fallbackUrl: "https://github.com/armsone/Hanstree.com/releases/download/windows-v0.5.0/Barobogi-Windows-Whale-0.5.0.zip" },
  "Alfred-Playground": {
    label: "놀이터 호출 Alfred",
    repo: "Hanstree.com",
    tagPattern: /^alfred-playground-v/,
    assetPattern: /^Noliter-Alfred-\d+\.\d+\.\d+\.alfredworkflow$/i,
    fallbackUrl: "https://github.com/armsone/Hanstree.com/releases/download/alfred-playground-v0.1.15/Noliter-Alfred-0.1.15.alfredworkflow",
  },
  "NasFinder-Android": {
    label: "NasFinder Android",
    repo: "NasFinder-Android",
    assetPattern: /\.apk$/i,
    fallbackUrl: "https://github.com/armsone/NasFinder-Android/releases/download/android-v2.48.7/NasFinder-Android-2.48.7.apk",
  },
  "NasFinder-Mac": {
    label: "NasFinder Mac",
    repo: "NasFinder",
    assetPattern: /^NasFinder-Mac-\d+\.\d+\.\d+-\d{12}\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/NasFinder/releases/download/mac-v2.48.1/NasFinder-Mac-2.48.1-202612160001.dmg",
  },
  "NasFinder-Super-Thumbnail": {
    label: "Super Thumbnail",
    repo: "SuperThumbnail-MacOS",
    assetPattern: /^NasFinder-Super-Thumbnail-.*\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/SuperThumbnail-MacOS/releases/download/v2.7.27/NasFinder-Super-Thumbnail-2.7.27.dmg",
  },
  "HanClip-Android": {
    label: "HanClip Android",
    repo: "HanClip-Android",
    assetPattern: /\.apk$/i,
    fallbackUrl: "https://github.com/armsone/HanClip-Android/releases/download/android-v2.6.0/HanClip-Android-2.6.0.apk",
  },
  "S.tand-macOS": {
    label: "S.tand Mac",
    repo: "S.tand",
    assetPattern: /^S\.tand-macOS-.*\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/S.tand/releases/download/macos-v2.6.4/S.tand-macOS-2.6.4.dmg",
  },
  "S.tand-Android": {
    label: "S.tand Android",
    repo: "S.tand-Android",
    assetPattern: /\.apk$/i,
    fallbackUrl: "https://github.com/armsone/S.tand-Android/releases/download/android-v2.6.13/S.tand-Android-2.6.13.apk",
  },
  BTN: {
    label: "BTN Mac",
    repo: "BTN",
    assetPattern: /\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/BTN/releases/download/v2.0.3/BTN-2.0.3.dmg",
  },
  TrackpadGuard: {
    label: "InputMate Mac",
    repo: "TrackpadGuard",
    assetPattern: /\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/TrackpadGuard/releases/download/v2.6.0/TrackpadGuard-2.6.0.dmg",
  },
  "DenimDex-Android": {
    label: "DenimDex Android",
    repo: "DenimDex-Android",
    assetPattern: /^DenimDex-Android-\d+\.\d+\.\d+\.apk$/i,
    fallbackUrl: "https://github.com/armsone/DenimDex-Android/releases/download/android-v0.3.8/DenimDex-Android-0.3.8.apk",
  },
  "OurButton-Android": {
    label: "OurButton Android",
    repo: "OurButton-Android",
    assetPattern: /\.apk$/i,
    fallbackUrl: "https://github.com/armsone/OurButton-Android/releases/download/android-v2.2.1/OurButton-Android-2.2.1.apk",
  },
  "Stargram-Android": {
    label: "Stargram Android",
    repo: "Stargram-Android",
    assetPattern: /\.apk$/i,
    fallbackUrl: "https://github.com/armsone/Stargram-Android/releases/download/android-v2.8.2/Stargram-Android-2.8.2.apk",
  },
  "Barobogi-Android": {
    label: "바로보기 Android",
    repo: "Barobogi-Android",
    assetPattern: /^Barobogi-Android-\d+\.\d+\.\d+\.apk$/i,
    tagPattern: /^android-v/,
    fallbackUrl: "https://github.com/armsone/Barobogi-Android/releases/download/android-v0.3.4/Barobogi-Android-0.3.4.apk",
  },
  "SMTranslator-MacOS": {
    label: "한툴 Mac",
    repo: "HanTool",
    assetPattern: /^(?:HanTool|HTT|SMTranslator|Barobogi)-\d+\.\d+\.\d+\.dmg$/i,
    fallbackUrl: "https://github.com/armsone/HanTool/releases/download/v1.75.30/HanTool-1.75.30.dmg",
  },
  "Max-Relay": {
    label: "맥스 릴레이",
    repo: "Max-Relay",
    tagPattern: /^v\d/,
    assetPattern: /^OpenCode-Max-Relay-\d+\.\d+\.\d+\.zip$/i,
    fallbackUrl: "https://github.com/armsone/Max-Relay/releases/download/v1.1.0/OpenCode-Max-Relay-1.1.0.zip",
  },
};

export function releaseDownloadPath(key: DownloadKey) {
  return `/api/release-download?app=${encodeURIComponent(key)}`;
}
