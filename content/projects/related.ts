import { projects } from "@/content/projects";
import { otherProjects } from "@/content/projects/other";

const other = Object.values(otherProjects);

export function findAwardProject(id: string) {
  return Object.hasOwn(otherProjects, id) ? otherProjects[id] : projects.find(project => project.slug === id);
}

export function projectsForTraining(trainingId: string) {
  return [
    ...projects
      .filter(project => project.trainingId === trainingId || project.phases?.some(phase => phase.trainingId === trainingId))
      .sort((a, b) => a.period.start.localeCompare(b.period.start))
      .map(project => ({ name: project.name, href: `/projects/${project.slug}/` })),
    ...other
      .filter(project => project.trainingId === trainingId)
      .map(project => ({ name: project.name, href: null })),
  ];
}
