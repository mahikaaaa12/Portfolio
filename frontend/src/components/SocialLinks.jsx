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
  location = 'section',
  className = 'hero-socials',
  itemClassName = 'social-icon',
  size = 18,
}) {
  const items = includeEmail
    ? socialProfilesList
    : socialProfilesList.filter((item) => item.id !== 'email');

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
            className={itemClassName}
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
          </a>
        );
      })}
    </div>
  );
}
