import { memo } from 'react';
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

function SkillCard({ skill, variant = 'primary' }) {
  const Icon = SKILL_ICON_MAP[skill.icon] || Code2;

  return (
    <div className={`skill-item-card skill-item-card--${variant}`}>
      <span className="skill-item-icon" aria-hidden="true">
        <Icon size={15} />
      </span>
      <span className="skill-item-label">{skill.name}</span>
    </div>
  );
}

export default memo(SkillCard);
