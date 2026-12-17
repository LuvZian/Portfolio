import { FileText } from "lucide-react";
import { ActionLink, GitHubLink } from "@/components/ui-links";
import { ContactLinks, SectionHeading, Tags } from "@/components/presentation";
import { about, journey, stack } from "@/lib/profile";
import { projects } from "@/content/projects";
import { contact, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata("김선아 · Resume | ZIAN", "김선아의 웹 이력서, 기술 역량, 프로젝트 경험과 교육 이력.", "/resume/");

export default function Resume() {
  return <main id="main" className="shell subpage resume-page">
    <ActionLink className="back-link" href="/" arrow="left">홈</ActionLink>
    <SectionHeading label="FULL-STACK DEVELOPER" title="김선아" as="h1" />
    <p className="resume-handle">Zian / LuvZian</p>
    <nav className="contact-links resume-quick-links" aria-label="이력서 바로가기">
      <GitHubLink href={site.github} variant="secondary" />
      <ActionLink href="#resume-contact" variant="secondary" arrow="down">연락 및 링크</ActionLink>
      {contact.resumePdf && <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down"
        icon={<FileText size={16} aria-hidden="true" />}>이력서 PDF 다운로드</ActionLink>}
    </nav>
    <section className="resume-block"><h2>소개</h2>{about.map(text => <p key={text}>{text}</p>)}</section>
    <section className="resume-block"><h2>기술 역량</h2><div className="resume-stack">
      {stack.map(({ name, items }) => <div key={name}><h3>{name}</h3><Tags items={items} /></div>)}
    </div></section>
    <section className="resume-block"><h2>프로젝트 경험</h2>
      {projects.map(project => <article className="resume-project" key={project.slug}>
        <h3><ActionLink href={`/projects/${project.slug}/`} arrow="right">{project.name}</ActionLink></h3>
        <p>{project.period} · {project.team} · {project.role}</p><p>{project.summary}</p>
        <ul className="case-list">{project.contributions.map(text => <li key={text}>{text}</li>)}</ul>
      </article>)}
    </section>
    <section className="resume-block"><h2>교육 이력</h2>
      {journey.slice(0, 2).map(({ date, title, text }) => <p key={title}><strong>{title}</strong> · {date} · {text}</p>)}
    </section>
    <section id="resume-contact" className="resume-block"><h2>연락</h2><ContactLinks includeResume={false} /></section>
    {contact.resumePdf && <section className="resume-block">
      <h2>이력서 PDF</h2>
      <object className="resume-pdf" data={contact.resumePdf} type="application/pdf" aria-label="김선아 이력서 PDF">
        <a href={contact.resumePdf}>이력서 PDF 열기</a>
      </object>
      <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down" icon={<FileText size={16} aria-hidden="true" />}>이력서 다운로드</ActionLink>
    </section>}
  </main>;
}
