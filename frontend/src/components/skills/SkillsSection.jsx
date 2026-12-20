import { useState } from 'react';
import { skillCategories } from '../../data/skills';
import SectionHeading from '../SectionHeading';
import SkillCategory from './SkillCategory';

export default function SkillsSection() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const visibleCategories =
    selectedCategory === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === selectedCategory);

  return (
    <section
      className="skills-section section-shell section-surface-primary"
      id="skills"
    >
      <SectionHeading label="Capabilities" title="TECHNICAL SKILLS" />

      <div className="skills-filter-wrap container">
        <div
          className="skills-filter-bar"
          role="group"
          aria-label="Filter technical skills by category"
        >
          <button
            type="button"
            className={`filter-tab ${selectedCategory === 'all' ? 'active' : ''}`}
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            All Categories ({skillCategories.length})
          </button>

          {skillCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`filter-tab ${
                selectedCategory === category.id ? 'active' : ''
              }`}
              aria-pressed={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`skills-categories-grid container ${
          visibleCategories.length === 1 ? 'skills-categories-grid--single' : ''
        }`}
      >
        {visibleCategories.map((category, index) => {
          const isWide =
            selectedCategory === 'all' &&
            visibleCategories.length % 2 === 1 &&
            index === visibleCategories.length - 1;

          return (
            <SkillCategory
              key={category.id}
              category={category}
              index={index}
              isFullWidth={isWide}
            />
          );
        })}
      </div>
    </section>
  );
}
