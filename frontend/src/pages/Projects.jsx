import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, FolderOpen, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  PROJECT_SORT_OPTIONS,
  getAllTechnologies,
  projects,
} from '../data/projects';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import { trackEvent } from '../services/analytics';
import CursorTrail from '../components/CursorTrail';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import SeoHead from '../components/SeoHead';
import { getSiteOrigin } from '../utils/site';

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTech, setActiveTech] = useState('all');
  const [showAllTech, setShowAllTech] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [searchTerm, setSearchTerm] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const reducedMotion = useReducedMotionPref();

  const allTechnologies = useMemo(() => getAllTechnologies(), []);
  const displayedTechnologies = useMemo(() => {
    if (showAllTech || allTechnologies.length <= 10) return allTechnologies;
    const topTen = allTechnologies.slice(0, 10);
    if (activeTech !== 'all' && !topTen.includes(activeTech)) {
      return [...topTen, activeTech];
    }
    return topTen;
  }, [allTechnologies, showAllTech, activeTech]);

  const structuredData = useMemo(() => {
    const origin = getSiteOrigin();
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All Projects | Mahika Mangaonkar',
      url: origin ? `${origin}/projects` : '/projects',
      description:
        'A curated showcase of AI/ML systems, full-stack web applications, data-driven platforms, and frontend engineering builds by Mahika Mangaonkar.',
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeTech !== 'all' ||
    sortBy !== 'featured' ||
    searchTerm.trim() !== '';

  const clearFilters = () => {
    setActiveCategory('all');
    setActiveTech('all');
    setSortBy('featured');
    setSearchTerm('');
    trackEvent('project_filter_change', {
      filter_type: 'clear',
      value: 'reset',
    });
  };

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId);
    trackEvent('project_filter_change', {
      filter_type: 'category',
      value: categoryId,
    });
  };

  const handleTechChange = (tech) => {
    setActiveTech(tech);
    trackEvent('project_filter_change', {
      filter_type: 'technology',
      value: tech,
    });
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    trackEvent('project_filter_change', {
      filter_type: 'sort',
      value: nextSort,
    });
  };

  const handleSearchChange = (nextQuery) => {
    if (!searchTerm.trim() && nextQuery.trim()) {
      trackEvent('project_filter_change', {
        filter_type: 'search',
        value: 'active',
      });
    }
    setSearchTerm(nextQuery);
  };

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'all' || project.category === activeCategory;
      if (!matchesCategory) return false;

      const matchesTech =
        activeTech === 'all' || project.technologies.includes(activeTech);
      if (!matchesTech) return false;

      if (!query) return true;

      const haystack = [
        project.title,
        project.subtitle || '',
        project.categoryLabel,
        project.description,
        project.technologies.join(' '),
        project.features.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') {
        return a.recencyRank - b.recencyRank;
      }
      if (sortBy === 'oldest') {
        return b.recencyRank - a.recencyRank;
      }
      // 'featured' (default): flagship first, then featured, then recency
      if (a.isFlagship !== b.isFlagship) {
        return a.isFlagship ? -1 : 1;
      }
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return a.recencyRank - b.recencyRank;
    });
  }, [activeCategory, activeTech, sortBy, searchTerm]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const GridContainer = reducedMotion ? 'div' : motion.div;

  return (
    <>
      <SeoHead
        title="All Projects | Mahika Mangaonkar"
        description="Explore all 12 AI/ML, data engineering, full-stack, and frontend engineering projects built by Mahika Mangaonkar."
        path="/projects"
        structuredData={structuredData}
      />

      <header className="page-header">
        <Reveal as="p" className="label">
          Portfolio Archive
        </Reveal>
        <Reveal as="h1" delay={0.05}>
          All <span className="gradient-text">Projects</span>
        </Reveal>
        <Reveal as="p" delay={0.1}>
          A curated showcase of AI/ML systems, full-stack web applications, data-driven
          platforms, and frontend engineering builds.
        </Reveal>
      </header>

      <section className="gallery-controls container" aria-label="Project filters and sorting">
        <div className="controls-top-row">
          <div className="search-wrap">
            <Search size={15} className="search-wrap-icon" aria-hidden="true" />
            <input
              type="text"
              id="searchInput"
              className="input-control search-input"
              placeholder="Search by title, tech, or features…"
              aria-label="Search projects"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <div className="controls-right">
            <div className="sort-wrap">
              <SlidersHorizontal size={14} className="sort-icon" aria-hidden="true" />
              <label htmlFor="sortSelect" className="sr-only">
                Sort projects
              </label>
              <select
                id="sortSelect"
                className="input-control sort-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                {PROJECT_SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn-clear-filters"
                onClick={clearFilters}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Clear Filters
              </button>
            )}

            <p className="results-count" aria-live="polite">
              Showing <span id="countNum">{filteredProjects.length}</span> of{' '}
              {projects.length} {projects.length === 1 ? 'project' : 'projects'}
            </p>
          </div>
        </div>

        <div className="controls-filter-rows">
          <div className="filter-group">
            <span className="filter-group-label">Category</span>
            <div
              className="filter-tabs"
              role="group"
              aria-label="Filter projects by category"
            >
              {PROJECT_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`filter-tab ${
                    activeCategory === category.id ? 'active' : ''
                  }`}
                  aria-pressed={activeCategory === category.id}
                  onClick={() => handleCategoryChange(category.id)}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group-label">Technology</span>
            <div
              className="tech-filter-tabs"
              role="group"
              aria-label="Filter projects by technology"
            >
              <button
                type="button"
                className={`tech-chip ${activeTech === 'all' ? 'active' : ''}`}
                aria-pressed={activeTech === 'all'}
                onClick={() => handleTechChange('all')}
              >
                All Tech
              </button>
              {displayedTechnologies.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  className={`tech-chip ${activeTech === tech ? 'active' : ''}`}
                  aria-pressed={activeTech === tech}
                  onClick={() => handleTechChange(tech)}
                >
                  {tech}
                </button>
              ))}
              {allTechnologies.length > 10 && (
                <button
                  type="button"
                  className="tech-expand-btn"
                  onClick={() => setShowAllTech((prev) => !prev)}
                >
                  {showAllTech ? 'Show less' : `+${allTechnologies.length - 10} more`}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <main id="main-content" className="projects-wrapper container">
        <h2 className="sr-only">Project Catalog</h2>
        {filteredProjects.length > 0 ? (
          <GridContainer
            key={`${activeCategory}-${activeTech}-${sortBy}`}
            className="projects-page-grid grid-3"
            id="projectsGrid"
            {...(reducedMotion
              ? {}
              : {
                  initial: { opacity: 0.7 },
                  animate: { opacity: 1 },
                  transition: { duration: 0.25 },
                })}
          >
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                variant="catalog"
                enableTilt
                delay={(index % 3) * 0.04}
              />
            ))}
          </GridContainer>
        ) : (
          <div id="noResults" className="ui-card empty-results-card">
            <FolderOpen size={48} className="no-results-icon" aria-hidden="true" />
            <h3>No projects match your filters</h3>
            <p className="empty-state-desc">
              Try clearing active filters or searching with a different keyword.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={clearFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Clear All Filters
            </button>
          </div>
        )}
      </main>

      <button
        type="button"
        id="backToTop"
        className={showBackToTop ? 'visible' : ''}
        aria-label="Back to top"
        onClick={scrollToTop}
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>

      <CursorTrail />
    </>
  );
}
