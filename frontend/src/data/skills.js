export const skillCategories = [
  {
    id: 'programming',
    number: '01',
    title: 'PROGRAMMING LANGUAGES',
    shortLabel: 'Programming Languages',
    icon: 'code',
    variant: 'primary',
    accentTone: 'orange',
    skills: [
      { id: 'python', name: 'Python', icon: 'terminal' },
      { id: 'java', name: 'Java', icon: 'coffee' },
      { id: 'cpp', name: 'C++', icon: 'code' },
      { id: 'javascript', name: 'JavaScript', icon: 'braces' },
    ],
  },
  {
    id: 'frontend',
    number: '02',
    title: 'FRONTEND DEVELOPMENT',
    shortLabel: 'Frontend Development',
    icon: 'monitor',
    variant: 'web',
    accentTone: 'ice',
    skills: [
      { id: 'react', name: 'React.js', icon: 'atom' },
      { id: 'html', name: 'HTML5', icon: 'fileCode' },
      { id: 'css', name: 'CSS3', icon: 'palette' },
      { id: 'tailwind', name: 'Tailwind CSS', icon: 'palette' },
      { id: 'framer-motion', name: 'Framer Motion', icon: 'sparkles' },
    ],
  },
  {
    id: 'backend',
    number: '03',
    title: 'BACKEND DEVELOPMENT',
    shortLabel: 'Backend Development',
    icon: 'server',
    variant: 'backend',
    accentTone: 'orange',
    skills: [
      { id: 'fastapi', name: 'FastAPI', icon: 'zap' },
      { id: 'django', name: 'Django', icon: 'server' },
      { id: 'flask', name: 'Flask', icon: 'server' },
      { id: 'nodejs', name: 'Node.js', icon: 'terminal' },
      { id: 'expressjs', name: 'Express.js', icon: 'plug' },
    ],
  },
  {
    id: 'ai-ml',
    number: '04',
    title: 'AI & MACHINE LEARNING',
    shortLabel: 'AI & ML',
    icon: 'brain',
    variant: 'ai',
    accentTone: 'violet',
    skills: [
      { id: 'machine-learning', name: 'Machine Learning', icon: 'brain' },
      { id: 'tensorflow', name: 'TensorFlow', icon: 'cpu' },
      { id: 'scikit-learn', name: 'Scikit-learn', icon: 'cpu' },
      { id: 'cnn', name: 'CNN', icon: 'layers' },
      { id: 'computer-vision', name: 'Computer Vision', icon: 'eye' },
      { id: 'opencv', name: 'OpenCV', icon: 'eye' },
      { id: 'langchain', name: 'LangChain', icon: 'sparkles' },
      { id: 'rag', name: 'RAG', icon: 'sparkles' },
    ],
  },
  {
    id: 'data-cloud',
    number: '05',
    title: 'DATA ENGINEERING & CLOUD',
    shortLabel: 'Data & Cloud',
    icon: 'database',
    variant: 'cyan',
    accentTone: 'ice',
    skills: [
      { id: 'sql', name: 'SQL', icon: 'database' },
      { id: 'pandas', name: 'Pandas', icon: 'barChart' },
      { id: 'numpy', name: 'NumPy', icon: 'barChart' },
      { id: 'etl-workflows', name: 'ETL Workflows', icon: 'workflow' },
      { id: 'data-pipelines', name: 'Data Pipelines', icon: 'activity' },
      { id: 'mongodb', name: 'MongoDB', icon: 'database' },
      { id: 'mysql', name: 'MySQL', icon: 'database' },
      { id: 'sqlite', name: 'SQLite', icon: 'database' },
      { id: 'aws', name: 'AWS', icon: 'cloud' },
      { id: 'git', name: 'Git', icon: 'gitBranch' },
      { id: 'github', name: 'GitHub', icon: 'github' },
    ],
  },
];

/**
 * Deterministic, non-overlapping Zero Gravity spatial coordinates for every skill.
 * Arranged in a jittered 6x6 constellation grid so badges never collide while
 * feeling genuinely weightless across 3 depth layers.
 */
const COLS = 6;
const ROWS = 6;

const JITTER_X = [-18, 16, -12, 20, -15, 14];
const JITTER_Y = [-14, 16, -10, 14, -16, 12];
const ROTATIONS = [-4.5, 3.2, -2.6, 4.1, -3.4, 2.8];
const DEPTHS = [2, 1, 0, 2, 1, 0];
const ENTRY_OFFSETS_Y = [78, 108, 92, 124, 84, 114];
const ENTRY_OFFSETS_X = [-16, 14, -10, 18, -12, 12];

export const floatingSkills = (() => {
  const flat = [];
  skillCategories.forEach((cat, catIdx) => {
    cat.skills.forEach((skill, skillIdx) => {
      flat.push({
        ...skill,
        categoryId: cat.id,
        categoryTitle: cat.title,
        categoryShortLabel: cat.shortLabel,
        variant: cat.variant,
        accentTone: cat.accentTone,
        catIdx,
        skillIdx,
      });
    });
  });

  // Interleave categories across the constellation so groups feel suspended naturally
  const interleaved = [];
  const maxLen = Math.max(...skillCategories.map((c) => c.skills.length));
  for (let s = 0; s < maxLen; s += 1) {
    for (let c = 0; c < skillCategories.length; c += 1) {
      const match = flat.find((item) => item.catIdx === c && item.skillIdx === s);
      if (match) interleaved.push(match);
    }
  }

  return interleaved.map((item, idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const cellW = 84 / COLS;
    const cellH = 80 / ROWS;

    const baseX = 8 + col * cellW + cellW * 0.5;
    const baseY = 10 + row * cellH + cellH * 0.5;
    const jx = JITTER_X[(idx * 5 + col) % JITTER_X.length] * 0.16;
    const jy = JITTER_Y[(idx * 3 + row) % JITTER_Y.length] * 0.2;

    return {
      ...item,
      orderIndex: idx,
      xPct: Number((baseX + jx).toFixed(2)),
      yPct: Number((baseY + jy).toFixed(2)),
      rotate: ROTATIONS[(idx * 7) % ROTATIONS.length],
      depth: DEPTHS[(idx + row) % DEPTHS.length],
      floatAmp: 6 + (idx % 4) * 2.5,
      floatDuration: 4.2 + (idx % 5) * 0.7,
      floatDelay: ((idx % 7) * 0.35),
      mobileOffsetY: ((idx % 3) - 1) * 4,
      entryOffsetY: ENTRY_OFFSETS_Y[(idx + row) % ENTRY_OFFSETS_Y.length],
      entryOffsetX: ENTRY_OFFSETS_X[(idx * 2 + col) % ENTRY_OFFSETS_X.length],
      entryRotate: ROTATIONS[(idx * 3) % ROTATIONS.length] * 1.6,
    };
  });
})();
