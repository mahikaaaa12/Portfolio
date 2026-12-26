import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Download } from 'lucide-react';
import { brandInfo } from '../data/socials';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import { trackEvent } from '../services/analytics';
import Button from '../components/Button';
import ErrorBoundary from '../components/ErrorBoundary';
import SocialLinks from '../components/SocialLinks';
import {
  ExplosionCluster,
  SparkBurst,
  useScrollManager,
} from '../components/effects';

const HERO_STATS = [
  { value: '9.09', label: 'CGPA / 10' },
  { value: '400+', label: 'LeetCode Solved' },
  { value: '12+', label: 'Projects Built' },
  { value: '20+', label: 'GitHub Repos' },
];

export default function Hero() {
  const { hideHeroScrollHint: hideScrollHint } = useScrollManager();
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const disableContinuousMotion = reducedMotion || isMobile;

  const heroSectionRef = useRef(null);
  const explosionStageRef = useRef(null);
  const burstsRef = useRef([]);

  const handleScrollDown = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  const fadeUpProps = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay },
        };

  const MotionBlock = reducedMotion ? 'div' : motion.div;
  const MotionSpan = reducedMotion ? 'span' : motion.span;
  const MotionP = reducedMotion ? 'p' : motion.p;

  return (
    <section className="page1 hero-landing" id="home" ref={heroSectionRef}>
      {/* Full-viewport Golden Starburst Clusters & Click SparkBurst */}
      <div className="hero-explosion-backdrop" ref={explosionStageRef}>
        <ErrorBoundary fallback={null}>
          <ExplosionCluster burstsRef={burstsRef} />
          <SparkBurst
            targetRef={heroSectionRef}
            burstsRef={burstsRef}
            containerRef={explosionStageRef}
          />
        </ErrorBoundary>
      </div>

      {/* Layer 4: Foreground Hero Content */}
      <div className="hero-shell container">
        <div className="hero-content">
          {/* LEFT COLUMN */}
          <div className="hero-left">
            <MotionBlock className="hero-badge-row" {...fadeUpProps(0)}>
              <span className="hero-role-label">
                COMPUTER SCIENCE ENGINEER | AI/ML DEVELOPER
              </span>
            </MotionBlock>

            <h1 className="hero-headline">
              <MotionSpan className="hero-headline-line" {...fadeUpProps(0.08)}>
                Engineering Ideas.
              </MotionSpan>
              <MotionSpan className="hero-headline-line" {...fadeUpProps(0.18)}>
                <span className="hero-highlight">Igniting Possibilities.</span>
              </MotionSpan>
            </h1>

            <MotionP className="hero-desc" {...fadeUpProps(0.28)}>
              Computer Science undergraduate specializing in Artificial Intelligence and
              Machine Learning. I build intelligent applications, explore data-driven
              solutions, and engineer full-stack software that solves real-world problems.
            </MotionP>

            <MotionBlock className="hero-btns" {...fadeUpProps(0.36)}>
              <Button variant="primary" to="/projects">
                Explore My Work
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                href={brandInfo.resumePath}
                download={brandInfo.resumeFilename}
                onClick={() => trackEvent('resume_download', { location: 'hero' })}
              >
                <Download size={16} aria-hidden="true" />
                Download Resume
              </Button>
            </MotionBlock>

            <MotionBlock {...fadeUpProps(0.44)}>
              <SocialLinks
                ids={['github', 'linkedin']}
                includeEmail={false}
                showLabels
                location="hero"
              />
            </MotionBlock>
          </div>

          {/* RIGHT COLUMN: Open Explosive Field & Negative Space */}
          <div className="hero-right">
            <div className="hero-visual-stage hero-explosion-stage">
              {!disableContinuousMotion && (
                <span className="hero-spark-hint" aria-hidden="true">
                  CLICK TO IGNITE SPARK BURST
                </span>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM: Verified Stats Strip + Scroll Indicator */}
        <MotionBlock className="hero-bottom" {...fadeUpProps(0.48)}>
          <div className="hero-stats" aria-label="Verified portfolio metrics">
            {HERO_STATS.map((stat, idx) => (
              <div key={stat.label} className="hero-stat-item">
                {idx > 0 && <div className="hero-stat-divider" aria-hidden="true" />}
                <div className="hero-stat">
                  <span className="hero-stat-num hero-highlight">{stat.value}</span>
                  <span className="hero-stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleScrollDown}
            className={`hero-scroll-hint ${hideScrollHint ? 'is-hidden' : ''}`}
            aria-label="Scroll to About section"
          >
            <span>Scroll to explore</span>
            {disableContinuousMotion ? (
              <ChevronDown size={15} aria-hidden="true" />
            ) : (
              <motion.span
                className="hero-scroll-arrow"
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden="true"
              >
                <ChevronDown size={15} />
              </motion.span>
            )}
          </button>
        </MotionBlock>
      </div>
    </section>
  );
}
