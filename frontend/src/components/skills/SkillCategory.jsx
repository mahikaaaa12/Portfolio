import { motion } from 'framer-motion';
import {
  Brain,
  Code2,
  Database,
  Monitor,
  Server,
  Workflow,
} from 'lucide-react';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import SkillCard from './SkillCard';

const CATEGORY_ICONS = {
  code: Code2,
  brain: Brain,
  workflow: Workflow,
  server: Server,
  monitor: Monitor,
  database: Database,
};

export default function SkillCategory({ category, index = 0 }) {
  const reducedMotion = useReducedMotionPref();
  const CategoryIcon = CATEGORY_ICONS[category.icon] || Code2;

  const PanelTag = reducedMotion ? 'article' : motion.article;
  const panelAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 12 },
        transition: {
          duration: 0.42,
          ease: [0.22, 1, 0.36, 1],
          delay: index * 0.045,
        },
      };

  return (
    <PanelTag className="ui-card skill-category-panel" {...panelAnimProps}>
      <div className="skill-category-top">
        <div className="skill-category-header">
          <div className="skill-category-icon" aria-hidden="true">
            <CategoryIcon size={17} />
          </div>
          <h3>{category.title}</h3>
        </div>
        <span className="ui-badge skill-count-badge">
          {category.skills.length}
        </span>
      </div>

      <div className="skill-category-divider" aria-hidden="true" />

      <div className="skill-cards-grid">
        {category.skills.map((skill, skillIdx) => (
          <SkillCard
            key={skill.id || skill.name}
            skill={skill}
            variant={category.variant}
            layoutId={`zg-skill-${skill.id || skill.name}`}
            transition={{
              type: 'spring',
              stiffness: 155 + (skillIdx % 4) * 16,
              damping: 19 + (index % 3) * 2,
              mass: 0.85 + (skillIdx % 3) * 0.12,
              delay: index * 0.03 + skillIdx * 0.022,
            }}
          />
        ))}
      </div>
    </PanelTag>
  );
}
