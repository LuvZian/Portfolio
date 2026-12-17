import { BookOpen, BriefcaseBusiness, GraduationCap, Trophy } from "lucide-react";
import { AwardsList, EducationList, ExperienceList } from "@/components/experience";
import { Text } from "@/components/locale";
import { Reveal } from "@/components/motion";

const groups = [
  { id: "work", title: "인턴 및 실무 경험", Icon: BriefcaseBusiness, content: <ExperienceList compact /> },
  { id: "education", title: "학력", Icon: GraduationCap, content: <EducationList type="education" compact /> },
  { id: "training", title: "교육 과정", Icon: BookOpen, content: <EducationList type="training" compact /> },
  { id: "awards", title: "수상 이력", Icon: Trophy, content: <AwardsList compact /> },
];

export function ExperienceGroups() {
  return <div className="experience-grid">
    {groups.map(({ id, title, Icon, content }) => <section className="experience-group" key={id} aria-labelledby={`experience-${id}`}>
      <Reveal>
        <h3 id={`experience-${id}`} className="background-heading experience-group-heading">
          <Icon size={17} aria-hidden="true" />
          <Text value={title} />
        </h3>
        {content}
      </Reveal>
    </section>)}
  </div>;
}
