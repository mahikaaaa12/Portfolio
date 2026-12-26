import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  DEFAULT_SECTION_IDS,
  ICE_FLOWER_TRANSITIONS,
  ScrollManagerContext,
  readScrollSnapshot,
} from '../../hooks/useScrollManager';

function resolveActiveSection(sectionIds, y) {
  if (typeof document === 'undefined' || !sectionIds.length) return '';
  let current = '';
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && y >= el.offsetTop - 130) {
      current = id;
    }
  }
  return current;
}

/**
 * Central scroll-progress and bidirectional section-transition coordinator.
 * - Maintains one passive scroll + resize listener throttled via requestAnimationFrame.
 * - Tracks Ice Flower section transitions (0..6) via IntersectionObserver so scrolling
 *   down crumbles 2 petals per section entry and scrolling back up restores those exact
 *   petals in reverse order without flickering within a section.
 */
export default function ScrollManager({
  children,
  sectionIds = DEFAULT_SECTION_IDS,
}) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const snapshotRef = useRef({ y: 0, maxScroll: 1, progress: 0, velocity: 0 });
  const subscribersRef = useRef(new Set());
  const currentStepRef = useRef(0);

  const [completedTransitions, setCompletedTransitions] = useState(0);
  const [flags, setFlags] = useState(() => ({
    isScrolled: false,
    hideHeroScrollHint: false,
    showBackToTop: false,
    activeSection: '',
  }));

  const setTransitionStep = useCallback((step) => {
    const clamped = Math.max(0, Math.min(ICE_FLOWER_TRANSITIONS.length, step));
    currentStepRef.current = clamped;
    setCompletedTransitions((prev) => (prev === clamped ? prev : clamped));
  }, []);

  const completeTransition = useCallback(
    (step) => {
      setTransitionStep(step);
    },
    [setTransitionStep]
  );

  const subscribeScroll = useCallback((listener) => {
    subscribersRef.current.add(listener);
    listener(snapshotRef.current);
    return () => {
      subscribersRef.current.delete(listener);
    };
  }, []);

  const getScrollSnapshot = useCallback(() => snapshotRef.current, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const next = readScrollSnapshot(snapshotRef.current.y);
      snapshotRef.current = next;

      document.documentElement.style.setProperty(
        '--scroll-progress',
        next.progress.toFixed(4)
      );

      subscribersRef.current.forEach((listener) => {
        listener(next);
      });

      const nextIsScrolled = next.y > 60;
      const nextHideHint = next.y > 80;
      const nextShowTop = next.y > 400;
      const nextActive = isHome ? resolveActiveSection(sectionIds, next.y) : '';

      setFlags((prev) => {
        if (
          prev.isScrolled === nextIsScrolled &&
          prev.hideHeroScrollHint === nextHideHint &&
          prev.showBackToTop === nextShowTop &&
          prev.activeSection === nextActive
        ) {
          return prev;
        }
        return {
          isScrolled: nextIsScrolled,
          hideHeroScrollHint: nextHideHint,
          showBackToTop: nextShowTop,
          activeSection: nextActive,
        };
      });
    };

    const scheduleMeasure = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isHome, sectionIds]);

  // Observe Home sections bidirectionally via IntersectionObserver
  useEffect(() => {
    if (!isHome || typeof window === 'undefined' || !window.IntersectionObserver) {
      return undefined;
    }

    const elementToStep = new Map();
    const visibleSteps = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i];
          const step = elementToStep.get(entry.target);
          if (step === undefined) continue;

          if (entry.isIntersecting) {
            visibleSteps.add(step);
          } else {
            visibleSteps.delete(step);
          }
        }

        if (visibleSteps.size === 0) {
          return;
        }

        let highestVisible = 0;
        visibleSteps.forEach((step) => {
          if (step > highestVisible) {
            highestVisible = step;
          }
        });

        if (highestVisible !== currentStepRef.current) {
          setTransitionStep(highestVisible);
        }
      },
      {
        rootMargin: '-20% 0px -24% 0px',
        threshold: 0.05,
      }
    );

    const homeEl = document.getElementById('home');
    if (homeEl) {
      elementToStep.set(homeEl, 0);
      observer.observe(homeEl);
    }

    ICE_FLOWER_TRANSITIONS.forEach((transition) => {
      transition.selectors.forEach((selectorId) => {
        const el = document.getElementById(selectorId);
        if (el) {
          elementToStep.set(el, transition.step);
          observer.observe(el);
        }
      });
    });

    return () => observer.disconnect();
  }, [isHome, setTransitionStep]);

  // Re-measure shortly after route changes so scrollHeight stays accurate
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const rafId = window.requestAnimationFrame(() => {
      const next = readScrollSnapshot(snapshotRef.current.y);
      snapshotRef.current = next;
      document.documentElement.style.setProperty(
        '--scroll-progress',
        next.progress.toFixed(4)
      );
      subscribersRef.current.forEach((listener) => listener(next));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [location.pathname, location.hash]);

  const value = useMemo(
    () => ({
      ...flags,
      completedTransitions,
      setTransitionStep,
      completeTransition,
      subscribeScroll,
      getScrollSnapshot,
    }),
    [
      flags,
      completedTransitions,
      setTransitionStep,
      completeTransition,
      subscribeScroll,
      getScrollSnapshot,
    ]
  );

  return (
    <ScrollManagerContext.Provider value={value}>
      {children}
    </ScrollManagerContext.Provider>
  );
}
