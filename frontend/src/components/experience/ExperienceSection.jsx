import { experienceEntries } from '../../data/experience';
import SectionHeading from '../SectionHeading';
import ExperienceCard from './ExperienceCard';

export default function ExperienceSection() {
  if (!experienceEntries || experienceEntries.length === 0) return null;

  return (
    <section
      className="experience-section section-shell section-surface-secondary"
      id="experience"
    >
      <SectionHeading
        label="Practical Engineering"
        title="TECHNICAL INVOLVEMENT"
      />

      <div className="timeline-list container">
        {experienceEntries.map((entry, index) => (
          <ExperienceCard key={entry.id} entry={entry} index={index} />
        ))}
      </div>
    </section>
  );
}
