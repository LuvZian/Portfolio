import { CodeXml, Compass, Database, Layers3, PanelTop, Server, Terminal } from "lucide-react";
import { ActionLink, GitHubLink, ResumeLink } from "@/components/ui-links";
import { JournalCard } from "@/components/journal/list";
import { journalEntries } from "@/lib/content/journal";
import { Activity } from "@/components/activity";
import { CatMascot } from "@/components/workspace-art";
import { JournalEmpty } from "@/components/journal/empty";
import { HeroScene, Reveal } from "@/components/motion";
import { ContactLinks, SectionHeading, Showcase, Tags } from "@/components/presentation";
import { about, journey, stack, strengths } from "@/lib/profile";
import { projects } from "@/content/projects";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata("ZIAN — The Midnight Archive | 김선아 Full-Stack Developer Portfolio", site.description, "/");

export default function Home() {
  const strengthIcons = [Compass, PanelTop, Terminal];
  const stackIcons = [Server, CodeXml, Database, Layers3];
  const latestNotes = journalEntries().slice(0, 3);
  return (
    <main id="main" className="home-page">
      <div className="hero-surface">
        <HeroScene>
          <p className="eyebrow ornament hero-studio" lang="en">The Midnight Archive</p>
          <h1 id="hero-name" lang="en">Zian’s Cozy <em>Archive</em></h1>
          <p className="hero-identity">김선아 <span aria-hidden="true">/</span> LuvZian</p>
          <p className="hero-role">Full-Stack Developer</p>
          <p className="hero-motto" lang="en">{site.motto}</p>
          <p className="hero-tagline" lang="en">{site.tagline}</p>
          <div className="hero-actions">
            <ActionLink href="#archive" variant="primary" arrow="right">Explore Projects</ActionLink>
            <ResumeLink />
            <GitHubLink href={site.github} variant="secondary" />
          </div>
        </HeroScene>
      </div>

      <section className="shell section about-section" id="about" aria-labelledby="about-title">
        <div className="about-grid">
          <Reveal className="about-title">
            <h2 id="about-title" className="display-title">About Me</h2>
            <CatMascot />
          </Reveal>
          <Reveal className="about-copy">
            <p>{about[0]}</p><p>{about[1]}</p>
          </Reveal>
        </div>
        <div className="strengths">
          {strengths.map(({ name, description }, index) => {
            const Icon = strengthIcons[index];
            return <Reveal className="strength" key={name} delay={index * 0.06}>
              <span className="section-icon"><Icon size={20} aria-hidden="true" /></span><h3>{name}</h3><p>{description}</p>
            </Reveal>;
          })}
        </div>
      </section>

      <section className="archive-section" id="archive" aria-label="Project Archive">
        <div className="shell section">
          <Reveal className="section-top">
            <SectionHeading title="Project Archive" />
            <ActionLink href="/projects/" arrow="right">All Projects</ActionLink>
          </Reveal>
          <div className="showcase-list">
            {projects.slice(0, 2).map((project, index) => <Reveal className="showcase-reveal" key={project.slug} delay={index * 0.06}><Showcase project={project} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="shell section" id="stack" aria-label="Tech Stack">
        <Reveal><SectionHeading label="DEVELOPER TOOLKIT" title="Tech Stack" /></Reveal>
        <div className="stack-panel">
          {stack.map(({ name, items }, index) => {
            const Icon = stackIcons[index];
            return <Reveal className="stack-row" key={name} delay={index * 0.055}>
              <h3><span className="section-icon"><Icon size={18} aria-hidden="true" /></span>{name}</h3>
              <Tags items={items} />
            </Reveal>;
          })}
        </div>
      </section>

      <section className="section activity-section" id="activity" aria-label="GitHub Activity">
        <div className="shell">
          <Reveal><SectionHeading title="GitHub Activity" /></Reveal>
          <Reveal><Activity /></Reveal>
        </div>
      </section>

      <section className="shell section journal-section" id="latest-notes" aria-label="Dev Journal">
        <Reveal className="section-top">
          <SectionHeading title="Dev Journal" />
          <ActionLink href="/journal/" arrow="right">View All Notes</ActionLink>
        </Reveal>
        <Reveal>
          {latestNotes.length ? <div className="journal-list">{latestNotes.map(entry => <JournalCard key={entry.slug} entry={entry} />)}</div> :
            <JournalEmpty />}
        </Reveal>
      </section>

      <section className="shell section" id="journey" aria-label="Journey">
        <div className="journey-grid">
          <Reveal><SectionHeading label="EDUCATION & EXPERIENCE" title="Journey" /></Reveal>
          <Reveal>
            <ol className="timeline">
              {journey.map(({ date, title, text, slug }) => <li key={title}>
                <span className="timeline-date">{date}</span>
                <div><h3>{slug ? <ActionLink href={`/projects/${slug}/`} arrow="right">{title}</ActionLink> : title}</h3><p>{text}</p></div>
              </li>)}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" id="contact" aria-label="Contact">
        <div className="shell section contact-layout">
          <Reveal><SectionHeading title="Resume & Links" /></Reveal>
          <Reveal><ContactLinks /></Reveal>
        </div>
      </section>
    </main>
  );
}
