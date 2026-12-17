import { Labelled, LocaleMetadata, Text } from "@/components/locale";
import { FileText } from "lucide-react";
import { AwardsList, EducationList, ExperienceList } from "@/components/experience";
import { ProjectPhases } from "@/components/project-phases";
import { PreviousProjectList } from "@/components/previous-projects";
import { ActionLink, GitHubLink } from "@/components/ui-links";
import { ContactLinks, DeploymentStatus, ProjectMeta, ProjectDevelopment, ResumePrintButton, SectionHeading, Tags } from "@/components/presentation";
import { about, stack } from "@/lib/profile";
import { projects } from "@/content/projects";
import { contact, pageMetadata, site } from "@/lib/site";

const title = "김선아 · 이력서 | ZIAN";
const description = "김선아의 웹 이력서, 기술 역량, 프로젝트 경험과 교육 이력.";
export const metadata = pageMetadata(title, description, "/resume/");

export default function Resume() {
  return <main id="main" className="shell subpage resume-page">
    <LocaleMetadata title={title} description={description} />
    <ActionLink className="back-link" href="/" arrow="left"><Text value="홈" /></ActionLink>
    <SectionHeading label="풀스택 개발자" title="김선아" as="h1" />
    <p className="resume-handle">Zian / LuvZian</p>
    <Labelled as="nav" className="contact-links resume-quick-links" label="이력서 바로가기">
      <ResumePrintButton />
      <GitHubLink href={site.github} variant="secondary" />
      <ActionLink href="#resume-contact" variant="secondary" arrow="down"><Text value="연락 및 링크" /></ActionLink>
      {contact.resumePdf && <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down"
        icon={<FileText size={16} aria-hidden="true" />}><Text value="이력서 PDF 다운로드" /></ActionLink>}
    </Labelled>
    <section className="resume-block"><h2><Text value="소개" /></h2>{about.map(text => <p key={text}><Text value={text} /></p>)}</section>
    <section className="resume-block"><h2><Text value="기술 역량" /></h2><div className="resume-stack">
      {stack.map(({ name, items }) => <div key={name}><h3><Text value={name} /></h3><Tags items={items} /></div>)}
    </div></section>
    <section className="resume-block"><h2><Text value="프로젝트 경험" /></h2>
      {projects.map(project => <article className="resume-project" key={project.slug}>
        <div className="project-title">
          <h3><ActionLink href={`/projects/${project.slug}/`} arrow="right">{project.name}</ActionLink></h3>
          <ProjectDevelopment project={project} />
        </div>
        <ProjectMeta project={project} compact />
        <p><DeploymentStatus project={project} /></p>
        <p><Text value={project.summary} /></p>
        <Tags items={project.stack} />
        <ul className="case-list">{project.contributions.map(text => <li key={text}><Text value={text} /></li>)}</ul>
        {project.phases?.length ? <ProjectPhases phases={project.phases} /> : null}
      </article>)}
    </section>
    <section className="resume-block"><h2><Text value="이전 프로젝트" /></h2><PreviousProjectList /></section>
    <section className="resume-block"><h2><Text value="경험" /></h2><ExperienceList /></section>
    <section className="resume-block"><h2><Text value="학력" /></h2><EducationList type="education" /></section>
    <section className="resume-block"><h2><Text value="교육 이력" /></h2><EducationList type="training" /></section>
    <section className="resume-block"><h2><Text value="수상 이력" /></h2><AwardsList /></section>
    <section id="resume-contact" className="resume-block">
      <h2><Text value="연락" /></h2>
      <div className="resume-screen-links"><ContactLinks includeResume={false} /></div>
      <ul className="resume-print-links">
        <li><a href={site.github}>{site.github}</a></li>
        <li><a href={new URL("/resume/", site.url).href}>{new URL("/resume/", site.url).href}</a></li>
        {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
      </ul>
    </section>
    {contact.resumePdf && <section className="resume-block resume-document">
      <h2 id="resume-pdf-title"><Text value="이력서 PDF" /></h2>
      <object aria-labelledby="resume-pdf-title" className="resume-pdf" data={contact.resumePdf} type="application/pdf">
        <a href={contact.resumePdf}><Text value="이력서 PDF 열기" /></a>
      </object>
      <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down" icon={<FileText size={16} aria-hidden="true" />}><Text value="이력서 다운로드" /></ActionLink>
    </section>}
  </main>;
}
