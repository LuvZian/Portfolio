import { Trophy } from "lucide-react";
import { Text } from "@/components/locale";
import { ProjectPeriod } from "@/components/presentation";
import { awards, education, experience } from "@/content/experience";
import { previousProjects } from "@/content/projects/previous";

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

export function EducationList() {
  return <ul className="background-list">
    {education.map(({ date, title, text }) => <li key={title}>
      <p className="background-title"><strong><Text value={title} /></strong></p>
      <p className="background-detail"><span className="background-date"><Text value={date} /></span><span><Text value={text} /></span></p>
    </li>)}
  </ul>;
}

export function AwardsList() {
  return <ul className="background-list">
    {awards.map(({ id, title, project, context }) => {
      const { name, period } = previousProjects[project];
      return <li key={id}>
        <p className="background-title award-title"><Trophy size={17} aria-hidden="true" /><strong><Text value={title} /></strong></p>
        <dl className="award-details">
          <div><dt><Text value="수상 프로젝트" /></dt><dd>{name}</dd></div>
          <div><dt><Text value="프로젝트 진행 기간" /></dt><dd className="background-date"><ProjectPeriod period={period} /></dd></div>
        </dl>
        <p className="background-detail"><Text value={context} /></p>
      </li>;
    })}
  </ul>;
}
