import { Text } from "@/components/locale";
import { ProjectPeriod, Tags } from "@/components/presentation";
import { previousProjects } from "@/content/projects/previous";

export function PreviousProjectList() {
  return <ul className="previous-project-list">
    {Object.entries(previousProjects).map(([id, project]) => <li className="previous-project" key={id}>
      <div className="previous-project-heading">
        <p className="background-title"><strong>{project.name}</strong><span><Text value={project.korean} /></span></p>
        <p className="background-date"><ProjectPeriod period={project.period} /></p>
        <p className="background-detail"><Text value={project.type} /></p>
      </div>
      <div className="previous-project-copy">
        <p><Text value={project.summary} /></p>
        <Tags items={project.stack} />
      </div>
    </li>)}
  </ul>;
}
