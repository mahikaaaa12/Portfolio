import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Atom,
  BarChart3,
  BookOpen,
  Braces,
  Brain,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  Database,
  Eye,
  FileCode2,
  GitBranch,
  Github,
  Layers,
  Palette,
  Plug,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';

const SKILL_ICON_MAP = {
  activity: Activity,
  atom: Atom,
  barChart: BarChart3,
  bookOpen: BookOpen,
  braces: Braces,
  brain: Brain,
  cloud: Cloud,
  code: Code2,
  coffee: Coffee,
  cpu: Cpu,
  database: Database,
  eye: Eye,
  fileCode: FileCode2,
  gitBranch: GitBranch,
  github: Github,
  layers: Layers,
  palette: Palette,
  plug: Plug,
  server: Server,
  sparkles: Sparkles,
  terminal: Terminal,
  workflow: Workflow,
  zap: Zap,
};

function SkillCard({
  skill,
  variant = 'primary',
  layoutId = null,
  transition = undefined,
  initial = undefined,
  animate = undefined,
  onClick = undefined,
  interactive = false,
  gravityState = undefined,
  ariaLabel = undefined,
  className = '',
}) {
  const reducedMotion = useReducedMotionPref();
  const Icon = SKILL_ICON_MAP[skill.icon] || Code2;

  const content = (
    <>
      <span className="skill-item-icon" aria-hidden="true">
        <Icon size={15} />
      </span>
      <span className="skill-item-label">{skill.name}</span>
    </>
  );

  const classes = `skill-item-card skill-item-card--${variant} ${
    interactive ? 'skill-item-card--interactive' : ''
  } ${className}`.trim();

  const sharedDataAttrs = {
    'data-skill-id': skill.id,
    ...(gravityState ? { 'data-gravity-state': gravityState } : {}),
  };

  if (interactive) {
    const ButtonTag = reducedMotion || !layoutId ? 'button' : motion.button;
    const motionProps =
      reducedMotion || !layoutId
        ? {}
        : {
            layoutId,
            transition,
            initial,
            animate,
          };

    const isClickable = !gravityState || gravityState === 'FLOATING';

    return (
      <ButtonTag
        type="button"
        onClick={isClickable ? onClick : undefined}
        aria-pressed={gravityState ? gravityState !== 'FLOATING' : undefined}
        aria-disabled={!isClickable ? 'true' : undefined}
        aria-label={ariaLabel || skill.name}
        className={classes}
        {...sharedDataAttrs}
        {...motionProps}
      >
        {content}
      </ButtonTag>
    );
  }

  if (reducedMotion || !layoutId) {
    return (
      <div className={classes} {...sharedDataAttrs}>
        {content}
      </div>
    );
  }

  return (
    <motion.div
      layoutId={layoutId}
      transition={transition}
      initial={initial}
      animate={animate}
      className={classes}
      {...sharedDataAttrs}
    >
      {content}
    </motion.div>
  );
}

export default memo(SkillCard);
