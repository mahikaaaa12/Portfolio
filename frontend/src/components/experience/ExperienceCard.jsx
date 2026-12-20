import { Briefcase, Calendar, Check } from 'lucide-react';
import Reveal from '../Reveal';

export default function ExperienceCard({ entry, index = 0 }) {
  return (
    <Reveal className="timeline-item" delay={index * 0.06}>
      <div className="timeline-marker" aria-hidden="true">
        <Briefcase size={15} />
      </div>

      <article className="ui-card timeline-card experience-card">
        <div className="timeline-card-top">
          <span className="ui-badge timeline-status-badge">{entry.type}</span>
          <span className="timeline-duration">
            <Calendar size={13} aria-hidden="true" />
            {entry.duration}
          </span>
        </div>

        <h3 className="timeline-title">{entry.role}</h3>
        <p className="timeline-org">{entry.organization}</p>

        <p className="timeline-desc">{entry.description}</p>

        {entry.outcomes?.length > 0 && (
          <div className="experience-outcomes">
            <span className="coursework-label">Verified Outcomes</span>
            <ul className="outcomes-list">
              {entry.outcomes.map((outcome) => (
                <li key={outcome}>
                  <Check size={13} className="outcome-check" aria-hidden="true" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {entry.technologies?.length > 0 && (
          <div className="project-tags">
            {entry.technologies.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        )}
      </article>
    </Reveal>
  );
}
