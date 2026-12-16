import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseNav } from "@/components/case-nav";
import { ExternalLink, ProjectActions, Tags } from "@/components/presentation";
import { Viewer } from "@/components/viewer";
import { projectDiagrams } from "@/lib/diagrams";
import { personalPullRequests, projects } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";

const sections = [
  { id: "background", title: "Background & Problem" },
  { id: "contribution", title: "My Contribution" },
  { id: "features", title: "Service Features" },
  { id: "architecture", title: "System Architecture" },
  { id: "database", title: "ERD & Database" },
  { id: "implementation", title: "Implementation" },
  { id: "troubleshooting", title: "Troubleshooting" },
  { id: "reflection", title: "Collaboration & Retrospective" },
];

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  return pageMetadata(`${project.name} · Case Study | ZIAN`, project.summary, `/projects/${slug}/`, project.cover.src);
}

export default async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex(item => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const [architecture, database] = projectDiagrams(slug);
  const block = (id: string, children: React.ReactNode) => (
    <section className="case-block" id={id} aria-labelledby={`heading-${id}`}>
      <h2 id={`heading-${id}`}>{sections.find(section => section.id === id)?.title}</h2>{children}
    </section>
  );

  return <main id="main" className="shell subpage case-page page-enter">
    <Link className="text-link back-link" href="/projects/"><ArrowLeft size={16} aria-hidden="true" /> Project Archive</Link>
    <header className="case-header">
      <p className="eyebrow ornament">CASE STUDY · {project.field}</p>
      <h1 className="display-title">{project.name}</h1>
      <p className="case-summary">{project.summary}</p>
      <dl className="project-meta">
        <div><dt>기간</dt><dd>{project.period}</dd></div><div><dt>팀 구성</dt><dd>{project.team}</dd></div>
        <div><dt>담당 역할</dt><dd>{project.role}</dd></div>
      </dl>
      <Tags items={project.stack} />
      <ProjectActions project={project} />
    </header>
    <Viewer images={[project.cover]} featured />
    <div className="case-layout">
      <CaseNav sections={sections} />
      <div className="case-content">
        {block("background", <p>{project.problem}</p>)}
        {block("contribution", <>
          <ul className="case-list">{project.contributions.map(item => <li key={item}>{item}</li>)}</ul>
          <ExternalLink href={personalPullRequests(project)}>LuvZian 개인 PR 전체</ExternalLink>
        </>)}
        {block("features", <>
          <p className="eyebrow">팀 구현 범위</p>
          <ul className="case-list">{project.features.map(item => <li key={item}>{item}</li>)}</ul>
          <p>{project.serviceFlow}</p>
          <Viewer images={project.gallery} />
        </>)}
        {block("architecture", <>
          <p>{project.architecture}</p><Viewer diagram={architecture} />
          <ExternalLink href={`${project.github}${project.architectureSource}`}>팀 시스템 구성 원문</ExternalLink>
          <h3>기술 선택과 설계</h3><ul className="case-list">{project.decisions.map(item => <li key={item}>{item}</li>)}</ul>
        </>)}
        {block("database", <>
          <p>{project.database}</p><Viewer diagram={database} />
          <ExternalLink href={slug === "pawmento" ? `${project.github}#핵심-erd--반려동물과-기록` : `${project.github}/blob/develop/docs/project-portfolio-snapshots.md`}>스키마 설계 근거</ExternalLink>
        </>)}
        {block("implementation", <ol className="case-list ordered">{project.implementation.map(item => <li key={item}>{item}</li>)}</ol>)}
        {block("troubleshooting", <>
          <h3>{project.troubleshooting.title}</h3>
          <dl className="troubleshooting">{project.troubleshooting.steps.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
          <ExternalLink href={`${project.github}/pull/${project.troubleshooting.pr}`}>관련 PR #{project.troubleshooting.pr}</ExternalLink>
        </>)}
        {block("reflection", <>
          <p>{project.reflection}</p>
          <h3>관련 문서와 PR</h3>
          <ul className="evidence">{project.evidence.map(({ label, path }) => <li key={path}><ExternalLink href={`${project.github}${path}`}>{label}</ExternalLink></li>)}</ul>
        </>)}
      </div>
    </div>
    <nav className="project-pagination" aria-label="다른 프로젝트 탐색">
      {projects[index - 1] && <Link href={`/projects/${projects[index - 1].slug}/`}><ArrowLeft size={16} /> 이전 · {projects[index - 1].name}</Link>}
      <a href="#top">맨 위로 <ArrowUp size={16} /></a>
      {projects[index + 1] && <Link href={`/projects/${projects[index + 1].slug}/`}>다음 · {projects[index + 1].name} <ArrowRight size={16} /></Link>}
    </nav>
  </main>;
}
