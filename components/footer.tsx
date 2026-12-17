"use client";

import { Text, useT } from "@/components/locale";
import { ActionLink, GitHubLink } from "@/components/ui-links";
import { usePathname } from "next/navigation";
import { FooterArtwork } from "@/components/workspace-art";
import { site } from "@/lib/site";

function BackToTop() {
  return <ActionLink className="footer-top-link" href="#top" arrow="up"><Text value="맨 위로 이동" /></ActionLink>;
}

export function Footer() {
  const t = useT();
  const home = usePathname() === "/";
  const attribution = <span>© {site.title} · {t("김선아")}</span>;

  if (home) {
    return <footer className="site-footer site-footer-home">
      <div className="shell">
        <div className="footer-layout">
          <div className="footer-copy">
            <p>{t(site.tagline)}</p>
            <small>{t(site.motto)}</small>
          </div>
          <FooterArtwork />
        </div>
        <div className="footer-bottom">{attribution}<BackToTop /></div>
      </div>
    </footer>;
  }

  return <footer className="site-footer site-footer-compact">
    <div className="shell">
      <div className="footer-compact-identity">
        <span className="footer-monogram" aria-hidden="true">Z.</span>
        <p>{t(site.tagline)}</p>
      </div>
      <div className="footer-bottom">
        {attribution}
        <nav className="footer-nav" aria-label={t("하단 메뉴")}>
          <ActionLink href="/">{t("홈")}</ActionLink>
          <ActionLink href="/projects/">{t("프로젝트")}</ActionLink>
          <ActionLink href="/journal/">{t("개발일지")}</ActionLink>
          <GitHubLink href={site.github} />
        </nav>
        <BackToTop />
      </div>
    </div>
  </footer>;
}
