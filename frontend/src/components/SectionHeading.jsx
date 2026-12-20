import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export default function SectionHeading({
  label,
  title,
  actionText,
  actionTo,
  withActionRow = false,
}) {
  if (withActionRow) {
    return (
      <div className="container">
        <span className="section-label">{label}</span>
        <Reveal className="section-heading">
          <h2 className="section-title">{title}</h2>
          {actionText && actionTo && (
            <Link to={actionTo} className="view-all-link">
              {actionText}
            </Link>
          )}
        </Reveal>
      </div>
    );
  }

  return (
    <div className="container">
      <span className="section-label">{label}</span>
      <Reveal as="h2" className="section-title">
        {title}
      </Reveal>
    </div>
  );
}
