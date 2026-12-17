import { LocaleMetadata, Text } from "@/components/locale";
import { Activity } from "@/components/activity";
import { OtherProjectList } from "@/components/other-projects";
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
    <section className="featured-projects" aria-labelledby="featured-projects-heading">
      <h2 id="featured-projects-heading" className="background-heading"><Text value="주요 프로젝트" /></h2>
      <div className="showcase-list">{projects.map(project => <Showcase key={project.slug} project={project} />)}</div>
    </section>
    <section className="other-projects" aria-labelledby="previous-projects-heading">
      <h2 id="previous-projects-heading" className="background-heading"><Text value="기타 프로젝트" /></h2>
      <OtherProjectList />
    </section>
    <section id="activity" className="project-activity" aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="background-heading"><Text value="GitHub 활동" /></h2>
      <Activity />
    </section>
  </main>;
}
