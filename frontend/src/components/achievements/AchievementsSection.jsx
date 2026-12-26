import { useEffect, useRef, useState } from 'react';
import { Award, Code2, FolderKanban, Github } from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  achievementStats,
  honors,
} from '../../data/achievements';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';
import AchievementCard from './AchievementCard';

const STAT_ICONS = {
  code: Code2,
  github: Github,
  award: Award,
  folderKanban: FolderKanban,
};

function AnimatedCounter({ target, suffix = '' }) {
  const reducedMotion = useReducedMotionPref();
  const [count, setCount] = useState(0);
  const elRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      return undefined;
    }

    const node = elRef.current;
    if (!node) return undefined;

    let timerId = null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            let current = 0;
            const step = Math.max(1, Math.ceil(target / 40));
            timerId = window.setInterval(() => {
              current = Math.min(current + step, target);
              setCount(current);
              if (current >= target && timerId) {
                window.clearInterval(timerId);
              }
            }, 20);
            observer.unobserve(node);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (timerId) window.clearInterval(timerId);
    };
  }, [target, reducedMotion]);

  const displayValue = reducedMotion ? target : count;

  return (
    <div ref={elRef} className="achieve-num">
      {displayValue}
      {suffix}
    </div>
  );
}

export default function AchievementsSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleHonors =
    activeCategory === 'all'
      ? honors
      : honors.filter((item) => {
          if (activeCategory === 'hackathon') {
            return item.category === 'hackathon' || item.category === 'competition';
          }
          if (activeCategory === 'coding') {
            return item.category === 'coding' || item.category === 'technical';
          }
          return item.category === activeCategory;
        });

  return (
    <section
      className="achievements section-shell section-surface-secondary"
      id="achievements"
    >
      <SectionHeading label="Recognition" title="ACHIEVEMENTS & HACKATHONS" />

      <Reveal className="achieve-grid container grid-4">
        {achievementStats.map((stat) => {
          const StatIcon = STAT_ICONS[stat.icon] || Code2;
          return (
            <div key={stat.id} className="ui-card achieve-card">
              <StatIcon size={28} className="achieve-icon" aria-hidden="true" />
              <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              <p>{stat.label}</p>
            </div>
          );
        })}
      </Reveal>

      <div className="achieve-filter-wrap container">
        <div
          className="filter-tabs"
          role="group"
          aria-label="Filter achievements by category"
        >
          {ACHIEVEMENT_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`filter-tab ${
                activeCategory === category.id ? 'active' : ''
              }`}
              aria-pressed={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <div className="honor-grid container grid-3">
        {visibleHonors.map((honor, index) => (
          <AchievementCard key={honor.id} honor={honor} index={index} />
        ))}
      </div>
    </section>
  );
}
