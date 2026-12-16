import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { deployedUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/projects/", "/resume/", ...projects.map(({ slug }) => `/projects/${slug}/`)];
  return paths.map(path => ({ url: deployedUrl(path) }));
}
