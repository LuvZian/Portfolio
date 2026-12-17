import { Trophy } from "lucide-react";
import { Text } from "@/components/locale";
import { Reveal } from "@/components/motion";
import { DevelopmentBadge, ProjectPeriod } from "@/components/presentation";
import { ActionLink } from "@/components/ui-links";
import { archiveYears, type JourneyEntry } from "@/content/journey";
import type { Award } from "@/content/experience";

const labels = {
  education: "학력",
  internship: "인턴",
  experience: "경험",
  project: "Project",
  training: "교육",
};

function ArchiveEntry({ entry, related = false }: { entry: JourneyEntry; related?: boolean }) {
  const Heading = related ? "h5" : "h4";
  return <>
    <p className="background-date journey-date"><ProjectPeriod period={entry.period} /></p>
    <div className="journey-heading">
      <Heading>
        {entry.kind === "project" && entry.href
          ? <ActionLink href={entry.href} arrow="right"><Text value={entry.title} /></ActionLink>
          : <Text value={entry.title} />}
      </Heading>
      <span className="journey-type"><Text value={labels[entry.kind]} /></span>
      {entry.kind === "project" && entry.status && <DevelopmentBadge status={entry.status} />}
    </div>
    {(entry.kind === "internship" || entry.kind === "experience") && <>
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
  </>;
}

function AwardEntry({ award }: { award: Award }) {
  return <p className="journey-award">
    <Trophy size={15} aria-hidden="true" />
    <span><Text value={award.shortTitle} /></span>
    <span className="journey-type journey-award-distinction"><Text value={award.distinction} /></span>
  </p>;
}

export function JourneyArchive() {
  return <div className="journey-archive">
    {archiveYears.map(({ label, year, entries }) => <section key={label} className="journey-year" aria-labelledby={`journey-year-${label}`}>
      <Reveal>
        <h3 className="journey-year-title" id={`journey-year-${label}`} data-range={label !== year || undefined}>{label}</h3>
      </Reveal>
      <ul className="journey-entries">
        {entries.map(({ entry, relatedProjects, awards }, index) => <li key={entry.id} data-kind={entry.kind}>
          <Reveal delay={Math.min(index * 0.055, 0.11)}>
            <ArchiveEntry entry={entry} />
            {awards.map(award => <AwardEntry key={award.id} award={award} />)}
            {relatedProjects.length > 0 && <ul className="journey-related">
              {relatedProjects.map(({ project, awards }) => <li key={project.id}>
                <ArchiveEntry entry={project} related />
                {awards.map(award => <AwardEntry key={award.id} award={award} />)}
              </li>)}
            </ul>}
          </Reveal>
        </li>)}
      </ul>
    </section>)}
  </div>;
}
