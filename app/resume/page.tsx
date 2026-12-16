import { assetPath } from "@/lib/paths";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ContactLinks, SectionHeading, Tags } from "@/components/presentation";
import { about, journey, stack } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { contact, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("김선아 · Resume | ZIAN", "김선아의 웹 이력서, 기술 역량, 프로젝트 경험과 교육 이력.", "/resume/");

export default function Resume() {
  return <main id="main" className="shell subpage resume-page page-enter">
    <Link className="text-link back-link" href="/"><ArrowLeft size={15} aria-hidden="true" /> 홈</Link>
    <SectionHeading label="FULL-STACK DEVELOPER" title="김선아" as="h1" />
    <p className="resume-handle">Zian / LuvZian</p>
    <section className="resume-block"><h2>소개</h2>{about.map(text => <p key={text}>{text}</p>)}</section>
    <section className="resume-block"><h2>기술 역량</h2><div className="resume-stack">
      {stack.map(({ name, items }) => <div key={name}><h3>{name}</h3><Tags items={items} /></div>)}
    </div></section>
    <section className="resume-block"><h2>프로젝트 경험</h2>
      {projects.map(project => <article className="resume-project" key={project.slug}>
        <h3><Link href={`/projects/${project.slug}/`}>{project.name} <ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
        <p>{project.period} · {project.team} · {project.role}</p><p>{project.summary}</p>
        <ul className="case-list">{project.contributions.map(text => <li key={text}>{text}</li>)}</ul>
      </article>)}
    </section>
    <section className="resume-block"><h2>교육 이력</h2>
      {journey.slice(0, 2).map(({ date, title, text }) => <p key={title}><strong>{title}</strong> · {date === "전공" ? date : `${date} · ${text}`}</p>)}
    </section>
    <section className="resume-block"><h2>연락</h2><ContactLinks includeResume={false} /></section>
    {contact.resumePdf && <section className="resume-block">
      <h2>이력서 PDF</h2>
      <object className="resume-pdf" data={assetPath(contact.resumePdf)} type="application/pdf" aria-label="김선아 이력서 PDF">
        <a href={assetPath(contact.resumePdf)}>이력서 PDF 열기</a>
      </object>
      <a className="text-link" href={assetPath(contact.resumePdf)} download>이력서 다운로드 <ArrowDown size={16} aria-hidden="true" /></a>
    </section>}
  </main>;
}
