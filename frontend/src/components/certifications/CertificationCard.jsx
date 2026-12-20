import {
  Braces,
  Calendar,
  Cloud,
  Code2,
  Cpu,
  ExternalLink,
  Network,
  Terminal,
} from 'lucide-react';
import Reveal from '../Reveal';

const CERT_ICONS = {
  cloud: Cloud,
  network: Network,
  code: Code2,
  braces: Braces,
  terminal: Terminal,
  cpu: Cpu,
};

export default function CertificationCard({ cert, index = 0 }) {
  const CertIcon = CERT_ICONS[cert.icon] || Code2;
  const hasValidUrl =
    cert.certificateUrl &&
    (cert.certificateUrl.startsWith('http://') ||
      cert.certificateUrl.startsWith('https://'));

  return (
    <Reveal className="ui-card cert-card" delay={index * 0.05}>
      <div className={`cert-logo ${cert.logoClass}`} aria-hidden="true">
        <CertIcon size={20} />
      </div>

      <div className="cert-body">
        <span className="cert-issuer">{cert.issuer}</span>
        <h3>{cert.title}</h3>
        <p>{cert.description}</p>

        <div className="cert-footer">
          <span className="cert-year">
            <Calendar size={11} aria-hidden="true" />
            {cert.year}
          </span>

          {hasValidUrl && (
            <a
              href={cert.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cert-link"
              aria-label={`View ${cert.title} certificate from ${cert.issuer}`}
            >
              <span>View Credential</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}
