import { awards, education, experience, type Award } from "@/content/experience";
import { projects, type DevelopmentStatus, type Project } from "@/content/projects";
import { previousProjects } from "@/content/projects/previous";

type JourneyProject = {
  id: string;
  projectId: string;
  kind: "project";
  title: string;
  period: Project["period"];
  description: string;
  href?: string;
  trainingId?: string;
  projectType?: string;
  role?: string;
  status?: DevelopmentStatus;
};

const previous = Object.entries(previousProjects);
const projectEntries: JourneyProject[] = [
  ...previous.map(([id, project]): JourneyProject => ({
    id, projectId: id, kind: "project", title: project.name, period: project.period,
    description: project.summary, projectType: project.type, trainingId: project.trainingId,
  })),
  ...projects.flatMap<JourneyProject>(project => {
    const details = {
      projectId: project.slug,
      kind: "project" as const,
      description: project.journey?.summary ?? project.summary,
      role: project.journey?.role ?? project.role,
    };
    return project.phases?.map(phase => ({
      ...details,
      id: `${project.slug}-${phase.id}`,
      title: phase.journeyTitle,
      period: phase.period,
      description: phase.description ?? details.description,
      role: phase.trainingId ? details.role : undefined,
      href: `/projects/${project.slug}/#${phase.id}`,
      trainingId: phase.trainingId,
      status: phase.status,
    })) ?? [{
      ...details, id: project.slug, title: project.name, period: project.period,
      href: `/projects/${project.slug}/`, trainingId: project.trainingId,
    }];
  }),
];

export function findAwardProject(id: string) {
  return previous.find(([key]) => key === id)?.[1] ?? projects.find(project => project.slug === id);
}

const trainings = new Set(education.filter(record => record.type === "training").map(record => record.id));
const byStart = (a: { period: Project["period"] }, b: { period: Project["period"] }) =>
  a.period.start.localeCompare(b.period.start);

const datedEntries = [
  ...education.map(record => ({ ...record, kind: record.type })),
  ...experience.map(record => ({ ...record, kind: "internship" as const, title: record.company })),
  ...projectEntries.filter(entry => !entry.trainingId || !trainings.has(entry.trainingId)),
].sort(byStart);

type JourneyAward = Award & { kind: "award" };
export type JourneyEntry = (typeof datedEntries)[number] | JourneyAward;

function awardsFor(projectIds: string[]): JourneyAward[] {
  return awards.filter(award => projectIds.includes(award.relatedProjectId))
    .map(award => ({ ...award, kind: "award" }));
}

export const journey = datedEntries.map(entry => {
  let children: JourneyEntry[] = [];
  if (entry.kind === "training") {
    const trainingProjects = projectEntries.filter(project => project.trainingId === entry.id).sort(byStart);
    children = [...trainingProjects, ...awardsFor(trainingProjects.map(project => project.projectId))];
  } else if (entry.kind === "project" && !projectEntries.some(project =>
    project.projectId === entry.projectId && project.trainingId && trainings.has(project.trainingId))) {
    children = awardsFor([entry.projectId]);
  }
  return { entry, children };
});
