import { FileText, Globe, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { ActionLink, ExternalLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { EmailCopy } from "@/components/email-copy";
import { contact, site } from "@/lib/site";

export function SectionHeading({ label, title, as: Tag = "h2" }: { label?: string; title: string; as?: "h1" | "h2" }) {
  return <div className="section-heading">
    {label && <p className="eyebrow ornament">{label}</p>}
    <Tag>{title}</Tag>
    <span className="section-heading-line" aria-hidden="true" />
  </div>;
}

export function Tags({ items }: { items: string[] }) {
  return <ul className="tags" aria-label="기술 스택">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectActions({ project }: { project: Project }) {
  return <div className="project-links">
    <GitHubLink href={project.github} variant="secondary" />
    {project.service ? <>
      <ExternalLink href={project.service} variant="secondary" icon={<Globe size={16} aria-hidden="true" />}
        aria-label={project.serviceLabel ? `Live Demo · ${project.serviceLabel}` : undefined}>Live Demo</ExternalLink>
      {project.serviceLabel && <span className="deployment-status" aria-hidden="true">{project.serviceLabel}</span>}
    </> : <span className="deployment-status">배포 종료</span>}
  </div>;
}

export function Showcase({ project }: { project: Project }) {
  const href = `/projects/${project.slug}/`;
  return <article className="showcase" aria-labelledby={`title-${project.slug}`}>
    <Link className="showcase-art" href={href} aria-label={`${project.name} 상세 가기`}>
      <Image src={project.cover.src} alt={project.cover.alt} width={project.cover.width} height={project.cover.height}
        sizes="(max-width: 700px) 100vw, (max-width: 1250px) 48vw, 540px" />
    </Link>
    <div className="showcase-copy">
      <h3 id={`title-${project.slug}`}>{project.name}<span>{project.korean}</span></h3>
      <p>{project.summary}</p>
      <dl className="project-meta"><div><dt>기간</dt><dd>{project.period}</dd></div>
        <div><dt>팀 · 역할</dt><dd>{project.team} · {project.role}</dd></div></dl>
      <Tags items={project.stack} />
      <div className="showcase-actions">
        <ActionLink href={href} variant="primary" arrow="right">View Case Study</ActionLink>
        <ProjectActions project={project} />
      </div>
    </div>
  </article>;
}

export function ContactLinks({ includeResume = true }: { includeResume?: boolean } = {}) {
  return <div className="contact-links">
    <GitHubLink href={site.github} variant="secondary" />
    {includeResume && <ResumeLink />}
    {contact.email && <>
      <ActionLink href={`mailto:${contact.email}`} variant="secondary" icon={<Mail size={16} aria-hidden="true" />}>이메일</ActionLink>
      <EmailCopy address={contact.email} />
    </>}
    {contact.resumePdf && <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down" icon={<FileText size={16} aria-hidden="true" />}>이력서 PDF</ActionLink>}
    {contact.portfolioPdf && <ActionLink href={contact.portfolioPdf} variant="secondary" icon={<FileText size={16} aria-hidden="true" />}>포트폴리오 PDF</ActionLink>}
  </div>;
}
