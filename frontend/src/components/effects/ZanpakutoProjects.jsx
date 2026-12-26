import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ExternalLink,
  Github,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { ZANPAKUTO_STATES } from '../../data/projects';
import { trackEvent } from '../../services/analytics';
import ZanpakutoArtwork from './ZanpakutoArtwork';

function ZanpakutoNode({
  item,
  index,
  sheathsVisible,
  isUnsheathed,
  isSettled,
  isDimmed,
  onViewMore,
  reducedMotion,
  isMobile,
  unsheatheDurationSec,
}) {
  const direction = item.align === 'left' ? 'ltr' : 'rtl';
  const SlotTag = reducedMotion ? 'div' : motion.div;

  const slotAnimProps = reducedMotion
    ? {
        style: {
          opacity: sheathsVisible ? (isDimmed ? 0.24 : 1) : 0,
        },
      }
    : {
        initial: { opacity: 0, y: 18 },
        animate: sheathsVisible
          ? {
              opacity: isDimmed ? 0.24 : 1,
              y: isMobile || isDimmed ? 0 : [0, index % 2 === 0 ? -4 : 4, 0],
            }
          : { opacity: 0, y: 18 },
        transition: {
          opacity: { duration: 0.55, delay: sheathsVisible ? index * 0.08 : 0 },
          y:
            sheathsVisible && !isMobile && !isDimmed
              ? {
                  duration: 4.8 + index * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: index * 0.3,
                }
              : { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        },
      };

  const ButtonTag = reducedMotion ? 'button' : motion.button;
  const buttonAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 6, scale: 0.94 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <SlotTag
      className={`zanpakuto-slot zanpakuto-slot--${item.slot} zanpakuto-slot--align-${item.align}`}
      data-sword-index={index + 1}
      data-sword-theme={item.swordTheme}
      data-unsheathed={isUnsheathed ? 'true' : 'false'}
      data-settled={isSettled ? 'true' : 'false'}
      style={{
        '--sword-accent': item.accentColor,
        '--sword-glow': item.glowColor,
      }}
      {...slotAnimProps}
    >
      <div className="zanpakuto-stage-unit">
        {/* Ambient radial spirit aura behind sheath & blade (no rectangular card box) */}
        <div className="zanpakuto-aura" aria-hidden="true" />

        <div className="zanpakuto-blade-stage">
          <ZanpakutoArtwork
            swordTheme={item.swordTheme}
            direction={direction}
            isUnsheathed={isUnsheathed}
            isSettled={isSettled}
            reducedMotion={reducedMotion}
            unsheatheDurationSec={unsheatheDurationSec}
          />
        </div>

        <div className={`zanpakuto-caption zanpakuto-caption--${item.align}`}>
          <div className="zanpakuto-title-group">
            <span className="zanpakuto-index">{item.number}</span>
            <h3 className="zanpakuto-project-name">{item.title}</h3>
          </div>

          <div className="zanpakuto-action-slot">
            <AnimatePresence>
              {isSettled && sheathsVisible && (
                <ButtonTag
                  key={`view-more-${item.id}`}
                  type="button"
                  className="zanpakuto-view-more-btn"
                  onClick={() => onViewMore(item)}
                  aria-label={`View more about ${item.title}`}
                  {...buttonAnimProps}
                >
                  <span>VIEW MORE</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </ButtonTag>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </SlotTag>
  );
}

function ProjectDetailOverlay({ project, onClose, reducedMotion }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const OverlayTag = reducedMotion ? 'div' : motion.div;
  const overlayAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.24 },
      };

  const PanelTag = reducedMotion ? 'div' : motion.div;
  const panelAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 0.94, y: 18 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: 10 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <OverlayTag
      className="zanpakuto-detail-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      {...overlayAnimProps}
    >
      <PanelTag
        className="zanpakuto-detail-panel"
        role="dialog"
        aria-modal="false"
        aria-label={`${project.title} details`}
        {...panelAnimProps}
      >
        <div className="zanpakuto-detail-topbar">
          <button
            type="button"
            className="zanpakuto-detail-back"
            onClick={onClose}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Formation</span>
          </button>

          <div className="zanpakuto-detail-topbar-right">
            <span className="zanpakuto-detail-number">ZANPAKUTO {project.number}</span>
            <button
              type="button"
              className="zanpakuto-detail-close"
              onClick={onClose}
              aria-label="Close project detail view"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="zanpakuto-detail-grid">
          <div className="zanpakuto-detail-media">
            {project.screenshot && !imgError ? (
              <img
                src={project.screenshot}
                alt={project.screenshotAlt}
                width="1280"
                height="720"
                loading="eager"
                decoding="async"
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                className="zanpakuto-detail-screenshot-placeholder"
                role="img"
                aria-label={`${project.title} screenshot placeholder`}
              >
                <ImageIcon size={34} aria-hidden="true" />
                <span>Screenshot Placeholder</span>
                <small>Add landing-page preview in projects.js</small>
              </div>
            )}
          </div>

          <div className="zanpakuto-detail-info">
            <p className="zanpakuto-detail-tagline">{project.tagline}</p>
            <h3 className="zanpakuto-detail-title">{project.title}</h3>
            <p className="zanpakuto-detail-desc">{project.description}</p>

            {project.problemStatement && (
              <div className="zanpakuto-detail-block">
                <h4>Problem Statement</h4>
                <p>{project.problemStatement}</p>
              </div>
            )}

            {project.features?.length > 0 && (
              <div className="zanpakuto-detail-block">
                <h4>Key Features</h4>
                <ul className="zanpakuto-detail-features">
                  {project.features.slice(0, 6).map((feature) => (
                    <li key={feature}>
                      <Check size={13} aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.technologies?.length > 0 && (
              <div className="zanpakuto-detail-block">
                <h4>Technology Stack</h4>
                <div className="project-tags zanpakuto-detail-tags">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="zanpakuto-detail-actions">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  onClick={() =>
                    trackEvent('project_github_click', {
                      slug: project.slug || project.id,
                      source: 'zanpakuto_detail',
                    })
                  }
                >
                  <Github size={16} aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              ) : (
                <button type="button" className="btn btn-secondary" disabled>
                  <Github size={16} aria-hidden="true" />
                  <span>GitHub Link Pending</span>
                </button>
              )}

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={() =>
                    trackEvent('project_live_demo_click', {
                      slug: project.slug || project.id,
                      source: 'zanpakuto_detail',
                    })
                  }
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              ) : (
                <button type="button" className="btn btn-primary" disabled>
                  <ExternalLink size={16} aria-hidden="true" />
                  <span>Live Demo Pending</span>
                </button>
              )}

              {project.slug && (
                <Link to={`/projects/${project.slug}`} className="zanpakuto-case-link">
                  <span>Full Case Study</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </PanelTag>
    </OverlayTag>
  );
}

/**
 * ZanpakutoProjects
 * Displays five custom Zanpakuto sword-and-sheath combinations in an alternating
 * zigzag formation, animating sequential unsheathing and progressive View More triggers.
 */
function ZanpakutoProjects({
  projects = [],
  animationState = ZANPAKUTO_STATES.ALL_SWORDS_REVEALED,
  emergedIndices = [],
  settledIndices = [],
  selectedProject = null,
  onOpenProject,
  onCloseProject,
  unsheatheDurationMs = 950,
  className = '',
}) {
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();

  const sheathsVisible =
    animationState !== ZANPAKUTO_STATES.SMOKE_VISIBLE &&
    animationState !== ZANPAKUTO_STATES.SMOKE_DISSIPATING;

  const emergedSet = new Set(emergedIndices);
  const settledSet = new Set(settledIndices);
  const unsheatheDurationSec = unsheatheDurationMs / 1000;

  return (
    <div
      className={`zanpakuto-showcase-shell ${className}`.trim()}
      data-animation-state={animationState}
    >
      <div
        className={`zanpakuto-zigzag-formation ${
          selectedProject ? 'has-selection' : ''
        }`.trim()}
        aria-hidden={Boolean(selectedProject)}
      >
        {projects.map((item, index) => (
          <ZanpakutoNode
            key={item.id}
            item={item}
            index={index}
            sheathsVisible={sheathsVisible}
            isUnsheathed={emergedSet.has(index)}
            isSettled={settledSet.has(index)}
            isDimmed={Boolean(selectedProject) && selectedProject.id !== item.id}
            onViewMore={onOpenProject}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            unsheatheDurationSec={unsheatheDurationSec}
          />
        ))}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailOverlay
            key={selectedProject.id}
            project={selectedProject}
            onClose={onCloseProject}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default memo(ZanpakutoProjects);
