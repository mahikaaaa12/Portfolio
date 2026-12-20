import {
  Brain,
  Cloud,
  Code2,
  Database,
  Monitor,
  Server,
  Workflow,
} from 'lucide-react';
import Reveal from '../Reveal';
import SkillCard from './SkillCard';

const CATEGORY_ICONS = {
  code: Code2,
  brain: Brain,
  workflow: Workflow,
  server: Server,
  monitor: Monitor,
  database: Database,
  cloud: Cloud,
};

export default function SkillCategory({ category, index = 0, isFullWidth = false }) {
  const CategoryIcon = CATEGORY_ICONS[category.icon] || Code2;

  return (
    <Reveal
      className={`ui-card skill-category-panel ${
        isFullWidth ? 'skill-category-panel--wide' : ''
      }`}
      delay={index * 0.04}
    >
      <div className="skill-category-top">
        <div className="skill-category-header">
          <div className="skill-category-icon">
            <CategoryIcon size={18} aria-hidden="true" />
          </div>
          <h3>{category.title}</h3>
        </div>
        <span className="ui-badge skill-count-badge">
          {category.skills.length}
        </span>
      </div>

      <div className="skill-cards-grid">
        {category.skills.map((skill) => (
          <SkillCard
            key={skill.name}
            skill={skill}
            variant={category.variant}
          />
        ))}
      </div>
    </Reveal>
  );
}
