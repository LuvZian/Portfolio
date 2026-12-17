"use client";

import { useLocale, useT } from "@/components/locale";
import { FileText, Globe, Mail, Printer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { ActionLink, ExternalLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { CatMascot } from "@/components/workspace-art";
import { EmailCopy } from "@/components/email-copy";
import { contact, site } from "@/lib/site";

export function SectionHeading({ label, title, as: Tag = "h2" }: { label?: string; title: string; as?: "h1" | "h2" }) {
  const t = useT();
  return <div className="section-heading">
    {label && <p className="eyebrow ornament">{t(label)}</p>}
    <Tag>{t(title)}</Tag>
    <span className="section-heading-line" aria-hidden="true" />
  </div>;
}

export function Tags({ items }: { items: string[] }) {
  const t = useT();
  return <ul className="tags" aria-label={t("기술 스택")}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectActions({ project }: { project: Project }) {
  const t = useT();
  return <div className="project-links">
    <GitHubLink href={project.github} variant="secondary" />
    {project.deployment !== "ended" && project.service && <ExternalLink href={project.service} variant="secondary"
      icon={<Globe size={16} aria-hidden="true" />}>{t("서비스 데모")}</ExternalLink>}
  </div>;
}

export function DeploymentStatus({ project }: { project: Project }) {
  const t = useT();
  return <span className="deployment-status" data-deployment={project.deployment}>
    {t(project.deployment === "development" ? "개발 서버 운영 중" : "배포 종료")}
  </span>;
}

export function ProjectMeta({ project, compact = false }: { project: Project; compact?: boolean }) {
  const t = useT();
  return <dl className="project-meta">
    <div><dt>{t("기간")}</dt><dd>{t(project.period)}</dd></div>
    {compact ? <div><dt>{t("팀 · 역할")}</dt><dd>{t(project.team)} · {t(project.role)}</dd></div> : <>
      <div><dt>{t("팀 구성")}</dt><dd>{t(project.team)}</dd></div>
      <div><dt>{t("담당 역할")}</dt><dd>{t(project.role)}</dd></div>
    </>}
  </dl>;
}

export function Showcase({ project, as: Heading = "h3" }: { project: Project; as?: "h2" | "h3" }) {
  const t = useT();
  const locale = useLocale();
  const href = `/projects/${project.slug}/`;
  return <article className="showcase" aria-labelledby={`title-${project.slug}`}>
    <Link className="showcase-art" href={href} aria-label={`${project.name} · ${t("상세 보기")}`}>
      <Image src={project.cover.src} alt={t(project.cover.alt)} width={project.cover.width} height={project.cover.height}
        sizes="(max-width: 700px) 100vw, (max-width: 1250px) 48vw, 540px" />
    </Link>
    <div className="showcase-copy">
      <div className="project-title"><Heading id={`title-${project.slug}`}>{project.name}{locale === "ko" && <span>{project.korean}</span>}</Heading><DeploymentStatus project={project} /></div>
      <p>{t(project.summary)}</p>
      <ProjectMeta project={project} compact />
      <Tags items={project.stack} />
      <div className="showcase-actions">
        <ActionLink href={href} variant="primary" arrow="right">{t("상세 보기")}</ActionLink>
        <ProjectActions project={project} />
      </div>
    </div>
  </article>;
}

export function ResumePrintButton() {
  const t = useT();
  return <button className="button button-outline" type="button" onClick={() => window.print()}>
    <Printer size={16} aria-hidden="true" />{t("인쇄 / PDF 저장")}
  </button>;
}

export function ContactLinks({ includeResume = true }: { includeResume?: boolean } = {}) {
  const t = useT();
  return <div className="contact-links">
    <GitHubLink href={site.github} variant="secondary" />
    {includeResume && <ResumeLink />}
    {contact.email && <>
      <ActionLink href={`mailto:${contact.email}`} variant="secondary" icon={<Mail size={16} aria-hidden="true" />}>{t("이메일")}</ActionLink>
      <EmailCopy address={contact.email} />
    </>}
    {contact.resumePdf && <ActionLink href={contact.resumePdf} variant="secondary" download arrow="down" icon={<FileText size={16} aria-hidden="true" />}>{t("이력서 PDF")}</ActionLink>}
    {contact.portfolioPdf && <ActionLink href={contact.portfolioPdf} variant="secondary" icon={<FileText size={16} aria-hidden="true" />}>{t("포트폴리오 PDF")}</ActionLink>}
  </div>;
}

export function ContactCard() {
  const t = useT();
  return <div className="contact-card">
    <CatMascot />
    <div>
      <p className="contact-name">{t("김선아")} / LuvZian</p>
      <p className="contact-role" lang="en">Full-Stack Developer</p>
      <p>{t("프로젝트와 협업에 관한 이야기를 환영합니다.")}</p>
      <ContactLinks />
    </div>
  </div>;
}
