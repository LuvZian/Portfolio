import type { Metadata } from "next";

export const site = {
  title: "ZIAN — The Midnight Archive",
  description: "풀스택 개발자 김선아의 프로젝트와 개발 경험을 담은 자정의 기록보관소.",
  github: "https://github.com/LuvZian",
  profile: "https://github.com/LuvZian/LuvZian",
  tagline: "A little curiosity, one more commit.",
  motto: "From curiosity to meaningful experiences.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://luvzian.github.io/",
};

export const contact: { email?: string; resumePdf?: string; portfolioPdf?: string } = {};

export const navigation = [
  { id: "about", label: "About" },
  { id: "archive", label: "Projects" },
  { id: "journal", label: "Journal" },
  { id: "stack", label: "Tech Stack" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

export function deployedUrl(path: string) {
  return new URL(path, site.url).href;
}

export function pageMetadata(title: string, description: string, path: string, image?: string): Metadata {
  const images = image ? [deployedUrl(image)] : [{ url: deployedUrl("/images/branding/storybook-og.jpg"), width: 1200, height: 630, alt: site.title }];
  return {
    title, description,
    alternates: { canonical: deployedUrl(path), types: { "application/rss+xml": "/journal/rss.xml" } },
    openGraph: { type: "website", title, description, url: deployedUrl(path), images, locale: "ko_KR", siteName: site.title },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
