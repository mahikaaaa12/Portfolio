import { educationEntries } from '../../data/education';
import SectionHeading from '../SectionHeading';
import EducationCard from './EducationCard';

export default function EducationSection() {
  if (!educationEntries.length) return null;

  return (
    <section
      className="education-section section-shell section-surface-primary"
      id="education"
    >
      <SectionHeading label="Academic Background" title="EDUCATION" />

      <div className="timeline-list container">
        {educationEntries.map((entry, index) => (
          <EducationCard key={entry.id} entry={entry} index={index} />
        ))}
      </div>
    </section>
  );
}
