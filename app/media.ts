import type { AppData } from "./data";

export function appCardImage(app: AppData) {
  const featuredCards: Partial<Record<AppData["slug"], string>> = {
    hana: "/apps/hana/screens/nearby-restaurants-078.png",
    ppabang: "/apps/ppabang/hero-20260918.webp",
    "hanstree-workroom": "/apps/hanstree-workroom/icon-019.png",
    barobogi: "/apps/barobogi/icon.png",
    hantool: "/apps/hantool/guide-art/studio.webp",
  };

  return featuredCards[app.slug] ?? `/apps/${app.slug}/home-card.webp`;
}

export function appCardIcon(app: AppData) {
  return appCardIconBySlug(app.slug);
}

export function appCardIconBySlug(slug: string) {
  if (slug === "hanstree-workroom") return "/apps/hanstree-workroom/icon-019.png";
  if (slug === "barobogi") return "/apps/barobogi/icon.png";
  if (slug === "hantool" || slug === "htt") return "/apps/hantool/icon.png";
  return `/apps/${slug}/icon-card.webp`;
}
