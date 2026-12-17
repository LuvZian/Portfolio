import Script from "next/script";
import type { Metadata } from "next";
import { Header, Providers } from "@/components/site-client";
import { DocumentLocale, Text } from "@/components/locale";
import { Footer } from "@/components/footer";
import { RouteScrollHistory } from "@/components/route-scroll-history";
import { journalEntries } from "@/lib/content/journal";
import { site } from "@/lib/site";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const analyticsToken = process.env.NEXT_PUBLIC_CLOUDFLARE_BEACON;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { types: { "application/rss+xml": "/journal/rss.xml" } },
  icons: { icon: { url: "/images/branding/dreamcore-cat.png", sizes: "64x64", type: "image/png" } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body id="top">
        <Providers>
          <DocumentLocale />
          <RouteScrollHistory />
          <a className="skip-link" href="#main"><Text value="본문으로 건너뛰기" /></a>
          <Header noteCommands={journalEntries().map(note => ({ name: note.title, hint: note.description, lang: note.lang, keywords: [note.translation?.title, note.translation?.description, ...note.tags].join(" "), alternate: note.translation && { name: note.translation.title, hint: note.translation.description }, href: `/journal/${note.slug}/` }))} />
          <div className="site-content">{children}</div>
          <Footer />
        </Providers>
        {analyticsToken && /^[a-f0-9]{32}$/i.test(analyticsToken) && (
          <Script defer src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: analyticsToken })} strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
