import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { certifications } from '../../data/certifications';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { BlackwhipConnections } from '../effects';
import ErrorBoundary from '../ErrorBoundary';
import SectionHeading from '../SectionHeading';
import CertificationCard from './CertificationCard';
import { resolveCertificateUrl } from './certPreview';
import {
  buildFallbackAnchors,
  computeTrackState,
  easeOutCubic,
} from './certScrollEngine';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_SCROLL_PER_CARD_PX = 560;
const TABLET_SCROLL_PER_CARD_PX = 440;
const INTRO_DURATION_MS = 820;

export default function CertificationsSection() {
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const total = certifications.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPinned, setIsPinned] = useState(false);
  const [introProgress, setIntroProgress] = useState(() =>
    reducedMotion ||
    typeof window === 'undefined' ||
    !window.IntersectionObserver
      ? 1
      : 0
  );

  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const blackwhipRef = useRef(null);
  const progressFillRef = useRef(null);
  const cardRefs = useRef([]);
  const badgeRefs = useRef([]);
  const triggerRef = useRef(null);

  const anchorsRef = useRef(buildFallbackAnchors(total));
  const trackBoundsRef = useRef({ maxShiftPx: 1800, trackW: 2600, trackH: 460 });
  const progressRef = useRef(0);
  const introRef = useRef(introProgress);
  const hasStartedIntroRef = useRef(introProgress >= 1);
  const activeIndexRef = useRef(0);
  const introRafRef = useRef(0);

  // Keep introRef synced and trigger progressive card reveals along Blackwhip sweep
  useEffect(() => {
    introRef.current = introProgress;
  }, [introProgress]);

  // Preload certificate Drive previews on mount so cards appear crisp across scroll
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.Image !== 'function') return;
    certifications.forEach((cert) => {
      const url = resolveCertificateUrl(cert);
      if (url) {
        const img = new window.Image();
        img.referrerPolicy = 'no-referrer';
        img.src = url;
      }
    });
  }, []);

  /**
   * Measures exact horizontal scroll bounds and badge anchor points inside the
   * track element so Blackwhip tendrils stay physically connected to every badge.
   */
  const measureTrackGeometry = useCallback(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    const trackRect = track.getBoundingClientRect();
    const viewportWidth = viewport.clientWidth || window.innerWidth || 1200;
    const trackW = track.scrollWidth || 2600;
    const trackH = track.clientHeight || 460;

    // Fallback gracefully in zero-width jsdom environments
    if (trackRect.width === 0) {
      const fallback = buildFallbackAnchors(total);
      anchorsRef.current = fallback;
      trackBoundsRef.current = { maxShiftPx: 1800, trackW: 2600, trackH: 460 };
      return;
    }

    const anchors = certifications.map((_, idx) => {
      const cardEl = cardRefs.current[idx];
      const badgeEl = badgeRefs.current[idx];
      if (!cardEl) {
        return buildFallbackAnchors(total)[idx];
      }

      const cLeft = cardEl.offsetLeft;
      const cTop = cardEl.offsetTop;
      const cWidth = cardEl.offsetWidth || 360;
      const bLeft = badgeEl ? badgeEl.offsetLeft : 18;
      const bTop = badgeEl ? badgeEl.offsetTop : -14;
      const bW = badgeEl ? badgeEl.offsetWidth : 34;
      const bH = badgeEl ? badgeEl.offsetHeight : 28;

      return {
        index: idx,
        x: cLeft + bLeft + bW * 0.5,
        y: cTop + bTop + bH * 0.5,
        cardLeft: cLeft,
        cardRight: cLeft + cWidth,
        cardWidth: cWidth,
      };
    });

    const lastCard = cardRefs.current[total - 1];
    const lastCenter = lastCard
      ? lastCard.offsetLeft + lastCard.offsetWidth * 0.5
      : trackW - 220;

    // Stop cleanly when final certificate is prominently centered in viewport
    const maxShiftPx = Math.max(0, lastCenter - viewportWidth * 0.5);

    anchorsRef.current = anchors;
    trackBoundsRef.current = { maxShiftPx, trackW, trackH };
  }, [total]);

  /**
   * Synchronizes track horizontal translation, continuous Blackwhip SVG curves,
   * pulses, and active card indicator to normalized scroll progress [0..1].
   */
  const syncVisualsToScroll = useCallback(
    (rawProgress, overrideIntro = null) => {
      const { moveProgress, activeCardIndex, spineOpacity, progress } =
        computeTrackState(rawProgress, total);
      progressRef.current = progress;

      const track = trackRef.current;
      const { maxShiftPx, trackW, trackH } = trackBoundsRef.current;

      if (track && !isMobile && !reducedMotion) {
        const shiftPx = -(moveProgress * maxShiftPx);
        track.style.transform = `translate3d(${shiftPx.toFixed(1)}px, 0, 0)`;
      } else if (track && (isMobile || reducedMotion)) {
        track.style.transform = '';
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${(progress * 100).toFixed(1)}%`;
      }

      // If user scrolls into track past start, guarantee Blackwhip spine is fully extended
      const currentIntro =
        overrideIntro !== null
          ? overrideIntro
          : progress > 0.015
            ? 1
            : introRef.current;

      blackwhipRef.current?.updateTrack({
        anchors: anchorsRef.current,
        trackWidth: trackW,
        trackHeight: trackH,
        progress,
        introExtent: currentIntro,
        spineOpacity,
      });

      if (activeIndexRef.current !== activeCardIndex) {
        activeIndexRef.current = activeCardIndex;
        setActiveIndex(activeCardIndex);
      }
    },
    [isMobile, reducedMotion, total]
  );

  // Measure on mount and viewport resize
  useEffect(() => {
    measureTrackGeometry();
    syncVisualsToScroll(progressRef.current);

    if (typeof window === 'undefined') return undefined;
    let resizeObserver = null;
    if (window.ResizeObserver && viewportRef.current) {
      resizeObserver = new window.ResizeObserver(() => {
        measureTrackGeometry();
        syncVisualsToScroll(progressRef.current);
      });
      resizeObserver.observe(viewportRef.current);
    }
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [measureTrackGeometry, syncVisualsToScroll]);

  // Smooth one-shot Blackwhip tendril introduction sweep when entering viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || reducedMotion || hasStartedIntroRef.current) return undefined;
    if (typeof window === 'undefined' || !window.IntersectionObserver) return undefined;

    const runIntroSweep = () => {
      if (hasStartedIntroRef.current) return;
      hasStartedIntroRef.current = true;
      const startTs = performance.now();

      const step = (now) => {
        const u = easeOutCubic(Math.min(1, (now - startTs) / INTRO_DURATION_MS));
        introRef.current = u;
        setIntroProgress(u);
        syncVisualsToScroll(progressRef.current, u);
        if (u < 1) {
          introRafRef.current = window.requestAnimationFrame(step);
        } else {
          introRafRef.current = 0;
        }
      };
      introRafRef.current = window.requestAnimationFrame(step);
    };

    const observer = new window.IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          runIntroSweep();
        }
      },
      { rootMargin: '0px', threshold: 0.14 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (introRafRef.current) window.cancelAnimationFrame(introRafRef.current);
    };
  }, [reducedMotion, syncVisualsToScroll]);

  // Desktop & Tablet: GSAP ScrollTrigger pinned horizontal track scroll
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !total || reducedMotion || typeof window === 'undefined') {
      return undefined;
    }

    measureTrackGeometry();
    syncVisualsToScroll(0);

    const mm = gsap.matchMedia();

    const mountPinnedTrack = (scrollPerCard) => {
      const scrollSpan = total * scrollPerCard;
      const st = ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top top',
        end: () => `+=${scrollSpan}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => {
          measureTrackGeometry();
          syncVisualsToScroll(progressRef.current);
        },
        onToggle: (self) => setIsPinned(self.isActive),
        onUpdate: (self) => {
          if (self.progress > 0.015 && !hasStartedIntroRef.current) {
            hasStartedIntroRef.current = true;
            introRef.current = 1;
            setIntroProgress(1);
          }
          syncVisualsToScroll(self.progress);
        },
      });
      triggerRef.current = st;

      return () => {
        st.kill();
        if (triggerRef.current === st) triggerRef.current = null;
        setIsPinned(false);
      };
    };

    mm.add('(min-width: 1025px)', () => mountPinnedTrack(DESKTOP_SCROLL_PER_CARD_PX));
    mm.add('(min-width: 769px) and (max-width: 1024px)', () =>
      mountPinnedTrack(TABLET_SCROLL_PER_CARD_PX)
    );

    const refreshRaf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshRaf);
      mm.revert();
    };
  }, [measureTrackGeometry, reducedMotion, syncVisualsToScroll, total]);

  // Mobile horizontal touch-track scroll listener syncing Blackwhip to swipe position
  const handleMobileTrackScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || (!isMobile && !reducedMotion)) return;
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const p = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    syncVisualsToScroll(p, 1);
  }, [isMobile, reducedMotion, syncVisualsToScroll]);

  // Clicking a numbered stop dot scrolls to its ScrollTrigger progress (or mobile card)
  const scrollToCertificate = useCallback(
    (targetIdx) => {
      if (targetIdx < 0 || targetIdx >= total) return;

      const st = triggerRef.current;
      if (st && !isMobile && !reducedMotion) {
        const stopProgress =
          total > 1 ? 0.04 + (targetIdx / (total - 1)) * 0.84 : 0.5;
        const destY = st.start + (st.end - st.start) * stopProgress;
        window.scrollTo({ top: destY, behavior: 'smooth' });
        return;
      }

      const viewport = viewportRef.current;
      const cardEl = cardRefs.current[targetIdx];
      if (viewport && cardEl && viewport.scrollTo) {
        const destLeft = Math.max(
          0,
          cardEl.offsetLeft - (viewport.clientWidth - cardEl.offsetWidth) * 0.5
        );
        viewport.scrollTo({ left: destLeft, behavior: 'smooth' });
      }
      setActiveIndex(targetIdx);
    },
    [isMobile, reducedMotion, total]
  );

  if (!total) return null;

  const effectiveIntro = reducedMotion ? 1 : introProgress;
  const formattedPos = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  return (
    <section
      ref={sectionRef}
      className={`certifications section-shell section-surface-primary ${
        isPinned ? 'is-scroll-pinned' : ''
      }`}
      id="certifications"
      data-pinned={isPinned ? 'true' : 'false'}
      data-active-index={activeIndex}
      data-intro-extent={effectiveIntro.toFixed(2)}
    >
      <div className="cert-h-stage">
        <div className="container">
          <div className="cert-h-header-row">
            <SectionHeading label="Credentials" title="CERTIFICATIONS" />
            <div className="cert-h-status-group">
              <span className="cert-h-counter" aria-live="polite">
                {formattedPos}
              </span>
              <span className="cert-scroll-hint" aria-hidden="true">
                {isMobile || reducedMotion
                  ? 'Swipe horizontally to explore'
                  : 'Scroll down to move through credentials'}
              </span>
            </div>
          </div>
        </div>

        {/* Horizontal scroll track & continuous Blackwhip backbone */}
        <div
          ref={viewportRef}
          className="cert-h-viewport"
          onScroll={handleMobileTrackScroll}
          aria-label="Certifications horizontal scroll track"
        >
          <div ref={trackRef} className="cert-h-track">
            <ErrorBoundary fallback={null}>
              <BlackwhipConnections
                ref={blackwhipRef}
                totalCards={total}
                reducedMotion={reducedMotion}
              />
            </ErrorBoundary>

            {certifications.map((cert, idx) => {
              const revealThreshold = Math.min(0.85, idx * 0.24);
              const isRevealed = reducedMotion || effectiveIntro >= revealThreshold;

              return (
                <CertificationCard
                  key={cert.id}
                  cert={cert}
                  index={idx}
                  isRevealed={isRevealed}
                  isActive={idx === activeIndex}
                  cardRef={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  badgeRef={(el) => {
                    badgeRefs.current[idx] = el;
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Compact progress rail & stop selectors */}
        <div className="container cert-h-footer-controls">
          <div className="cert-h-progress-rail" aria-hidden="true">
            <div ref={progressFillRef} className="cert-h-progress-fill" />
          </div>

          <div className="cert-carousel-dots" role="tablist" aria-label="Certification stops">
            {certifications.map((cert, idx) => (
              <button
                key={cert.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Scroll to certificate ${idx + 1} of ${total}: ${cert.title}`}
                className={`cert-dot-btn ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => scrollToCertificate(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
