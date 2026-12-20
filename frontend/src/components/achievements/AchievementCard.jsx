import {
  Code2,
  Flag,
  GraduationCap,
  Palette,
  Trophy,
  Zap,
} from 'lucide-react';
import Reveal from '../Reveal';

const HONOR_ICONS = {
  flag: Flag,
  trophy: Trophy,
  zap: Zap,
  palette: Palette,
  graduationCap: GraduationCap,
  code: Code2,
};

export default function AchievementCard({ honor, index = 0 }) {
  const HonorIcon = HONOR_ICONS[honor.icon] || Trophy;

  return (
    <Reveal className="ui-card honor-card" delay={index * 0.05}>
      <div className={`honor-icon honor-icon--${honor.iconVariant}`} aria-hidden="true">
        <HonorIcon size={20} />
      </div>

      <div className="honor-body">
        <div className="honor-meta-row">
          <span className={`honor-tag honor-tag--${honor.tagVariant}`}>
            {honor.categoryLabel}
          </span>
          {honor.year && <span className="honor-year">{honor.year}</span>}
        </div>

        <h3>{honor.title}</h3>
        <p className="honor-org">{honor.organization}</p>
        <p className="honor-desc">{honor.description}</p>

        <div className="honor-footer">
          {honor.role && <span className="honor-role">{honor.role}</span>}
          <span
            className={`honor-badge ${
              honor.badgeVariant === 'academic' ? 'honor-badge--academic' : ''
            }`}
          >
            {honor.outcome}
          </span>
        </div>
      </div>
    </Reveal>
  );
}
