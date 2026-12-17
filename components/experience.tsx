import { ArrowRight } from "lucide-react";
import { Text } from "@/components/locale";
import { AwardLabel, AwardYear } from "@/components/award-label";
import { ProjectPeriod } from "@/components/presentation";
import { awards, education, experience, type Award } from "@/content/experience";
import { findAwardProject, projectsForTraining } from "@/content/projects/related";

export function ExperienceList({ compact = false }: { compact?: boolean } = {}) {
  return <ul className="background-list">
    {experience.map(({ id, company, role, period, responsibilities }) => <li key={id}>
      <p className="background-title"><strong><Text value={company} /></strong><span><Text value={role} /></span></p>
      {compact
        ? <p className="background-detail"><span className="background-date"><ProjectPeriod period={period} /></span></p>
        : <p className="background-date"><ProjectPeriod period={period} /></p>}
      {!compact && <ul className="background-responsibilities">
        {responsibilities.map(text => <li key={text}><Text value={text} /></li>)}
      </ul>}
    </li>)}
  </ul>;
}

function ProjectReference({ name, href }: { name: string; href: string }) {
  return <a href={href} className="text-link">{name}<ArrowRight size={13} aria-hidden="true" /></a>;
}

function TrainingProjects({ trainingId }: { trainingId: string }) {
  const related = projectsForTraining(trainingId);
  if (!related.length) return null;
  // Use document navigation so Back restores the homepage when opened from #experience.
  return <div className="training-projects">
    <p><Text value="관련 프로젝트" /></p>
    <ul>
      {related.map(({ name, href }) => <li key={name}>
        <ProjectReference name={name} href={href} />
      </li>)}
    </ul>
  </div>;
}

export function EducationList({ type, compact = false }: { type: "education" | "training"; compact?: boolean }) {
  const records = education.filter(record => record.type === type);
  if (type === "training") records.sort((a, b) => b.period.start.localeCompare(a.period.start));

  return <ul className="background-list">
    {records.map(({ id, period, title, program, status, description }) => <li key={id}>
      <p className="background-title"><strong><Text value={title} /></strong>{program && <span><Text value={program} /></span>}</p>
      <p className="background-detail"><span className="background-date"><ProjectPeriod period={period} /></span>{status && <span><Text value={status} /></span>}</p>
      {!compact && description && <p className="background-detail"><Text value={description} /></p>}
      {compact && type === "training" && <TrainingProjects trainingId={id} />}
    </li>)}
  </ul>;
}

function AwardDetails({ award }: { award: Award }) {
  const project = findAwardProject(award.relatedProjectId);
  return <>
    <p className="award-year"><AwardYear year={award.year} /></p>
    {project && <dl className="award-details">
      <div><dt><Text value="수상 프로젝트" /> ·</dt><dd><ProjectReference {...project} /></dd></div>
    </dl>}
  </>;
}

export function AwardsList({ compact = false }: { compact?: boolean } = {}) {
  return <ul className="background-list">
    {awards.map(award => <li key={award.id}>
      <p className="background-title"><AwardLabel award={award} icon={!compact} /></p>
      <AwardDetails award={award} />
    </li>)}
  </ul>;
}
