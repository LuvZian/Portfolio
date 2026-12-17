import { CodeXml, Compass, Database, Layers3, PanelTop, Server, Terminal } from "lucide-react";
import { ActionLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { Labelled, LocaleMetadata, Text } from "@/components/locale";
import { AwardsList, EducationList, ExperienceList } from "@/components/experience";
import { PreviousProjectList } from "@/components/previous-projects";
import { AboutArtwork } from "@/components/workspace-art";
import { HeroScene, Reveal } from "@/components/motion";
import { ContactDirectory, SectionHeading, Showcase, Tags } from "@/components/presentation";
import { about, stack, strengths } from "@/lib/profile";
import { projects } from "@/content/projects";
import { pageMetadata, site } from "@/lib/site";

const title = `${site.title} | 김선아 · 풀스택 개발자`;
export const metadata = pageMetadata(title, site.description, "/");

export default function Home() {
  const strengthIcons = [Compass, PanelTop, Terminal];
  const stackIcons = [Server, CodeXml, Database, Layers3];
  return (
    <main id="main" className="home-page">
      <LocaleMetadata title={title} description={site.description} />
      <HeroScene>
        <h1 id="hero-name" lang="en">{site.title}</h1>
        <p className="hero-identity"><Text value="김선아" /> <span aria-hidden="true">/</span> LuvZian</p>
        <p className="hero-role"><Text value="풀스택 개발자" /></p>
        <p className="hero-motto"><Text value={site.motto} /></p>
        <p className="hero-tagline"><Text value={site.tagline} /></p>
        <div className="hero-actions">
          <ActionLink href="#archive" variant="primary" arrow="right"><Text value="프로젝트 보기" /></ActionLink>
          <ResumeLink />
          <GitHubLink href={site.github} variant="secondary" />
        </div>
      </HeroScene>

      <section className="shell section about-section" id="about" aria-labelledby="about-title">
        <div className="about-grid">
          <Reveal className="about-art"><AboutArtwork /></Reveal>
          <Reveal className="about-copy">
            <h2 id="about-title" className="display-title"><Text value="자기소개" /></h2>
            <p><Text value={about[0]} /></p><p><Text value={about[1]} /></p>
          </Reveal>
        </div>
        <div className="strengths">
          {strengths.map(({ name, description }, index) => {
            const Icon = strengthIcons[index];
            return <Reveal className="strength" key={name} delay={index * 0.06}>
              <span className="section-icon"><Icon size={20} aria-hidden="true" /></span><h3><Text value={name} /></h3><p><Text value={description} /></p>
            </Reveal>;
          })}
        </div>
      </section>

      <Labelled className="shell section" id="stack" label="Tech Stack">
        <Reveal><SectionHeading title="Tech Stack" /></Reveal>
        <div className="stack-panel">
          {stack.map(({ name, items }, index) => {
            const Icon = stackIcons[index];
            return <Reveal className="stack-row" key={name} delay={index * 0.055}>
              <h3><span className="section-icon"><Icon size={18} aria-hidden="true" /></span><Text value={name} /></h3>
              <Tags items={items} />
            </Reveal>;
          })}
        </div>
      </Labelled>

      <Labelled className="archive-section" id="archive" label="프로젝트">
        <div className="shell section">
          <Reveal className="section-top">
            <SectionHeading title="대표 프로젝트" />
            <ActionLink href="/projects/" arrow="right"><Text value="전체 프로젝트" /></ActionLink>
          </Reveal>
          <div className="showcase-list">
            {projects.slice(0, 2).map((project, index) => <Reveal className="showcase-reveal" key={project.slug} delay={index * 0.06}><Showcase project={project} /></Reveal>)}
          </div>
          <section className="previous-projects" aria-labelledby="previous-projects-heading">
            <Reveal delay={0.06}>
              <h3 id="previous-projects-heading" className="background-heading"><Text value="이전 프로젝트" /></h3>
              <PreviousProjectList />
            </Reveal>
          </section>
        </div>
      </Labelled>

      <Labelled className="shell section" id="experience" label="경험 및 성과">
        <span id="journey" className="section-anchor" aria-hidden="true" />
        <Reveal><SectionHeading title="경험 및 성과" /></Reveal>
        <div className="background-grid">
          <div className="background-primary">
            <section aria-labelledby="experience-heading">
              <Reveal>
                <h3 id="experience-heading" className="background-heading"><Text value="경험" /></h3>
                <ExperienceList />
              </Reveal>
            </section>
            <section aria-labelledby="education-heading">
              <Reveal delay={0.05}>
                <h3 id="education-heading" className="background-heading"><Text value="학력" /></h3>
                <EducationList />
              </Reveal>
            </section>
          </div>
          <section aria-labelledby="awards-heading">
            <Reveal delay={0.1}>
              <h3 id="awards-heading" className="background-heading"><Text value="수상" /></h3>
              <AwardsList />
            </Reveal>
          </section>
        </div>
      </Labelled>

      <Labelled className="contact-section" id="contact" label="Contact">
        <div className="shell section contact-layout">
          <Reveal className="contact-intro">
            <SectionHeading title="연락처" />
            <p className="contact-lead"><Text value="함께 만들어 나가고 싶습니다." /></p>
            <p className="contact-message"><Text value="프로젝트와 새로운 협업에 관한 이야기를 환영합니다." /></p>
            <p className="contact-identity"><strong><Text value="김선아" /></strong><span><Text value="풀스택 개발자" /></span></p>
          </Reveal>
          <Reveal><ContactDirectory /></Reveal>
        </div>
      </Labelled>
    </main>
  );
}
