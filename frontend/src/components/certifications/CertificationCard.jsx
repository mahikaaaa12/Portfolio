import { memo, useState } from 'react';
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
import { resolveCertificateUrl } from './certPreview';

const CERT_ICONS = {
  cloud: Cloud,
  network: Network,
  code: Code2,
  braces: Braces,
  terminal: Terminal,
  cpu: Cpu,
};

/**
 * Individual certificate card along the Blackwhip-connected horizontal scroll
 * track, featuring a numbered attachment badge, readable certificate preview,
 * issuer, title, completion date, and verification link.
 */
function CertificationCard({
  cert,
  index,
  isRevealed = true,
  isActive = false,
  cardRef = null,
  badgeRef = null,
}) {
  const [imgError, setImgError] = useState(false);
  const CertIcon = CERT_ICONS[cert.icon] || Code2;
  const previewSrc = resolveCertificateUrl(cert);
  const numberLabel = String(index + 1).padStart(2, '0');
  const hasValidUrl =
    cert.certificateUrl &&
    (cert.certificateUrl.startsWith('http://') ||
      cert.certificateUrl.startsWith('https://'));

  return (
    <article
      ref={cardRef}
      className={`cert-h-card ui-card ${index % 2 === 1 ? 'cert-h-card--stagger' : ''} ${
        isRevealed ? 'is-revealed' : ''
      } ${isActive ? 'is-active' : ''}`}
      data-cert-id={cert.id}
      data-cert-index={index}
    >
      {/* Numbered indicator badge where Blackwhip tendrils wrap and attach */}
      <span
        ref={badgeRef}
        className="cert-h-badge"
        aria-label={`Certificate ${numberLabel}`}
      >
        {numberLabel}
      </span>

      {/* Certificate preview frame (aspect-ratio preserved, never cropped) */}
      <div className="cert-h-media">
        {previewSrc && !imgError ? (
          <img
            src={previewSrc}
            alt={`${cert.title} certificate from ${cert.issuer}`}
            className="cert-h-img"
            referrerPolicy="no-referrer"
            draggable={false}
            decoding="async"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="cert-thumbnail-placeholder"
            role="img"
            aria-label={`${cert.title} credential preview`}
          >
            <div className={`cert-logo ${cert.logoClass}`} aria-hidden="true">
              <CertIcon size={24} />
            </div>
            <div className="cert-preview-meta">
              <span className="cert-preview-issuer">{cert.issuer}</span>
              <span className="cert-preview-note">Credential Preview</span>
            </div>
          </div>
        )}
      </div>

      {/* Card metadata */}
      <div className="cert-h-body">
        <span className="cert-issuer">{cert.issuer}</span>
        <h3 className="cert-h-title">{cert.title}</h3>
        {cert.description && <p className="cert-h-desc">{cert.description}</p>}

        <div className="cert-footer">
          {cert.year && (
            <span className="cert-year">
              <Calendar size={11} aria-hidden="true" />
              {cert.year}
            </span>
          )}

          {hasValidUrl && (
            <a
              href={cert.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cert-link"
              aria-label={`View ${cert.title} certificate from ${cert.issuer}`}
            >
              <span>View Certificate</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(CertificationCard);
