import { Labelled, LocaleMetadata, Text } from "@/components/locale";
import { ActionLink, ExternalLink } from "@/components/ui-links";
import { notFound } from "next/navigation";
import { DetailLayout } from "@/components/detail-layout";
import type { SectionHeadingLink } from "@/components/table-of-contents";
import { ProjectActions, ProjectMeta, ProjectDevelopment, Tags } from "@/components/presentation";
import { Viewer } from "@/components/viewer";
import { ProjectPhases } from "@/components/project-phases";
import { caseStudies } from "@/content/projects/case-studies";
import { JournalTitle } from "@/components/journal/list";
import { journalEntries } from "@/lib/content/journal";
import { projectDiagrams } from "@/lib/diagrams";
import { personalPullRequests, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/site";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "development-phases", title: "개발 단계" },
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
  return pageMetadata(`${project.name} · 케이스 스터디 | ZIAN`, project.summary, `/projects/${slug}/`, project.cover.src);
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
    .filter(section => (section.id !== "research" || study.survey || study.benchmarks) &&
      (section.id !== "related-notes" || related.length > 0) &&
      (section.id !== "development-phases" || project.phases?.length))
    .map(section => section.id === "research" && study.benchmarks ? { ...section, title: "Benchmarking" } : section);
  const subsections: Record<string, SectionHeadingLink[]> = {
    "development-phases": project.phases?.map(phase => ({ id: phase.id, title: phase.title, level: 3 })) ?? [],
    contribution: study.contribution.map((item, index) => ({ id: `contribution-${index + 1}`, title: item.title, level: 3 })),
    architecture: [{ id: "architecture-decisions", title: "기술 선택과 설계", level: 3 }],
    troubleshooting: study.cases.map((item, index) => ({ id: `troubleshooting-${index + 1}`, title: item.title, level: 3 })),
    reflection: [{ id: "reflection-evidence", title: "관련 문서와 PR", level: 3 }],
  };
  const headings = navigation.flatMap(section => [section, ...(subsections[section.id] ?? [])]);
  const block = (id: string, children: React.ReactNode) => (
    <section className="case-block" id={id} tabIndex={-1} aria-labelledby={`heading-${id}`}>
      <h2 id={`heading-${id}`}><Text value={navigation.find(section => section.id === id)?.title ?? ""} /></h2>{children}
    </section>
  );

  return <main id="main" className="shell subpage detail-page case-page">
    <LocaleMetadata title={`${project.name} · 케이스 스터디 | ZIAN`} description={project.summary} />
    <DetailLayout headings={headings} index={{ href: "/projects/", label: "프로젝트 아카이브" }}>
      <header className="detail-header case-header">
        <p className="eyebrow ornament"><Text value="케이스 스터디" /> · <Text value={project.field} /></p>
        <div className="project-title"><h1 className="display-title">{project.name}</h1><ProjectDevelopment project={project} /></div>
        <p className="case-summary"><Text value={project.summary} /></p>
        <ProjectMeta project={project} />
        <Tags items={project.stack} />
        <ProjectActions project={project} />
        <section className="contribution-summary" aria-labelledby="contribution-summary-heading">
          <h2 id="contribution-summary-heading"><Text value="핵심 기여" /></h2>
          <ul>{study.contribution.slice(0, 3).map(({ title, highlight }, index) =>
            <li key={title}><ActionLink href={`#contribution-${index + 1}`}><Text value={title} /></ActionLink>
              <span><Text value={highlight} /></span></li>)}</ul>
        </section>
      </header>
      <Viewer images={[project.cover]} featured />
      <div className="case-content">
        {block("overview", <p><Text value={study.overview} /></p>)}
        {project.phases?.length ? block("development-phases", <ProjectPhases phases={project.phases} anchored />) : null}
        {block("background", <p><Text value={project.problem} /></p>)}
        {study.survey && block("research", <>
          <p><Text value="2026.11.20–25 · 전체 참여 33명. 현재 보호자 문항은 21명, 알림 경험자 문항은 10명이 응답했습니다. 소규모 편의표본으로, 모집단 전체의 특성을 추정하는 데 사용하지 않았습니다." /></p>
          <ul className="survey-results">{study.survey.map((item, surveyIndex) => <li key={item.label}>
            <div id={`survey-${surveyIndex}`}><span><Text value={item.label} /></span><strong>{item.count}/{item.total}</strong></div>
            <meter min={0} max={item.total} value={item.count} aria-labelledby={`survey-${surveyIndex}`} />
            <p><Text value={item.response} /></p>
          </li>)}</ul>
        </>)}
        {study.benchmarks && block("research", <>
          <p><Text value="기획 당시의 기능 벤치마킹입니다. 시장 조사나 서비스 성과를 집계한 자료와는 범위가 다릅니다." /></p>
          <dl className="troubleshooting">{study.benchmarks.map(item => <div key={item.service}>
            <dt><Text value={item.service} /></dt><dd><Text value={item.reference} /> · <Text value={item.response} /></dd>
          </div>)}</dl>
        </>)}
        {block("contribution", <>
          {study.contribution.map((item, index) => <div key={item.title}><h3 id={`contribution-${index + 1}`} tabIndex={-1}><Text value={item.title} /></h3><p><Text value={item.text} /></p></div>)}
          <dl className="case-metrics">{study.metrics.map(item => <div key={item.label}><dt><Text value={item.label} /></dt><dd><Text value={item.value} /></dd></div>)}</dl>
          <p className="case-context"><Text value={study.metricsContext} /></p>
          <ExternalLink href={personalPullRequests(project)}><Text value="PR 보기" /></ExternalLink>
        </>)}
        {block("features", <>
          <p className="eyebrow"><Text value="팀 구현 범위" /></p>
          <ul className="case-list">{project.features.map(item => <li key={item}><Text value={item} /></li>)}</ul>
          <p><Text value={project.serviceFlow} /></p>
          <Viewer images={project.gallery} />
        </>)}
        {block("tech-stack", <dl className="troubleshooting">{study.tech.map(item => <div key={item.title}>
          <dt><Text value={item.title} /></dt><dd><Text value={item.text} /></dd>
        </div>)}</dl>)}
        {block("architecture", <>
          <p><Text value={project.architecture} /></p><Viewer diagram={architecture} />
          <ExternalLink href={`${project.github}${project.architectureSource}`}><Text value="팀 시스템 구성 원문" /></ExternalLink>
          <h3 id="architecture-decisions" tabIndex={-1}><Text value="기술 선택과 설계" /></h3><ul className="case-list">{project.decisions.map(item => <li key={item}><Text value={item} /></li>)}</ul>
        </>)}
        {block("database", <>
          <p><Text value={project.database} /></p><Viewer diagram={database} /><p><Text value={study.databaseDetail} /></p>
          <ExternalLink href={slug === "pawmento" ? `${project.github}#핵심-erd--반려동물과-기록` : `${project.github}/blob/develop/docs/project-portfolio-snapshots.md`}><Text value="스키마 설계 근거" /></ExternalLink>
        </>)}
        {block("implementation", <ol className="case-list ordered">{project.implementation.map(item => <li key={item}><Text value={item} /></li>)}</ol>)}
        {block("troubleshooting", <div className="case-stories">
          {study.cases.map((item, index) => <article key={item.title}>
            <h3 id={`troubleshooting-${index + 1}`} tabIndex={-1}>{String(index + 1).padStart(2, "0")} · <Text value={item.title} /></h3>
            <p><Text value={item.summary} /></p>
            <details open={index === 0}><summary><Text value="기술적 판단과 검증" /></summary>
              <dl className="troubleshooting">{[
                ["문제 상황", item.problem], ["원인 분석", item.cause], ["검토한 방법", item.options], ["선택 이유", item.decision],
                ["해결 과정", item.implementation], ["검증 결과", item.verification], ["한계와 후속 개선", item.limits],
              ].map(([title, text]) => <div key={title}><dt><Text value={title} /></dt><dd><Text value={text} /></dd></div>)}</dl>
              <div className="project-links">{item.prs.map(pr => <ExternalLink key={pr} href={`${project.github}/pull/${pr}`}>PR #{pr}</ExternalLink>)}</div>
            </details>
          </article>)}
        </div>)}
        {block("collaboration", <p><Text value={study.collaboration} /></p>)}
        {block("reflection", <>
          <p><Text value={study.retrospective} /></p>
          <h3 id="reflection-evidence" tabIndex={-1}><Text value="관련 문서와 PR" /></h3>
          <ul className="evidence">{project.evidence.map(({ label, path }) => <li key={path}><ExternalLink href={`${project.github}${path}`}><Text value={label} /></ExternalLink></li>)}</ul>
        </>)}
        {related.length > 0 && block("related-notes", <ul className="evidence">
          {related.map(note => <li key={note.slug}><ActionLink href={`/journal/${note.slug}/`} arrow="right"><JournalTitle entry={note} /></ActionLink></li>)}
        </ul>)}
      </div>
      <Labelled as="nav" className="project-pagination" label="다른 프로젝트 탐색">
        {projects[index - 1] && <ActionLink href={`/projects/${projects[index - 1].slug}/`} arrow="left"><Text value="이전" /> · {projects[index - 1].name}</ActionLink>}
        <ActionLink href="#top" arrow="up"><Text value="맨 위로 이동" /></ActionLink>
        {projects[index + 1] && <ActionLink href={`/projects/${projects[index + 1].slug}/`} arrow="right"><Text value="다음" /> · {projects[index + 1].name}</ActionLink>}
      </Labelled>
    </DetailLayout>
  </main>;
}
