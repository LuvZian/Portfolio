"use client";

import { useLocale, useT } from "@/components/locale";
import { GitPullRequest } from "lucide-react";
import { ExternalLink, GitHubLink } from "@/components/ui-links";
import snapshot from "@/lib/github-activity.json";
import { personalPullRequests, projects } from "@/content/projects";
import { site } from "@/lib/site";

export function Activity() {
  const locale = useLocale();
  const t = useT();
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const numberFormat = new Intl.NumberFormat(locale);
  const countLabel = (count: number) => locale === "ko" ? `${numberFormat.format(count)}회` :
    `${numberFormat.format(count)} ${count === 1 ? "contribution" : "contributions"}`;
  const total = snapshot.days.reduce((sum, day) => sum + day.count, 0);
  const months = snapshot.days.flatMap(({ date }, index) =>
    index === 0 || date.endsWith("-01") ? [{ label: monthFormat.format(new Date(date)), column: Math.floor(index / 7) }] : [],
  );
  return <div className="activity-panel">
    <div className="activity-top">
      <div><h3>{t("기여 기록")}</h3><p>{t("공개 기여")} <strong>{countLabel(total)}</strong> · {t("최근 26주")}</p></div>
      <GitHubLink href={`${site.github}?tab=overview`}>{t("GitHub 활동")}</GitHubLink>
    </div>
    <div className="heatmap" role="img" aria-label={`${t("공개 기여")}: ${snapshot.days[0].date} – ${snapshot.through} · ${countLabel(total)}`}>
      <div className="heatmap-months" aria-hidden="true">
        {months.map(({ label, column }) => <span key={column} style={{ gridColumn: column + 1 }}>{label}</span>)}
      </div>
      <div className="heatmap-cells" aria-hidden="true">
        {snapshot.days.map(({ date, count }) => {
          const level = count === 0 ? 0 : count < 5 ? 1 : count < 15 ? 2 : count < 35 ? 3 : 4;
          return <span key={date} data-level={level} title={`${date} · ${countLabel(count)}`} />;
        })}
      </div>
    </div>
    <p className="activity-date">{t("공개 프로필 집계 기준일")} <time dateTime={snapshot.through}>{snapshot.through}</time></p>
    <ul className="activity-repos">
      {projects.map(project => <li key={project.slug}>
        <GitHubLink href={project.github} aria-label={`${project.name} GitHub`}>{project.name}</GitHubLink>
        <ExternalLink href={personalPullRequests(project)} icon={<GitPullRequest size={16} aria-hidden="true" />}>{t("PR 보기")}</ExternalLink>
      </li>)}
    </ul>
  </div>;
}
