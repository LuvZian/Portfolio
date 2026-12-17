import { CodeXml, Compass, Database, Layers3, PanelTop, Server, Terminal } from "lucide-react";
import { ActionLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { Labelled, LocaleMetadata, Text } from "@/components/locale";
import { Activity } from "@/components/activity";
import { AboutArtwork } from "@/components/workspace-art";
import { HeroScene, Reveal } from "@/components/motion";
import { ContactDirectory, ProjectPeriod, SectionHeading, Showcase, Tags } from "@/components/presentation";
import { about, journey, stack, strengths } from "@/lib/profile";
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

      <Labelled className="archive-section" id="archive" label="Project Archive">
        <div className="shell section">
          <Reveal className="section-top">
            <SectionHeading title="Project Archive" />
            <ActionLink href="/projects/" arrow="right"><Text value="전체 프로젝트" /></ActionLink>
          </Reveal>
          <div className="showcase-list">
            {projects.slice(0, 2).map((project, index) => <Reveal className="showcase-reveal" key={project.slug} delay={index * 0.06}><Showcase project={project} /></Reveal>)}
          </div>
        </div>
      </Labelled>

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

      <Labelled className="section activity-section" id="activity" label="GitHub Activity">
        <div className="shell">
          <Reveal><SectionHeading title="GitHub Activity" /></Reveal>
          <Reveal><Activity /></Reveal>
        </div>
      </Labelled>

      <Labelled className="shell section" id="journey" label="Journey">
        <div className="journey-grid">
          <Reveal><SectionHeading title="Journey" /></Reveal>
          <Reveal>
            <ol className="timeline">
              {journey.map(({ date, title, text, slug }) => {
                const project = projects.find(item => item.slug === slug);
                return <li key={title}>
                  <span className="timeline-date">{project ? <ProjectPeriod period={project.period} /> : date && <Text value={date} />}</span>
                  <div><h3>{slug ? <ActionLink href={`/projects/${slug}/`} arrow="right"><Text value={title} /></ActionLink> : <Text value={title} />}</h3><p><Text value={text} /></p></div>
                </li>;
              })}
            </ol>
          </Reveal>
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
