import { Labelled, LocaleMetadata, Text } from "@/components/locale";
import { ArrowRight, FileText } from "lucide-react";
import { AwardsList, EducationList, ExperienceList } from "@/components/experience";
import { OtherProjectList } from "@/components/other-projects";
import { ActionLink, ExternalLink } from "@/components/ui-links";
import { DeploymentStatus, ProjectMeta, ProjectDevelopment, ProjectPeriod, ResumePrintButton, SectionHeading, Tags } from "@/components/presentation";
import { about, stack } from "@/lib/profile";
import { projects } from "@/content/projects";
import { contact, deployedUrl, pageMetadata, site } from "@/lib/site";

import Link from "next/link";
import type { ProjectPhase } from "@/content/projects";

const title = "김선아 · 이력서 | ZIAN";
const description = "김선아의 웹 이력서, 기술 역량, 프로젝트 경험과 교육 이력.";
export const metadata = pageMetadata(title, description, "/resume/");

export default function Resume() {
  return <main id="main" className="shell subpage resume-page">
    <LocaleMetadata title={title} description={description} />
    <ActionLink className="back-link" href="/" arrow="left"><Text value="홈" /></ActionLink>
    <header className="resume-header">
      <div>
        <SectionHeading title="김선아" as="h1" />
        <p className="resume-identity"><strong><Text value="풀스택 개발자" /></strong><span className="resume-handle">Zian / LuvZian</span></p>
        <Labelled as="nav" id="resume-contact" label="연락 및 링크">
          <ul className="resume-public-links">
            <li><span>GitHub</span><ExternalLink href={site.github}><span>{site.github}</span></ExternalLink></li>
            <li><span><Text value="포트폴리오" /></span><ActionLink href={site.url} arrow="right"><span>{site.url}</span></ActionLink></li>
            {contact.email && <li><span><Text value="이메일" /></span><ActionLink href={`mailto:${contact.email}`}><span>{contact.email}</span></ActionLink></li>}
          </ul>
        </Labelled>
      </div>
      <div className="contact-links resume-quick-links">
        <ResumePrintButton />
        {contact.resumePdf && <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down"
          icon={<FileText size={16} aria-hidden="true" />}><Text value="이력서 PDF 다운로드" /></ActionLink>}
        {contact.portfolioPdf && <ActionLink href={contact.portfolioPdf} variant="secondary" download arrow="down"
          icon={<FileText size={16} aria-hidden="true" />}><Text value="포트폴리오 PDF" /></ActionLink>}
      </div>
    </header>
    <section className="resume-block"><h2><Text value="소개" /></h2>{about.map(text => <p key={text}><Text value={text} /></p>)}</section>
    <section className="resume-block"><h2><Text value="기술 역량" /></h2><div className="resume-stack">
      {stack.map(({ name, items }) => <div key={name}><h3><Text value={name} /></h3><Tags items={items} /></div>)}
    </div></section>
    <section className="resume-block"><h2><Text value="프로젝트 경험" /></h2>
      {projects.map(project => <article className="resume-project" key={project.slug}>
        <div className="resume-project-overview">
          <div className="project-title">
            <h3><Link className="text-link" href={deployedUrl(`/projects/${project.slug}/`)}>
              {project.name}<ArrowRight size={16} aria-hidden="true" />
            </Link></h3>
            <ProjectDevelopment project={project} />
          </div>
          <p className="resume-project-summary"><Text value={project.summary} /></p>
          <ProjectMeta project={project} />
          <Tags items={project.stack} />
        </div>
        <ul className="case-list">{project.contributions.map(text => <li key={text}><Text value={text} /></li>)}</ul>
        {project.phases?.length ? <ResumePhases phases={project.phases} /> : null}
        <p className="resume-deployment"><DeploymentStatus project={project} /></p>
      </article>)}
    </section>
    <section className="resume-block"><h2><Text value="기타 프로젝트" /></h2><OtherProjectList variant="resume" /></section>
    <section className="resume-block"><h2><Text value="경험" /></h2><ExperienceList /></section>
    <section className="resume-block"><h2><Text value="학력" /></h2><EducationList type="education" /></section>
    <section className="resume-block"><h2><Text value="교육 이력" /></h2><EducationList type="training" /></section>
    <section className="resume-block"><h2><Text value="수상 이력" /></h2><AwardsList /></section>
    {contact.resumePdf && <section className="resume-block resume-document">
      <h2 id="resume-pdf-title"><Text value="이력서 PDF" /></h2>
      <object aria-labelledby="resume-pdf-title" className="resume-pdf" data={contact.resumePdf} type="application/pdf">
        <a href={contact.resumePdf}><Text value="이력서 PDF 열기" /></a>
      </object>
      <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down" icon={<FileText size={16} aria-hidden="true" />}><Text value="이력서 다운로드" /></ActionLink>
    </section>}
  </main>;
}

function ResumePhases({ phases }: { phases: readonly ProjectPhase[] }) {
  return <ol className="resume-phases">
    {phases.map(phase => <li key={phase.id}>
      <div className="resume-phase">
        <h4><Text value={phase.status === "initial-complete" ? "1차 서비스 개발" : phase.title} /></h4>
        <span className="background-date"><ProjectPeriod period={phase.period} /></span>
        <span className="resume-phase-status"><Text value={phase.status === "initial-complete" ? "개발 완료" : "진행 중"} /></span>
      </div>
      {phase.description && <p className="resume-phase-description"><Text value={phase.description} /></p>}
    </li>)}
  </ol>;
}
