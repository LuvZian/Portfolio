import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeading, Showcase } from "@/components/presentation";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Project Archive | ZIAN", "김선아의 풀스택 개발 프로젝트와 기술 사례.", "/projects/");

export default function ProjectArchive() {
  return <main id="main" className="shell subpage page-enter">
    <Link className="text-link back-link" href="/"><ArrowLeft size={15} aria-hidden="true" /> 홈</Link>
    <SectionHeading title="Project Archive" as="h1" />
    <div className="showcase-list">{projects.map(project => <Showcase key={project.slug} project={project} />)}</div>
  </main>;
}
