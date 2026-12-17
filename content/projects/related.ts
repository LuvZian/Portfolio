import { projects } from "@/content/projects";
import { previousProjects } from "@/content/projects/previous";

const previous = Object.entries(previousProjects);

export function findAwardProject(id: string) {
  return previous.find(([key]) => key === id)?.[1] ?? projects.find(project => project.slug === id);
}

export function projectsForTraining(trainingId: string) {
  return [
    ...projects
      .filter(project => project.trainingId === trainingId || project.phases?.some(phase => phase.trainingId === trainingId))
      .sort((a, b) => a.period.start.localeCompare(b.period.start))
      .map(project => ({ name: project.name, href: `/projects/${project.slug}/` })),
    ...previous
      .filter(([, project]) => project.trainingId === trainingId)
      .map(([, project]) => ({ name: project.name, href: null })),
  ];
}
