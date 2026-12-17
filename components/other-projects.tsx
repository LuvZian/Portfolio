import { AwardLabel } from "@/components/award-label";
import { Text } from "@/components/locale";
import { ProjectMeta, Tags } from "@/components/presentation";
import { awards } from "@/content/experience";
import { otherProjects } from "@/content/projects/other";
import { otherProjectAnchor } from "@/content/projects/related";

const entries = Object.entries(otherProjects).sort(([, a], [, b]) => b.period.start.localeCompare(a.period.start));

export function OtherProjectList({ as: Heading = "h3", variant = "showcase" }: { as?: "h3" | "h4"; variant?: "showcase" | "resume" } = {}) {
  return <ul className="other-project-list">
    {entries.map(([id, project]) => <li className="other-project" key={id} id={otherProjectAnchor(id)} tabIndex={-1}>
      <Heading className="other-project-title">
        {project.name}<span className="other-project-alias"><Text value={project.korean} /></span>
      </Heading>
      <p className="other-project-summary"><Text value={project.summary} /></p>
      <ProjectMeta project={project} compact={variant !== "resume"} />
      {awards.filter(award => award.relatedProjectId === id).map(award => <p className="other-project-award" key={award.id}>
        <AwardLabel award={award} icon />
      </p>)}
      <Tags items={project.stack} />
    </li>)}
  </ul>;
}
