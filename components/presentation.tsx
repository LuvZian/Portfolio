"use client";

import { useLocale, useT } from "@/components/locale";
import { FileText, Globe, Mail, Printer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { DevelopmentStatus, Project } from "@/content/projects";
import { ActionLink, ExternalLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { EmailCopy } from "@/components/email-copy";
import { formatProjectPeriod } from "@/lib/i18n/public-date";
import { translate, type Locale } from "@/lib/i18n/messages";
import { contact, site } from "@/lib/site";

export function SectionHeading({ label, title, id, as: Tag = "h2" }: {
  label?: string; title: string | Record<Locale, string>; id?: string; as?: "h1" | "h2";
}) {
  const locale = useLocale();
  return <div className="section-heading">
    {label && <p className="eyebrow ornament">{translate(locale, label)}</p>}
    <Tag id={id}>{typeof title === "string" ? translate(locale, title) : title[locale]}</Tag>
    <span className="section-heading-line" aria-hidden="true" />
  </div>;
}

export function Tags({ items }: { items: string[] }) {
  const t = useT();
  return <ul className="tags" aria-label={t("기술 스택")}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectActions({ project, detailHref }: { project: Project; detailHref?: string }) {
  const t = useT();
  return <div className={detailHref ? "project-actions showcase-actions" : "project-actions"}>
    <div className="project-links">
      {detailHref && <ActionLink href={detailHref} variant="primary" arrow="right">{t("상세 보기")}</ActionLink>}
      <GitHubLink href={project.github} variant="secondary" />
      {project.deployment !== "ended" && project.service && <ExternalLink href={project.service} variant="secondary"
        icon={<Globe size={16} aria-hidden="true" />}>{t("서비스 데모")}</ExternalLink>}
    </div>
    <div className="project-deployment"><DeploymentStatus project={project} /></div>
  </div>;
}

export function DeploymentStatus({ project }: { project: Project }) {
  const t = useT();
  return <span className="deployment-status" data-deployment={project.deployment}>
    {t(project.deployment === "development" ? "개발 서버 운영 중" : "배포 종료")}
  </span>;
}

export function DevelopmentBadge({ status }: { status: DevelopmentStatus }) {
  const t = useT();
  return <span className="development-status" data-development={status}>
    {t(status === "initial-complete" ? "1차 개발 완료" : "진행 중")}
  </span>;
}

export function ProjectDevelopment({ project }: { project: Project }) {
  const development = project.phases?.at(-1)?.status;
  return development ? <DevelopmentBadge status={development} /> : null;
}

export function ProjectPeriod({ period }: { period: Project["period"] }) {
  return formatProjectPeriod(period, useLocale());
}

export function ProjectMeta({ project, compact = false }: { project: Pick<Project, "period" | "team" | "role">; compact?: boolean }) {
  const t = useT();
  return <dl className="project-meta">
    <div><dt>{t("기간")}</dt><dd><ProjectPeriod period={project.period} /></dd></div>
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
      <div className="project-title"><Heading id={`title-${project.slug}`}>{project.name}{locale === "ko" && <span>{project.korean}</span>}</Heading><ProjectDevelopment project={project} /></div>
      <p>{t(project.summary)}</p>
      <ProjectMeta project={project} compact />
      <Tags items={project.stack} />
      <ProjectActions project={project} detailHref={href} />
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

export function ContactDirectory() {
  const t = useT();

  function rowLabel(title: string, detail?: string) {
    return <span className="contact-row-label">
      <span>{t(title)}</span>
      {detail && <small>{detail}</small>}
    </span>;
  }

  return <nav aria-label={t("연락 및 링크")}>
    <ul className="contact-directory">
      <li><GitHubLink href={site.github} className="contact-row">{rowLabel("GitHub", "@LuvZian")}</GitHubLink></li>
      <li><ActionLink href="/resume/" arrow="right" className="contact-row" icon={<FileText size={19} aria-hidden="true" />}>
        {rowLabel("웹 이력서", t("경력 및 기술 · 인쇄 가능"))}
      </ActionLink></li>
      {contact.email && <li>
        <ActionLink href={`mailto:${contact.email}`} arrow="right" className="contact-row" icon={<Mail size={19} aria-hidden="true" />}>
          {rowLabel("이메일", contact.email)}
        </ActionLink>
        <EmailCopy address={contact.email} />
      </li>}
      {contact.resumePdf && <li><ActionLink href={contact.resumePdf} download arrow="down" className="contact-row"
        icon={<FileText size={19} aria-hidden="true" />}>{rowLabel("이력서 PDF")}</ActionLink></li>}
      {contact.portfolioPdf && <li><ActionLink href={contact.portfolioPdf} arrow="right" className="contact-row"
        icon={<FileText size={19} aria-hidden="true" />}>{rowLabel("포트폴리오 PDF")}</ActionLink></li>}
    </ul>
  </nav>;
}
