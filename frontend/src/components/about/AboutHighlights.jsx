import { ArrowRight, Award, Code2, GraduationCap, Trophy } from 'lucide-react';
import Reveal from '../Reveal';

const HIGHLIGHT_ICONS = {
  graduationCap: GraduationCap,
  code: Code2,
  award: Award,
  trophy: Trophy,
};

export default function AboutHighlights({ highlights }) {
  const handleAnchorClick = (event, href) => {
    if (!href.startsWith('#')) return;
    event.preventDefault();
    const target = document.getElementById(href.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="about-highlights" aria-label="Academic, coding, certification, and hackathon highlights">
      {highlights.map((item, index) => {
        const Icon = HIGHLIGHT_ICONS[item.icon] || Award;
        return (
          <Reveal
            key={item.id}
            className="ui-card about-highlight-card"
            delay={0.05 + index * 0.05}
          >
            <div className="about-highlight-top">
              <div className={`about-highlight-icon about-highlight-icon--${item.tone}`}>
                <Icon size={18} aria-hidden="true" />
              </div>
              <div className="about-highlight-meta">
                <span className="about-highlight-cat">{item.category}</span>
                <span className={`ui-badge about-metric-badge about-metric-badge--${item.tone}`}>
                  {item.metric}
                </span>
              </div>
            </div>

            <h3>{item.title}</h3>
            <p>{item.summary}</p>

            {item.actionHref && (
              <a
                href={item.actionHref}
                className="about-highlight-link"
                onClick={(e) => handleAnchorClick(e, item.actionHref)}
              >
                <span>{item.actionLabel}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </a>
            )}
          </Reveal>
        );
      })}
    </div>
  );
}
