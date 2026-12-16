import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseNav } from "@/components/case-nav";
import { ExternalLink, ProjectActions, Tags } from "@/components/presentation";
import { Viewer } from "@/components/viewer";
import { caseStudies } from "@/content/projects/case-studies";
import { journalEntries } from "@/lib/content/journal";
import { projectDiagrams } from "@/lib/diagrams";
import { personalPullRequests, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/site";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "background", title: "Background & Problem" },
  { id: "research", title: "User Research" },
  { id: "contribution", title: "My Contribution" },
  { id: "features", title: "Service Features" },
  { id: "tech-stack", title: "Tech Stack" },
  { id: "architecture", title: "System Architecture" },
  { id: "database", title: "ERD & Database" },
  { id: "implementation", title: "Implementation" },
  { id: "troubleshooting", title: "Troubleshooting" },
  { id: "collaboration", title: "Collaboration" },
  { id: "reflection", title: "Retrospective" },
  { id: "related-notes", title: "Related Notes" },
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
  const study = caseStudies[slug];
  const related = journalEntries().filter(note => note.relatedProjects.includes(slug));
  const navigation = sections
    .filter(section => (section.id !== "research" || study.survey || study.benchmarks) && (section.id !== "related-notes" || related.length > 0))
    .map(section => section.id === "research" && study.benchmarks ? { ...section, title: "Benchmarking" } : section);
  const block = (id: string, children: React.ReactNode) => (
    <section className="case-block" id={id} aria-labelledby={`heading-${id}`}>
      <h2 id={`heading-${id}`}>{navigation.find(section => section.id === id)?.title}</h2>{children}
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
      <CaseNav sections={navigation} />
      <div className="case-content">
        {block("overview", <p>{study.overview}</p>)}
        {block("background", <p>{project.problem}</p>)}
        {study.survey && block("research", <>
          <p>2026.11.20–25 · 전체 참여 33명. 현재 보호자 문항은 21명, 알림 경험자 문항은 10명이 응답했습니다. 소규모 편의표본으로, 모집단 전체의 특성을 추정하는 데 사용하지 않았습니다.</p>
          <ul className="survey-results">{study.survey.map(item => <li key={item.label}>
            <div><span>{item.label}</span><strong>{item.count}/{item.total}</strong></div>
            <meter min={0} max={item.total} value={item.count} aria-label={`${item.label} ${item.total}명 중 ${item.count}명`} />
            <p>{item.response}</p>
          </li>)}</ul>
        </>)}
        {study.benchmarks && block("research", <>
          <p>기획 당시의 기능 벤치마킹입니다. 시장 조사나 서비스 성과를 집계한 자료와는 범위가 다릅니다.</p>
          <dl className="troubleshooting">{study.benchmarks.map(item => <div key={item.service}>
            <dt>{item.service}</dt><dd>{item.reference} · {item.response}</dd>
          </div>)}</dl>
        </>)}
        {block("contribution", <>
          {study.contribution.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.text}</p></div>)}
          <dl className="case-metrics">{study.metrics.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
          <p className="case-context">{study.metricsContext}</p>
          <ExternalLink href={personalPullRequests(project)}>LuvZian 개인 PR 전체</ExternalLink>
        </>)}
        {block("features", <>
          <p className="eyebrow">팀 구현 범위</p>
          <ul className="case-list">{project.features.map(item => <li key={item}>{item}</li>)}</ul>
          <p>{project.serviceFlow}</p>
          <Viewer images={project.gallery} />
        </>)}
        {block("tech-stack", <dl className="troubleshooting">{study.tech.map(item => <div key={item.title}>
          <dt>{item.title}</dt><dd>{item.text}</dd>
        </div>)}</dl>)}
        {block("architecture", <>
          <p>{project.architecture}</p><Viewer diagram={architecture} />
          <ExternalLink href={`${project.github}${project.architectureSource}`}>팀 시스템 구성 원문</ExternalLink>
          <h3>기술 선택과 설계</h3><ul className="case-list">{project.decisions.map(item => <li key={item}>{item}</li>)}</ul>
        </>)}
        {block("database", <>
          <p>{project.database}</p><Viewer diagram={database} /><p>{study.databaseDetail}</p>
          <ExternalLink href={slug === "pawmento" ? `${project.github}#핵심-erd--반려동물과-기록` : `${project.github}/blob/develop/docs/project-portfolio-snapshots.md`}>스키마 설계 근거</ExternalLink>
        </>)}
        {block("implementation", <ol className="case-list ordered">{project.implementation.map(item => <li key={item}>{item}</li>)}</ol>)}
        {block("troubleshooting", <div className="case-stories">
          {study.cases.map((item, index) => <article key={item.title}>
            <h3>{String(index + 1).padStart(2, "0")} · {item.title}</h3>
            <p>{item.summary}</p>
            <details><summary>기술적 판단과 검증 보기</summary>
              <dl className="troubleshooting">{[
                ["문제 상황", item.problem], ["원인", item.cause], ["검토한 방법", item.options], ["선택 이유", item.decision],
                ["구현", item.implementation], ["검증", item.verification], ["한계와 후속 개선", item.limits],
              ].map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
              <div className="project-links">{item.prs.map(pr => <ExternalLink key={pr} href={`${project.github}/pull/${pr}`}>PR #{pr}</ExternalLink>)}</div>
            </details>
          </article>)}
        </div>)}
        {block("collaboration", <p>{study.collaboration}</p>)}
        {block("reflection", <>
          <p>{study.retrospective}</p>
          <h3>관련 문서와 PR</h3>
          <ul className="evidence">{project.evidence.map(({ label, path }) => <li key={path}><ExternalLink href={`${project.github}${path}`}>{label}</ExternalLink></li>)}</ul>
        </>)}
        {related.length > 0 && block("related-notes", <ul className="evidence">
          {related.map(note => <li key={note.slug}><Link className="text-link" href={`/journal/${note.slug}/`}>{note.title}</Link></li>)}
        </ul>)}
      </div>
    </div>
    <nav className="project-pagination" aria-label="다른 프로젝트 탐색">
      {projects[index - 1] && <Link href={`/projects/${projects[index - 1].slug}/`}><ArrowLeft size={16} /> 이전 · {projects[index - 1].name}</Link>}
      <a href="#top">맨 위로 <ArrowUp size={16} /></a>
      {projects[index + 1] && <Link href={`/projects/${projects[index + 1].slug}/`}>다음 · {projects[index + 1].name} <ArrowRight size={16} /></Link>}
    </nav>
  </main>;
}
