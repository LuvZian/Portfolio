import { awards, education, experience } from "@/content/experience";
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
  role?: string;
  status?: DevelopmentStatus;
};

const previous = Object.entries(previousProjects);
const projectEntries: JourneyProject[] = [
  ...previous.map(([id, project]): JourneyProject => ({
    id, projectId: id, kind: "project", title: project.name, period: project.period,
    description: project.journeySummary, trainingId: project.trainingId,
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
      title: phase.trainingId ? project.name : phase.journeyTitle,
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
  ...experience.map(record => ({ ...record, kind: record.type, title: record.company })),
  ...projectEntries.filter(entry => !entry.trainingId || !trainings.has(entry.trainingId)),
];

export type JourneyEntry = (typeof datedEntries)[number];

function projectAwards(project: JourneyProject) {
  const versions = projectEntries.filter(entry => entry.projectId === project.projectId);
  const primary = versions.find(entry => entry.trainingId && trainings.has(entry.trainingId)) ?? versions[0];
  return primary === project ? awards.filter(award => award.relatedProjectId === project.projectId) : [];
}

function archiveEntry(entry: JourneyEntry) {
  const relatedProjects = entry.kind === "training"
    ? projectEntries.filter(project => project.trainingId === entry.id)
      .sort(byStart)
      .map(project => ({ project, awards: projectAwards(project) }))
    : [];
  return {
    entry,
    relatedProjects,
    awards: entry.kind === "project" ? projectAwards(entry) : [],
  };
}

type ArchiveGroup = { label: string; year: string; entries: ReturnType<typeof archiveEntry>[] };
const groups = new Map<string, ArchiveGroup>();
for (const entry of [...datedEntries].sort((a, b) => byStart(b, a))) {
  const startYear = entry.period.start.slice(0, 4);
  const endYear = entry.period.end?.slice(0, 4) ?? startYear;
  const year = entry.kind === "internship" ? endYear : startYear;
  const label = entry.kind === "education" && endYear !== startYear ? `${startYear}–${endYear.slice(2)}` : year;
  const group = groups.get(label) ?? { label, year, entries: [] };
  group.entries.push(archiveEntry(entry));
  groups.set(label, group);
}

export const archiveYears = [...groups.values()].sort((a, b) => b.year.localeCompare(a.year));
