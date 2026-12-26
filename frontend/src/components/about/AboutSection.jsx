import { aboutContent } from '../../data/about';
import Reveal from '../Reveal';

export default function AboutSection() {
  return (
    <section
      className="about-section section-shell section-surface-secondary"
      id="about"
    >
      <div className="about-editorial-layout container">
        {/* LEFT: Geometric Portrait Frame */}
        <Reveal className="about-portrait-col">
          <div className="about-portrait-frame">
            <img
              src="/Man.png"
              alt="Monochromatic hand-drawn geometric polygonal portrait"
              className="about-portrait-img"
              width={736}
              height={1104}
              decoding="async"
            />
            <span className="about-portrait-accent" aria-hidden="true" />
          </div>
        </Reveal>

        {/* RIGHT: Editorial Identifier, Heading & Overlapping Description */}
        <div className="about-editorial-col">
          <Reveal className="about-editorial-header">
            <span className="about-identifier">
              {aboutContent.sectionIdentifier}
            </span>
            <h2 className="about-editorial-title">
              {aboutContent.editorialHeading}
            </h2>
          </Reveal>

          <Reveal className="about-editorial-card" delay={0.06}>
            <div className="about-prose">
              <p className="about-lead">{aboutContent.lead}</p>
              {aboutContent.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="about-philosophy">
              <p>{aboutContent.philosophyPlaceholder}</p>
            </blockquote>

            <ul
              className="about-interests-row"
              aria-label="Professional interests"
            >
              {aboutContent.interests.map((interest) => (
                <li key={interest} className="about-interest-item">
                  {interest}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
