import { Code2, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { socialProfilesList } from '../data/socials';
import { trackEvent } from '../services/analytics';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  code: Code2,
  instagram: Instagram,
  mail: Mail,
};

export default function SocialLinks({
  includeEmail = false,
  ids = null,
  showLabels = false,
  location = 'section',
  className = 'hero-socials',
  itemClassName = 'social-icon',
  size = 18,
}) {
  let items = includeEmail
    ? socialProfilesList
    : socialProfilesList.filter((item) => item.id !== 'email');

  if (Array.isArray(ids) && ids.length > 0) {
    items = items.filter((item) => ids.includes(item.id));
  }

  return (
    <div className={className}>
      {items.map((item) => {
        const Icon = ICON_MAP[item.icon] || Github;
        const externalProps = item.external
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {};

        return (
          <a
            key={item.id}
            href={item.url}
            className={`${itemClassName}${showLabels ? ' social-icon--labeled' : ''}`}
            aria-label={item.label}
            title={item.label}
            onClick={() =>
              trackEvent('social_profile_click', {
                platform: item.id,
                location,
              })
            }
            {...externalProps}
          >
            <Icon size={size} aria-hidden="true" />
            {showLabels && <span>{item.label}</span>}
          </a>
        );
      })}
    </div>
  );
}
