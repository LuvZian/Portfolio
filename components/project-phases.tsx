import { Text } from "@/components/locale";
import { DevelopmentBadge, ProjectPeriod } from "@/components/presentation";
import type { ProjectPhase } from "@/content/projects";

export function ProjectPhases({ phases, anchored = false }: { phases: readonly ProjectPhase[]; anchored?: boolean }) {
  const Heading = anchored ? "h3" : "h4";
  return <ol className="project-phases">
    {phases.map((phase, index) => <li key={phase.id}>
      <Heading className="project-phase-heading" id={anchored ? phase.id : undefined} tabIndex={anchored ? -1 : undefined}>
        <span className="project-phase-number" lang="en">Phase {String(index + 1).padStart(2, "0")}</span>
        <Text value={phase.title} />
      </Heading>
      <div className="project-phase-meta">
        <p className="background-date"><ProjectPeriod period={phase.period} /></p>
        <DevelopmentBadge status={phase.status} />
      </div>
      {phase.description && <p className="project-phase-description"><Text value={phase.description} /></p>}
    </li>)}
  </ol>;
}
