import { projects } from "@/content/projects";
import { otherProjects } from "@/content/projects/other";

const other = Object.entries(otherProjects);

export function otherProjectAnchor(id: string) {
  return `project-${id}`;
}

export function findAwardProject(id: string) {
  const related = other.find(([key]) => key === id)?.[1];
  if (related) return { name: related.name, href: `#${otherProjectAnchor(id)}` };
  const featured = projects.find(project => project.slug === id);
  if (featured) return { name: featured.name, href: `/projects/${featured.slug}/` };
}

export function projectsForTraining(trainingId: string) {
  return [
    ...projects
      .filter(project => project.trainingId === trainingId || project.phases?.some(phase => phase.trainingId === trainingId))
      .sort((a, b) => a.period.start.localeCompare(b.period.start))
      .map(project => ({ name: project.name, href: `/projects/${project.slug}/` })),
    ...other
      .filter(([, project]) => project.trainingId === trainingId)
      .map(([id, project]) => ({ name: project.name, href: `#${otherProjectAnchor(id)}` })),
  ];
}
