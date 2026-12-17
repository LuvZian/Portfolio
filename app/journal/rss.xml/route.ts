import { journalEntries } from "@/lib/content/journal";
import { deployedUrl } from "@/lib/site";

export const dynamic = "force-static";

function xml(value: string) {
  return value.replace(/[<>&"']/g, character => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[character] ?? character);
}

export function GET() {
  const entries = journalEntries().map(entry => {
    const link = xml(deployedUrl(`/journal/${entry.slug}/`));
    return `<item><title>${xml(entry.title)}</title><description>${xml(entry.description)}</description><link>${link}</link><guid>${link}</guid>${entry.author ? `<dc:creator>${xml(entry.author)}</dc:creator>` : ""}<pubDate>${new Date(entry.publishedAt ?? entry.date).toUTCString()}</pubDate></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ZIAN · Journal</title><link>${deployedUrl("/journal/")}</link><description>배움과 고민, 시행착오를 기록하는 개발일지.</description><language>ko</language><atom:link href="${deployedUrl("/journal/rss.xml")}" rel="self" type="application/rss+xml"/>${entries.join("")}</channel></rss>`, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
