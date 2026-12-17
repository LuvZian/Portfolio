import { Text } from "@/components/locale";
import { DevelopmentBadge, ProjectPeriod } from "@/components/presentation";
import type { ProjectPhase } from "@/content/projects";

export function ProjectPhases({ phases, anchored = false }: { phases: readonly ProjectPhase[]; anchored?: boolean }) {
  const Heading = anchored ? "h3" : "h4";
  return <ol className="project-phases">
    {phases.map((phase, index) => <li key={phase.id}>
      <div className="project-phase-heading">
        <Heading id={anchored ? phase.id : undefined} tabIndex={anchored ? -1 : undefined}>
          <span className="project-phase-number" lang="en">Phase {String(index + 1).padStart(2, "0")}</span>
          <Text value={phase.title} />
        </Heading>
        <DevelopmentBadge status={phase.status} />
      </div>
      <p className="background-date"><ProjectPeriod period={phase.period} /></p>
      {phase.description && <p className="project-phase-description"><Text value={phase.description} /></p>}
    </li>)}
  </ol>;
}
