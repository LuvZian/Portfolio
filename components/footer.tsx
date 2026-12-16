"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FooterArtwork } from "@/components/workspace-art";
import { site } from "@/lib/site";

function BackToTop() {
  return <a className="footer-top-link" href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a>;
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
          <Link href="/">Home</Link>
          <Link href="/projects/">Archive</Link>
          <Link href="/journal/">Journal</Link>
          <a href={site.github}>GitHub <ArrowUpRight size={12} aria-hidden="true" /></a>
        </nav>
        <BackToTop />
      </div>
    </div>
  </footer>;
}
