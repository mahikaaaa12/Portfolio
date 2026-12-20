import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  FolderOpen,
  Github,
  Layers,
  Lightbulb,
  Mail,
  Rocket,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { getProjectBySlug, projects } from '../data/projects';
import { brandInfo } from '../data/socials';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import { trackEvent } from '../services/analytics';
import Button from '../components/Button';
import ArchitectureDiagram from '../components/projects/ArchitectureDiagram';
import SeoHead from '../components/SeoHead';
import { getSiteOrigin } from '../utils/site';

const STATUS_CLASS = {
  live: 'status-live',
  wip: 'status-wip',
  archived: 'status-archived',
};

function CaseStudyBlock({ icon: Icon, title, children, fullWidth = false }) {
  return (
    <section
      className={`ui-card case-study-card ${
        fullWidth ? 'case-study-card--wide' : ''
      }`}
    >
      <div className="case-study-card-head">
        <span className="case-study-icon" aria-hidden="true">
          <Icon size={17} />
        </span>
        <h2>{title}</h2>
      </div>
      <div className="case-study-card-body">{children}</div>
    </section>
  );
}

export default function ProjectDetails() {
  const { slug } = useParams();
  const [imgErrors, setImgErrors] = useState({});
  const reducedMotion = useReducedMotionPref();

  const project = getProjectBySlug(slug);

  useEffect(() => {
    if (project) {
      trackEvent('project_detail_view', {
        slug: project.slug,
        category: project.category,
      });
    }
  }, [project]);

  const structuredData = useMemo(() => {
    if (!project) return null;
    const origin = getSiteOrigin();
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: project.title,
      applicationCategory: project.categoryLabel,
      description: project.description,
      url: origin ? `${origin}/projects/${project.slug}` : `/projects/${project.slug}`,
      author: {
        '@type': 'Person',
        name: brandInfo.name,
      },
      ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
    };
  }, [project]);

  if (!project) {
    return (
      <>
        <SeoHead
          title="Project Not Found | Mahika Mangaonkar"
          description="The requested project case study could not be found."
          path={`/projects/${slug || ''}`}
        />
        <main id="main-content" className="project-detail-page container">
          <div id="noResults" className="ui-card empty-results-card">
            <FolderOpen size={48} className="no-results-icon" aria-hidden="true" />
            <h3>Project not found</h3>
            <p className="empty-state-desc">
              The case study you requested could not be found.
            </p>
            <Button variant="primary" to="/projects">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to All Projects
            </Button>
          </div>
        </main>
      </>
    );
  }

  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : null;

  const galleryShots =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots
      : project.thumbnail
        ? [{ src: project.thumbnail, alt: `${project.title} screenshot` }]
        : [];

  const PageWrapper = reducedMotion ? 'main' : motion.main;
  const pageAnimProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: 'easeOut' },
      };

  const hasDetailSections = Boolean(
    project.problemStatement ||
      project.motivation ||
      project.solutionSummary ||
      project.features?.length ||
      project.techChoices?.length ||
      project.technologies?.length ||
      project.implementationDetails ||
      project.mlModels?.length ||
      project.technicalChallenges ||
      project.verifiedResults ||
      project.futureImprovements
  );

  return (
    <>
      <SeoHead
        title={`${project.title} — Case Study | Mahika Mangaonkar`}
        description={project.description}
        path={`/projects/${project.slug}`}
        type="article"
        imagePath={project.thumbnail || '/assets/images/logo.png'}
        structuredData={structuredData}
      />
      <PageWrapper
        id="main-content"
        className="project-detail-page container"
        {...pageAnimProps}
      >
        <div className="case-study-topbar">
          <Link to="/projects" className="project-detail-back">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to All Projects
          </Link>

          <div className="case-study-recruiter-links">
            <Button
              variant="resume"
              href={brandInfo.resumePath}
              download={brandInfo.resumeFilename}
              onClick={() => trackEvent('resume_download', { location: 'case_study' })}
            >
              <Download size={14} aria-hidden="true" />
              Resume
            </Button>
            <Button variant="secondary" to="/#contact">
              <Mail size={14} aria-hidden="true" />
              Contact
            </Button>
          </div>
        </div>

        {/* 1. PROJECT OVERVIEW */}
        <header className="project-detail-hero">
          <div className="project-detail-media">
            {galleryShots[0] && !imgErrors[`${project.slug}:0`] ? (
              <img
                src={galleryShots[0].src}
                alt={galleryShots[0].alt}
                width="1280"
                height="660"
                decoding="async"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [`${project.slug}:0`]: true }))
                }
              />
            ) : (
              <div className="project-img-fallback">
                <Sparkles size={48} aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="project-detail-info">
            <div className="project-detail-meta">
              <span className="project-category">{project.categoryLabel}</span>
              {project.completionStatus && (
                <span
                  className={`project-status ${
                    STATUS_CLASS[project.statusVariant] || 'status-live'
                  }`}
                >
                  {project.completionStatus}
                </span>
              )}
              {project.projectDate && (
                <span className="ui-badge project-date-badge">
                  <Calendar size={12} aria-hidden="true" />
                  {project.projectDate}
                </span>
              )}
            </div>

            <h1>{project.title}</h1>
            {project.subtitle && (
              <p className="case-study-subtitle">{project.subtitle}</p>
            )}
            <p className="project-desc">{project.description}</p>

            {/* GITHUB & LIVE DEMO LINKS */}
            {(project.githubUrl || project.liveUrl) && (
              <div className="project-actions">
                {project.githubUrl && (
                  <Button
                    variant="secondary"
                    href={project.githubUrl}
                    external
                    onClick={() =>
                      trackEvent('project_github_click', {
                        slug: project.slug,
                        source: 'case_study',
                      })
                    }
                  >
                    <Github size={16} aria-hidden="true" />
                    View Repository
                  </Button>
                )}
                {project.liveUrl &&
                  (project.isInternalLive ? (
                    <Button
                      variant="primary"
                      to={project.liveUrl}
                      onClick={() =>
                        trackEvent('project_live_demo_click', {
                          slug: project.slug,
                          source: 'case_study',
                        })
                      }
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                      Visit Live Site
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      href={project.liveUrl}
                      external
                      onClick={() =>
                        trackEvent('project_live_demo_click', {
                          slug: project.slug,
                          source: 'case_study',
                        })
                      }
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                      Live Demo
                    </Button>
                  ))}
              </div>
            )}
          </div>
        </header>

        {/* ADDITIONAL SCREENSHOTS IF MULTIPLE */}
        {galleryShots.length > 1 && (
          <section className="case-study-gallery" aria-label="Project screenshots">
            <h2 className="case-study-section-heading">Screenshots</h2>
            <div className="grid-2">
              {galleryShots.slice(1).map((shot, idx) => (
                <div key={shot.src} className="project-detail-media">
                  {!imgErrors[`${project.slug}:${idx + 1}`] ? (
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      width="1280"
                      height="660"
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setImgErrors((prev) => ({
                          ...prev,
                          [`${project.slug}:${idx + 1}`]: true,
                        }))
                      }
                    />
                  ) : (
                    <div className="project-img-fallback">
                      <Sparkles size={36} aria-hidden="true" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TECHNICAL ARCHITECTURE DIAGRAM */}
        {project.architecture && (
          <div className="case-study-architecture-wrap">
            <ArchitectureDiagram architecture={project.architecture} />
          </div>
        )}

        {/* CASE STUDY DETAILS — ONLY POPULATED FROM VERIFIED PROJECT DATA */}
        {hasDetailSections && (
          <div className="case-study-grid">
            {project.problemStatement && (
              <CaseStudyBlock icon={Target} title="Problem Statement">
                <p>{project.problemStatement}</p>
              </CaseStudyBlock>
            )}

            {project.motivation && (
              <CaseStudyBlock icon={Compass} title="Motivation">
                <p>{project.motivation}</p>
              </CaseStudyBlock>
            )}

            {project.solutionSummary && (
              <CaseStudyBlock icon={Lightbulb} title="Solution">
                <p>{project.solutionSummary}</p>
              </CaseStudyBlock>
            )}

            {project.features?.length > 0 && (
              <CaseStudyBlock icon={CheckCircle2} title="Key Features">
                <ul className="case-study-list">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </CaseStudyBlock>
            )}

            {(project.techChoices?.length > 0 || project.technologies?.length > 0) && (
              <CaseStudyBlock
                icon={Layers}
                title="Tech Stack & Technology Choices"
                fullWidth={project.techChoices?.length > 0}
              >
                <div className="project-tags case-study-tags-gap">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                {project.techChoices?.length > 0 && (
                  <div className="tech-choices-list">
                    {project.techChoices.map((choice) => (
                      <div key={choice.name} className="tech-choice-item">
                        <strong>{choice.name}</strong>
                        <p>{choice.reason}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CaseStudyBlock>
            )}

            {project.implementationDetails && (
              <CaseStudyBlock icon={Wrench} title="Implementation Details">
                <p>{project.implementationDetails}</p>
              </CaseStudyBlock>
            )}

            {project.mlModels?.length > 0 && (
              <CaseStudyBlock icon={Cpu} title="ML / DL Models & Evaluation">
                <ul className="case-study-list">
                  {project.mlModels.map((model) => (
                    <li key={model}>{model}</li>
                  ))}
                </ul>
              </CaseStudyBlock>
            )}

            {project.technicalChallenges && (
              <CaseStudyBlock icon={AlertTriangle} title="Technical Challenges">
                <p>{project.technicalChallenges}</p>
              </CaseStudyBlock>
            )}

            {project.verifiedResults && (
              <CaseStudyBlock icon={Sparkles} title="Verified Results">
                <p>{project.verifiedResults}</p>
              </CaseStudyBlock>
            )}

            {project.futureImprovements && (
              <CaseStudyBlock icon={Rocket} title="Future Improvements">
                <p>{project.futureImprovements}</p>
              </CaseStudyBlock>
            )}
          </div>
        )}

        {/* SEQUENTIAL NAVIGATION */}
        {(prevProject || nextProject) && (
          <nav className="case-study-pagination" aria-label="Other projects">
            {prevProject ? (
              <Link
                to={`/projects/${prevProject.slug}`}
                className="ui-card pagination-link"
              >
                <span className="pagination-dir">
                  <ArrowLeft size={14} aria-hidden="true" />
                  Previous Project
                </span>
                <strong>{prevProject.title}</strong>
              </Link>
            ) : (
              <span />
            )}

            {nextProject && (
              <Link
                to={`/projects/${nextProject.slug}`}
                className="ui-card pagination-link pagination-link--next"
              >
                <span className="pagination-dir">
                  Next Project
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
                <strong>{nextProject.title}</strong>
              </Link>
            )}
          </nav>
        )}
      </PageWrapper>
    </>
  );
}
