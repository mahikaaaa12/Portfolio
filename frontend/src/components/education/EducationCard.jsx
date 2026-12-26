import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import Reveal from '../Reveal';

export default function EducationCard({ entry, index = 0 }) {
  const durationText = entry.startYear
    ? `${entry.startYear} – ${entry.expectedGraduation}`
    : entry.expectedGraduation;

  return (
    <Reveal className="timeline-item" delay={index * 0.06}>
      <div className="timeline-marker" aria-hidden="true">
        <GraduationCap size={15} />
      </div>

      <article className="ui-card timeline-card education-card">
        <div className="timeline-card-top">
          <div className="timeline-meta-left">
            <span className="ui-badge timeline-status-badge">{entry.status}</span>
            <span className="timeline-duration">
              <Calendar size={13} aria-hidden="true" />
              {durationText}
            </span>
          </div>

          <div className="education-metric">
            <span className="education-metric-label">{entry.metricLabel}:</span>
            <strong className="education-metric-value">{entry.metricValue}</strong>
          </div>
        </div>

        <h3 className="timeline-title">{entry.degree}</h3>
        {entry.specialization && (
          <p className="education-specialization">{entry.specialization}</p>
        )}

        <p className="timeline-org">
          <span>{entry.institution}</span>
          {entry.location && (
            <span className="timeline-location">
              <MapPin size={13} aria-hidden="true" />
              {entry.location}
            </span>
          )}
        </p>

        <dl className="education-details-grid">
          <div className="education-detail-item">
            <dt>Start Year</dt>
            <dd>{entry.startYear || '—'}</dd>
          </div>
          <div className="education-detail-item">
            <dt>Expected Graduation</dt>
            <dd>{entry.expectedGraduation}</dd>
          </div>
          <div className="education-detail-item">
            <dt>{entry.metricLabel}</dt>
            <dd className="education-detail-accent">{entry.metricValue}</dd>
          </div>
        </dl>

        {entry.coursework?.length > 0 && (
          <div className="education-coursework">
            <span className="coursework-label">Relevant Coursework</span>
            <div className="project-tags">
              {entry.coursework.map((course) => (
                <span key={course}>{course}</span>
              ))}
            </div>
          </div>
        )}
      </article>
    </Reveal>
  );
}
