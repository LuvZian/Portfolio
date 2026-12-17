import { LocaleMetadata, Text } from "@/components/locale";
import { ActionLink } from "@/components/ui-links";
import { SectionHeading, Showcase } from "@/components/presentation";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/site";

const title = "프로젝트 아카이브 | ZIAN";
const description = "김선아의 풀스택 개발 프로젝트와 기술 사례.";
export const metadata = pageMetadata(title, description, "/projects/");

export default function ProjectArchive() {
  return <main id="main" className="shell subpage">
    <LocaleMetadata title={title} description={description} />
    <ActionLink className="back-link" href="/" arrow="left"><Text value="홈" /></ActionLink>
    <SectionHeading title="Project Archive" as="h1" />
    <div className="showcase-list">{projects.map(project => <Showcase key={project.slug} project={project} as="h2" />)}</div>
  </main>;
}
