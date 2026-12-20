import {
  ArrowRight,
  Brain,
  Briefcase,
  Database,
  GraduationCap,
  Layers,
  MapPin,
  Server,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { aboutContent } from '../../data/about';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';
import AboutHighlights from './AboutHighlights';

const FACT_ICONS = {
  mapPin: MapPin,
  graduationCap: GraduationCap,
  star: Star,
  briefcase: Briefcase,
};

const FOCUS_ICONS = {
  brain: Brain,
  database: Database,
  server: Server,
  layers: Layers,
};

export default function AboutSection() {
  return (
    <section
      className="about-section section-shell section-surface-secondary"
      id="about"
    >
      <SectionHeading label={aboutContent.label} title={aboutContent.title} />

      <div className="about-layout container">
        {/* LEFT: Narrative, Quick Facts & Focus Pillars */}
        <div className="about-narrative">
          <Reveal className="about-prose">
            <p className="about-lead">{aboutContent.lead}</p>
            {aboutContent.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </Reveal>

          <Reveal className="about-facts-strip" delay={0.08}>
            {aboutContent.quickFacts.map((fact) => {
              const FactIcon = FACT_ICONS[fact.icon] || Star;
              return (
                <div key={fact.id} className="about-fact-item">
                  <FactIcon
                    size={15}
                    className="about-fact-icon"
                    aria-hidden="true"
                  />
                  <div className="about-fact-copy">
                    <span className="about-fact-label">{fact.label}</span>
                    <span className="about-fact-value">{fact.value}</span>
                  </div>
                </div>
              );
            })}
          </Reveal>

          <Reveal className="about-pillars-wrap" delay={0.12}>
            <h3 className="about-subhead">Engineering Focus</h3>
            <div className="about-pillars grid-2">
              {aboutContent.focusAreas.map((area) => {
                const AreaIcon = FOCUS_ICONS[area.icon] || Brain;
                return (
                  <div key={area.id} className="ui-card about-pillar-card">
                    <div className="about-pillar-head">
                      <span className="about-pillar-icon" aria-hidden="true">
                        <AreaIcon size={16} />
                      </span>
                      <h4>{area.title}</h4>
                    </div>
                    <p>{area.description}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <Link to="/projects" className="about-projects-cta">
              Explore projects in detail
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        {/* RIGHT: Verified Highlights */}
        <aside className="about-sidebar">
          <AboutHighlights highlights={aboutContent.highlights} />
        </aside>
      </div>
    </section>
  );
}
