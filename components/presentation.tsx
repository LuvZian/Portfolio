import { assetPath } from "@/lib/paths";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, GitFork, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion";
import { FooterArtwork } from "@/components/workspace-art";
import type { Project } from "@/lib/projects";
import { contact, site } from "@/lib/site";

export function SectionHeading({ label, title, as: Tag = "h2" }: { label?: string; title: string; as?: "h1" | "h2" }) {
  return <div className="section-heading">
    {label && <p className="eyebrow ornament">{label}</p>}
    <Tag>{title}</Tag>
    <span className="section-heading-line" aria-hidden="true" />
  </div>;
}

export function ExternalLink({ href, children, className = "text-link" }: { href: string; children: React.ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={15} aria-hidden="true" /></a>;
}

export function Tags({ items }: { items: string[] }) {
  return <ul className="tags" aria-label="기술 스택">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectActions({ project }: { project: Project }) {
  return <div className="project-links">
    <ExternalLink href={project.github}>GitHub</ExternalLink>
    {project.service ? <ExternalLink href={project.service}>서비스</ExternalLink> : <span className="deployment-status">배포 종료</span>}
  </div>;
}

export function Showcase({ project }: { project: Project }) {
  const href = `/projects/${project.slug}/`;
  return <article className="showcase" aria-labelledby={`title-${project.slug}`}>
    <Link className="showcase-art" href={href} aria-label={`${project.name} 상세 가기`}>
      <Image src={assetPath(project.cover.src)} alt={project.cover.alt} width={project.cover.width} height={project.cover.height}
        sizes="(max-width: 760px) 100vw, 62vw" />
    </Link>
    <div className="showcase-copy">
      <h3 id={`title-${project.slug}`}>{project.name}<span>{project.korean}</span></h3>
      <p>{project.summary}</p>
      <dl className="project-meta"><div><dt>기간</dt><dd>{project.period}</dd></div>
        <div><dt>팀 · 역할</dt><dd>{project.team} · {project.role}</dd></div></dl>
      <Tags items={project.stack} />
      <div className="showcase-actions">
        <Link className="text-link case-link" href={href}>View Case Study <ArrowRight size={16} aria-hidden="true" /></Link>
        <ProjectActions project={project} />
      </div>
    </div>
  </article>;
}

export function ContactLinks({ includeResume = true }: { includeResume?: boolean } = {}) {
  return <div className="contact-links">
    <ExternalLink href={site.github} className="button button-primary"><GitFork size={16} aria-hidden="true" /> GitHub</ExternalLink>
    {includeResume && <Link className="button button-outline" href="/resume/">웹 이력서 <ArrowRight size={16} aria-hidden="true" /></Link>}
    {contact.email && <a className="button button-outline" href={`mailto:${contact.email}`}><Mail size={16} aria-hidden="true" /> 이메일</a>}
    {contact.resumePdf && <a className="button button-outline" href={assetPath(contact.resumePdf)} download>이력서 PDF <ArrowDown size={16} aria-hidden="true" /></a>}
    {contact.portfolioPdf && <a className="button button-outline" href={assetPath(contact.portfolioPdf)}>포트폴리오 PDF <ArrowUpRight size={16} aria-hidden="true" /></a>}
  </div>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="shell">
      <Reveal className="footer-layout">
        <FooterArtwork />
        <div className="footer-copy">
          <span className="footer-monogram" aria-hidden="true">Z.</span>
          <p lang="en">{site.tagline}</p>
          <small lang="en">{site.motto}</small>
        </div>
      </Reveal>
      <div className="footer-bottom"><span>© ZIAN · 김선아</span><a href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a></div>
    </div>
  </footer>;
}
