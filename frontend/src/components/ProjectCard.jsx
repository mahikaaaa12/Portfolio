import { memo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Box,
  Briefcase,
  Camera,
  Check,
  Compass,
  Copy,
  FileText,
  Github,
  Hospital,
  Leaf,
  Palette,
  Play,
  Shield,
  Shirt,
  Sparkles,
  Users,
} from 'lucide-react';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import { trackEvent } from '../services/analytics';

const PROJECT_ICONS = {
  activity: Activity,
  shield: Shield,
  hospital: Hospital,
  shirt: Shirt,
  users: Users,
  briefcase: Briefcase,
  leaf: Leaf,
  compass: Compass,
  sparkles: Sparkles,
  copy: Copy,
  camera: Camera,
  palette: Palette,
  box: Box,
};

const STATUS_CLASS = {
  live: 'status-live',
  wip: 'status-wip',
  archived: 'status-archived',
};

function ProjectCard({
  project,
  variant = 'bento',
  enableTilt = false,
  delay = 0,
  className = '',
}) {
  const cardRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const reducedMotion = useReducedMotionPref();

  const FallbackIcon = PROJECT_ICONS[project.iconName] || Sparkles;
  const isBento = variant === 'bento';
  const isPrimaryFeatured = project.isFlagship;
  const isSecondaryFeatured = !project.isFlagship && project.featuredTier === 'secondary';
  const visibleFeatures = isBento
    ? isPrimaryFeatured
      ? project.features.slice(0, 4)
      : []
    : isPrimaryFeatured
      ? project.features.slice(0, 6)
      : [];

  const tagsToRender = isBento && !isPrimaryFeatured
    ? project.technologies.slice(0, 4)
    : project.technologies;

  const handleMouseMove = (event) => {
    if (!enableTilt || reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = '';
  };

  const cardClasses = [
    'ui-card',
    'project-card',
    isBento ? 'project-card--bento' : 'project-card--catalog',
    isPrimaryFeatured ? 'project-card--flagship' : '',
    isSecondaryFeatured ? 'project-card--highlight' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const MotionWrapper = reducedMotion ? 'div' : motion.div;
  const wrapperAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.06 },
        transition: { duration: 0.45, ease: 'easeOut', delay },
      };

  return (
    <MotionWrapper className={`reveal-fill ${className ? `${className}-wrap` : ''}`} {...wrapperAnimProps}>
      <article
        ref={cardRef}
        className={cardClasses}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="project-img">
          <div className="project-img-badges">
            {isPrimaryFeatured ? (
              <span className="card-new-badge">
                {project.projectDate ? `✦ ${project.projectDate} Flagship` : '✦ Flagship'}
              </span>
            ) : project.featured ? (
              <span className="project-featured-label">✦ Featured</span>
            ) : null}

            {project.completionStatus && (
              <span
                className={`project-status ${
                  STATUS_CLASS[project.statusVariant] || 'status-live'
                }`}
              >
                {project.completionStatus}
              </span>
            )}
          </div>

          {!imgError && project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt={`${project.title} application screenshot`}
              className="project-img-el"
              width="1280"
              height="660"
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="project-img-fallback" aria-label={`${project.title} visual placeholder`}>
              <FallbackIcon size={44} aria-hidden="true" />
            </div>
          )}

          <div className="project-overlay">
            <Link
              to={`/projects/${project.slug}`}
              className="btn-icon"
              aria-label={`Read ${project.title} case study`}
            >
              <FileText size={17} aria-hidden="true" />
            </Link>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                className="btn-icon"
                aria-label={`${project.title} GitHub repository`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('project_github_click', {
                    slug: project.slug,
                    source: 'card_overlay',
                  })
                }
              >
                <Github size={17} aria-hidden="true" />
              </a>
            )}
            {project.liveUrl &&
              (project.isInternalLive ? (
                <Link
                  to={project.liveUrl}
                  className="btn-icon"
                  aria-label={`${project.title} Live Site`}
                  onClick={() =>
                    trackEvent('project_live_demo_click', {
                      slug: project.slug,
                      source: 'card_overlay',
                    })
                  }
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={project.liveUrl}
                  className="btn-icon"
                  aria-label={`${project.title} Live Demo`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('project_live_demo_click', {
                      slug: project.slug,
                      source: 'card_overlay',
                    })
                  }
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              ))}
          </div>
        </div>

        <div className="project-body">
          <div className="project-meta-row">
            <p className="project-category">{project.categoryLabel}</p>
            {project.projectDate && (
              <span className="project-year-tag">{project.projectDate}</span>
            )}
          </div>

          <h3>
            <Link to={`/projects/${project.slug}`} className="project-title-link">
              {project.title}
            </Link>
          </h3>
          {project.subtitle && (
            <p className="project-subtitle">{project.subtitle}</p>
          )}

          <p className="project-desc">{project.description}</p>

          {visibleFeatures.length > 0 && (
            <div className="project-capabilities">
              <p className="project-capabilities-label">Key Capabilities</p>
              <div className="cap-grid">
                {visibleFeatures.map((feature) => (
                  <span key={feature} className="cap-item-icon">
                    <Check size={12} className="cap-check" aria-hidden="true" />
                    <span>{feature}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="project-tags">
            {tagsToRender.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <div className="project-footer-actions">
            <Link to={`/projects/${project.slug}`} className="btn-case-study">
              Case Study
              <ArrowRight size={14} aria-hidden="true" />
            </Link>

            <div className="project-ext-links">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  className="btn-project-gh"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} GitHub repository`}
                  onClick={() =>
                    trackEvent('project_github_click', {
                      slug: project.slug,
                      source: 'card_button',
                    })
                  }
                >
                  <Github size={14} aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
              {project.liveUrl &&
                (project.isInternalLive ? (
                  <Link
                    to={project.liveUrl}
                    className="btn-project-demo"
                    aria-label={`${project.title} Live Site`}
                    onClick={() =>
                      trackEvent('project_live_demo_click', {
                        slug: project.slug,
                        source: 'card_button',
                      })
                    }
                  >
                    <Play size={13} aria-hidden="true" />
                    <span>Live</span>
                  </Link>
                ) : (
                  <a
                    href={project.liveUrl}
                    className="btn-project-demo"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} Live Demo`}
                    onClick={() =>
                      trackEvent('project_live_demo_click', {
                        slug: project.slug,
                        source: 'card_button',
                      })
                    }
                  >
                    <Play size={13} aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                ))}
            </div>
          </div>
        </div>
      </article>
    </MotionWrapper>
  );
}

export default memo(ProjectCard);
