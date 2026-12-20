import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  ChevronDown,
  CircleDot,
  Database,
  Download,
  Layers,
} from 'lucide-react';
import { brandInfo } from '../data/socials';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import { trackEvent } from '../services/analytics';
import Button from '../components/Button';
import SocialLinks from '../components/SocialLinks';

const DOMAIN_CARDS = [
  {
    id: 'ai-ml',
    title: 'AI / ML',
    subtitle: 'Predictive Models & RAG',
    icon: Brain,
    variant: 'violet',
    positionClass: 'hero-float-card--top',
    floatDelay: 0,
  },
  {
    id: 'data-eng',
    title: 'Data Engineering',
    subtitle: 'ETL Pipelines & Analytics',
    icon: Database,
    variant: 'cyan',
    positionClass: 'hero-float-card--mid',
    floatDelay: 0.6,
  },
  {
    id: 'fullstack',
    title: 'Full Stack Dev',
    subtitle: 'React, FastAPI & MERN',
    icon: Layers,
    variant: 'lavender',
    positionClass: 'hero-float-card--bottom',
    floatDelay: 1.2,
  },
];

const HERO_STATS = [
  { value: '9.09', label: 'CGPA / 10' },
  { value: '400+', label: 'LeetCode Solved' },
  { value: '12+', label: 'Projects Built' },
  { value: '20+', label: 'GitHub Repos' },
];

export default function Hero() {
  const [hideScrollHint, setHideScrollHint] = useState(false);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    const handleScroll = () => {
      setHideScrollHint(window.scrollY > 80);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <section className="page1" id="home">
      {/* Subtle architectural grid & ambient layer */}
      <div className="hero-tech-grid" aria-hidden="true" />
      <div className="blob blob1" aria-hidden="true" />
      <div className="blob blob2" aria-hidden="true" />

      <div className="hero-shell container">
        <div className="hero-content">
          {/* LEFT COLUMN */}
          <div className="hero-left">
            <MotionBlock className="hero-badge-row" {...fadeUpProps(0)}>
              <span className="ui-badge hero-badge">
                <span className="badge-dot" aria-hidden="true">
                  <CircleDot size={10} />
                </span>
                OPEN TO OPPORTUNITIES
              </span>
            </MotionBlock>

            <h1 className="hero-headline">
              <MotionSpan className="hero-headline-line" {...fadeUpProps(0.08)}>
                Building <span className="hero-highlight">intelligent systems.</span>
              </MotionSpan>
              <MotionSpan className="hero-headline-line" {...fadeUpProps(0.18)}>
                Designing products that{' '}
                <span className="hero-highlight">solve real problems.</span>
              </MotionSpan>
            </h1>

            <MotionP className="hero-desc" {...fadeUpProps(0.28)}>
              Computer Science undergraduate specializing in Artificial Intelligence and
              Machine Learning. I build intelligent applications, explore data-driven
              solutions and develop software that connects AI with real-world problems.
            </MotionP>

            <MotionBlock className="hero-btns" {...fadeUpProps(0.36)}>
              <Button variant="primary" to="/projects">
                Explore Projects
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
              <SocialLinks includeEmail={false} location="hero" />
            </MotionBlock>
          </div>

          {/* RIGHT COLUMN */}
          <MotionBlock
            className="hero-right"
            {...(reducedMotion
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.97 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.14 },
                })}
          >
            <div className="hero-visual-stage">
              {/* Subtle node-based technical geometry */}
              <svg
                className="hero-node-svg"
                viewBox="0 0 420 420"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="176"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="128"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.6"
                />
                <line
                  x1="34"
                  y1="210"
                  x2="386"
                  y2="210"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <line
                  x1="210"
                  y1="34"
                  x2="210"
                  y2="386"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.4"
                />
                <circle cx="85" cy="85" r="3" fill="currentColor" />
                <circle cx="335" cy="85" r="3" fill="currentColor" />
                <circle cx="335" cy="335" r="3" fill="currentColor" />
              </svg>

              <div className="hero-img-wrap">
                <img
                  src="/assets/images/illustration-removebg-preview.webp"
                  alt="Mahika Mangaonkar — AI/ML and Full Stack Developer"
                  width="310"
                  height="310"
                  loading="eager"
                  decoding="async"
                  fetchpriority="high"
                />
              </div>

              <div className="hero-float-cluster">
                {DOMAIN_CARDS.map((card, index) => {
                  const CardIcon = card.icon;
                  const CardNode = reducedMotion ? 'div' : motion.div;
                  const cardMotionProps = reducedMotion
                    ? {}
                    : {
                        initial: { opacity: 0, y: 14 },
                        animate: {
                          opacity: 1,
                          y: [0, -6, 0],
                        },
                        transition: {
                          opacity: { duration: 0.45, delay: 0.35 + index * 0.1 },
                          y: {
                            duration: 4.5,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: card.floatDelay,
                          },
                        },
                      };

                  return (
                    <CardNode
                      key={card.id}
                      className={`ui-card hero-float-card hero-float-card--${card.variant} ${card.positionClass}`}
                      {...cardMotionProps}
                    >
                      <div className="hero-float-icon" aria-hidden="true">
                        <CardIcon size={16} />
                      </div>
                      <div className="hero-float-text">
                        <span className="hero-float-title">{card.title}</span>
                        <span className="hero-float-sub">{card.subtitle}</span>
                      </div>
                    </CardNode>
                  );
                })}
              </div>
            </div>
          </MotionBlock>
        </div>

        {/* BELOW MAIN CONTENT: VERIFIED STATS + SCROLL INDICATOR */}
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
            {reducedMotion ? (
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
