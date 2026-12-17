import { Trophy } from "lucide-react";
import { AwardDetails } from "@/components/experience";
import { Text } from "@/components/locale";
import { Reveal } from "@/components/motion";
import { ProjectPeriod } from "@/components/presentation";
import { ActionLink } from "@/components/ui-links";
import { journey } from "@/content/journey";

const labels = {
  education: "학력",
  internship: "인턴",
  project: "Project",
  award: "수상",
  training: "교육",
};

export function JourneyTimeline() {
  return <ol className="journey-list">
    {journey.map((entry, index) => {
      const award = entry.kind === "award";
      const ongoing = entry.kind === "project" && entry.ongoing;
      return <li key={entry.id} data-kind={entry.kind} data-ongoing={ongoing || undefined}>
        <Reveal className="journey-row" delay={(index % 3) * 0.045}>
          {!award && <p className="background-date journey-date"><ProjectPeriod period={entry.period} /></p>}
          <span className="journey-node" aria-hidden="true" />
          <div className="journey-content">
            <div className="journey-heading">
              <h3 className={award ? "journey-award" : undefined}>
                {award && <Trophy size={17} aria-hidden="true" />}
                {entry.kind === "project" && entry.href
                  ? <ActionLink href={entry.href} arrow="right">{entry.title}</ActionLink>
                  : <Text value={entry.title} />}
              </h3>
              <span className="journey-type"><Text value={labels[entry.kind]} /></span>
              {ongoing && <span className="journey-type journey-ongoing"><Text value="진행 중" /></span>}
            </div>
            {entry.kind === "internship" && <>
              <p className="journey-subtitle"><Text value={entry.role} /></p>
              <ul className="background-responsibilities">
                {entry.highlights.map(text => <li key={text}><Text value={text} /></li>)}
              </ul>
            </>}
            {(entry.kind === "education" || entry.kind === "training") && <p className="journey-subtitle">
              <Text value={entry.program} /> · <Text value={entry.status} />
            </p>}
            {"projectType" in entry && <p className="journey-subtitle"><Text value={entry.projectType} /></p>}
            {"description" in entry && entry.description && <p className="journey-description"><Text value={entry.description} /></p>}
            {entry.kind === "project" && "role" in entry && <p className="journey-description"><Text value={entry.role} /></p>}
            {award && <AwardDetails award={entry} />}
          </div>
        </Reveal>
      </li>;
    })}
  </ol>;
}
