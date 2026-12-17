import { Trophy } from "lucide-react";
import { Text } from "@/components/locale";
import { ProjectPeriod } from "@/components/presentation";
import { awards, education, experience, type Award } from "@/content/experience";
import { findAwardProject } from "@/content/journey";

export function ExperienceList() {
  return <ul className="background-list">
    {experience.map(({ id, company, role, period, responsibilities }) => <li key={id}>
      <p className="background-title"><strong lang="ko">{company}</strong><span><Text value={role} /></span></p>
      <p className="background-date"><ProjectPeriod period={period} /></p>
      <ul className="background-responsibilities">
        {responsibilities.map(text => <li key={text}><Text value={text} /></li>)}
      </ul>
    </li>)}
  </ul>;
}

export function EducationList({ type }: { type: "education" | "training" }) {
  return <ul className="background-list">
    {education.filter(record => record.type === type).map(({ id, period, title, program, status, description }) => <li key={id}>
      <p className="background-title"><strong><Text value={title} /></strong>{program && <span><Text value={program} /></span>}</p>
      <p className="background-detail"><span className="background-date"><ProjectPeriod period={period} /></span>{status && <span><Text value={status} /></span>}</p>
      {description && <p className="background-detail"><Text value={description} /></p>}
    </li>)}
  </ul>;
}

export function AwardDetails({ award }: { award: Award }) {
  const project = findAwardProject(award.relatedProjectId);
  return <>
    {project && <dl className="award-details">
      <div><dt><Text value="수상 프로젝트" /></dt><dd>{project.name}</dd></div>
      <div><dt><Text value="프로젝트 진행 기간" /></dt><dd className="background-date"><ProjectPeriod period={project.period} /></dd></div>
    </dl>}
    <p className="background-detail"><Text value={award.context} /></p>
  </>;
}

export function AwardsList() {
  return <ul className="background-list">
    {awards.map(award => <li key={award.id}>
      <p className="background-title award-title"><Trophy size={17} aria-hidden="true" /><strong><Text value={award.title} /></strong></p>
      <AwardDetails award={award} />
    </li>)}
  </ul>;
}
