import { awards, education, experience, type Award } from "@/content/experience";
import { projects } from "@/content/projects";
import { previousProjects } from "@/content/projects/previous";

const previousEntries = Object.entries(previousProjects).map(([id, project]) => ({
  id, kind: "project" as const, title: project.name, period: project.period,
  description: project.journeySummary, projectType: project.type, href: null, ongoing: false,
}));

const featuredEntries = projects.map(project => ({
  id: project.slug, kind: "project" as const, title: project.name, period: project.period,
  description: project.journey?.summary ?? project.summary, role: project.journey?.role ?? project.role,
  href: `/projects/${project.slug}/`, ongoing: !project.period.end,
}));

const projectEntries = [...previousEntries, ...featuredEntries];

export function findJourneyProject(id: string) {
  return projectEntries.find(project => project.id === id);
}

const datedEntries = [
  ...education.map(record => ({ ...record, kind: record.type })),
  ...experience.map(record => ({ ...record, kind: "internship" as const, title: record.company })),
  ...projectEntries,
].sort((a, b) => a.period.start.localeCompare(b.period.start));

type JourneyEntry = (typeof datedEntries)[number] | (Award & { kind: "award" });

export const journey = datedEntries.flatMap<JourneyEntry>(entry => entry.kind === "project" ? [
  entry,
  ...awards.filter(award => award.relatedProjectId === entry.id).map(award => ({ ...award, kind: "award" as const })),
] : [entry]);
