import { certifications } from '../../data/certifications';
import SectionHeading from '../SectionHeading';
import CertificationCard from './CertificationCard';

export default function CertificationsSection() {
  if (!certifications.length) return null;

  return (
    <section
      className="certifications section-shell section-surface-secondary"
      id="certifications"
    >
      <SectionHeading label="Credentials" title="CERTIFICATIONS" />

      <div className="cert-grid container grid-3">
        {certifications.map((cert, index) => (
          <CertificationCard key={cert.id} cert={cert} index={index} />
        ))}
      </div>
    </section>
  );
}
