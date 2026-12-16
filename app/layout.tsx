import type { Metadata } from "next";
import { Header, Providers } from "@/components/site-client";
import { Footer } from "@/components/presentation";
import { assetPath } from "@/lib/paths";
import { site } from "@/lib/site";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  icons: { icon: { url: assetPath("/images/branding/favicon.png"), sizes: "64x64", type: "image/png" } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body id="top">
        <Providers>
          <a className="skip-link" href="#main">본문으로 건너뛰기</a>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
