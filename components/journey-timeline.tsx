import { Trophy } from "lucide-react";
import { AwardDetails } from "@/components/experience";
import { Text } from "@/components/locale";
import { Reveal } from "@/components/motion";
import { DevelopmentBadge, ProjectPeriod } from "@/components/presentation";
import { ActionLink } from "@/components/ui-links";
import { journey, type JourneyEntry } from "@/content/journey";

const labels = {
  education: "학력",
  internship: "인턴",
  project: "Project",
  award: "수상",
  training: "교육",
};

function JourneyRow({ entry, delay, nested = false }: { entry: JourneyEntry; delay: number; nested?: boolean }) {
  const Heading = nested ? "h4" : "h3";
  const award = entry.kind === "award";
  const status = entry.kind === "project" ? entry.status : undefined;
  return <Reveal className="journey-row" delay={delay}>
    {!award && <p className="background-date journey-date"><ProjectPeriod period={entry.period} /></p>}
    <span className="journey-node" data-ongoing={status === "ongoing" || undefined} aria-hidden="true" />
    <div className="journey-content">
      <div className="journey-heading">
        <Heading className={award ? "journey-award" : undefined}>
          {award && <Trophy size={17} aria-hidden="true" />}
          {entry.kind === "project" && entry.href
            ? <ActionLink href={entry.href} arrow="right"><Text value={entry.title} /></ActionLink>
            : <Text value={entry.title} />}
        </Heading>
        <span className="journey-type"><Text value={labels[entry.kind]} /></span>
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
      {entry.kind === "project" && entry.projectType && <p className="journey-subtitle"><Text value={entry.projectType} /></p>}
      {"description" in entry && entry.description && <p className="journey-description"><Text value={entry.description} /></p>}
      {entry.kind === "project" && entry.role && <p className="journey-description"><Text value={entry.role} /></p>}
      {award && <AwardDetails award={entry} />}
    </div>
  </Reveal>;
}

export function JourneyTimeline() {
  return <ol className="journey-list">
    {journey.map(({ entry, children }, index) => <li key={entry.id} data-kind={entry.kind}>
      <JourneyRow entry={entry} delay={(index % 3) * 0.045} />
      {children.length > 0 && <ol className="journey-children">
        {children.map((child, childIndex) => <li key={child.id} data-kind={child.kind}>
          <JourneyRow entry={child} nested delay={Math.min((childIndex + 1) * 0.045, 0.135)} />
        </li>)}
      </ol>}
    </li>)}
  </ol>;
}
