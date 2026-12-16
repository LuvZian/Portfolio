"use client";

import { ActionLink, GitHubLink } from "@/components/ui-links";
import { usePathname } from "next/navigation";
import { FooterArtwork } from "@/components/workspace-art";
import { site } from "@/lib/site";

function BackToTop() {
  return <ActionLink className="footer-top-link" href="#top" arrow="up">Back to top</ActionLink>;
}

export function Footer() {
  const home = usePathname() === "/";

  if (home) {
    return <footer className="site-footer site-footer-home">
      <div className="shell">
        <div className="footer-layout">
          <div className="footer-copy">
            <span className="footer-monogram" aria-hidden="true">Z.</span>
            <p lang="en">{site.tagline}</p>
            <small lang="en">{site.motto}</small>
          </div>
          <FooterArtwork />
        </div>
        <div className="footer-bottom"><span>© ZIAN · 김선아</span><BackToTop /></div>
      </div>
    </footer>;
  }

  return <footer className="site-footer site-footer-compact">
    <div className="shell">
      <div className="footer-compact-identity">
        <span className="footer-monogram" aria-hidden="true">Z.</span>
        <p lang="en">{site.tagline}</p>
      </div>
      <div className="footer-bottom">
        <span>© ZIAN · 김선아</span>
        <nav className="footer-nav" aria-label="하단 메뉴">
          <ActionLink href="/">Home</ActionLink>
          <ActionLink href="/projects/">Archive</ActionLink>
          <ActionLink href="/journal/">Journal</ActionLink>
          <GitHubLink href={site.github} />
        </nav>
        <BackToTop />
      </div>
    </div>
  </footer>;
}
