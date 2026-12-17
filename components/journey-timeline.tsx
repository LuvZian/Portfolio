import type { CSSProperties } from "react";
import { Trophy } from "lucide-react";
import { Text } from "@/components/locale";
import { Reveal } from "@/components/motion";
import { DevelopmentBadge, ProjectPeriod } from "@/components/presentation";
import { ActionLink } from "@/components/ui-links";
import { findAwardProject, journey, type JourneyEntry } from "@/content/journey";

const labels = {
  education: "학력",
  internship: "인턴",
  project: "Project",
  training: "교육",
};

function JourneyContent({ entry, nested = false }: { entry: JourneyEntry; nested?: boolean }) {
  const Heading = nested ? "h4" : "h3";
  const awardProject = entry.kind === "award" ? findAwardProject(entry.relatedProjectId) : undefined;
  const status = entry.kind === "project" ? entry.status : undefined;
  return <div className="journey-content">
    <div className="journey-heading">
      {entry.kind === "award" ? <>
        <Heading className="journey-award">
          <Trophy size={15} aria-hidden="true" />
          <Text value={entry.shortTitle} />
        </Heading>
        <span className="journey-type journey-award-distinction"><Text value={entry.distinction} /></span>
      </> : <>
        <Heading>
          {entry.kind === "project" && entry.href
            ? <ActionLink href={entry.href} arrow="right"><Text value={entry.title} /></ActionLink>
            : <Text value={entry.title} />}
        </Heading>
        <span className="journey-type"><Text value={labels[entry.kind]} /></span>
      </>}
      {status && <DevelopmentBadge status={status} />}
    </div>
    {entry.kind === "internship" && <>
      <p className="journey-subtitle"><Text value={entry.role} /></p>
      <ul className="background-responsibilities">
        {entry.responsibilities.map(text => <li key={text}><Text value={text} /></li>)}
      </ul>
    </>}
    {(entry.kind === "education" || entry.kind === "training") && (entry.program || entry.status) &&
      <p className="journey-subtitle">
        {entry.program && <Text value={entry.program} />}
        {entry.program && entry.status && " · "}
        {entry.status && <Text value={entry.status} />}
      </p>}
    {"description" in entry && entry.description && <p className="journey-description"><Text value={entry.description} /></p>}
    {entry.kind === "project" && entry.role && <p className="journey-role"><Text value={entry.role} /></p>}
    {awardProject && <p className="journey-description">{awardProject.name} <Text value="프로젝트 수상" /></p>}
  </div>;
}

function JourneyDate({ entry }: { entry: JourneyEntry }) {
  if (entry.kind === "award") return null;
  return <p className="background-date journey-date"><ProjectPeriod period={entry.period} /></p>;
}

export function JourneyTimeline() {
  return <ol className="journey-list" style={{ "--journey-count": journey.length } as CSSProperties}>
    {journey.map(({ entry, children }, index) => <li key={entry.id} data-kind={entry.kind}>
      <span className="journey-node" data-ongoing={entry.kind === "project" && entry.status === "ongoing" || undefined} aria-hidden="true" />
      <Reveal className="journey-row" delay={(index % 3) * 0.045}>
        <JourneyDate entry={entry} />
        <JourneyContent entry={entry} />
      </Reveal>
      {children.length > 0 && <ol className="journey-children">
        {children.map((child, childIndex) => <li key={child.id} data-kind={child.kind}>
          <Reveal className="journey-subentry" delay={Math.min((childIndex + 1) * 0.045, 0.135)}>
            <JourneyDate entry={child} />
            <JourneyContent entry={child} nested />
          </Reveal>
        </li>)}
      </ol>}
    </li>)}
  </ol>;
}
