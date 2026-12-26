import { memo, useCallback, useEffect, useRef } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { createBurstParticles } from './explosionPhysics';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [role="link"]';

/**
 * SparkBurst
 * Attaches click-to-explode handling across the landing page hero area while
 * ignoring clicks on navigation links, CTA buttons, and interactive controls.
 * Triggers a concentrated golden flash, sharp H/V light rays, tiny golden particles,
 * and brief champagne-gold glow at exact click coordinates.
 */
function SparkBurst({ targetRef, burstsRef, containerRef, className = '' }) {
  const pulseRef = useRef(null);
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();

  const isEnabled = !reducedMotion && !isMobile;

  const triggerBurst = useCallback(
    (clientX, clientY) => {
      const boundsEl = containerRef?.current || targetRef?.current;
      if (!isEnabled || !boundsEl) return;

      const rect = boundsEl.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (burstsRef?.current) {
        if (burstsRef.current.length >= 14) {
          burstsRef.current.shift();
        }
        burstsRef.current.push(createBurstParticles(x, y));
      }

      if (pulseRef.current) {
        const pulseEl = pulseRef.current;
        pulseEl.style.left = `${x}px`;
        pulseEl.style.top = `${y}px`;
        pulseEl.classList.remove('is-bursting');
        void pulseEl.offsetWidth;
        pulseEl.classList.add('is-bursting');
      }
    },
    [burstsRef, containerRef, targetRef, isEnabled]
  );

  useEffect(() => {
    const host = targetRef?.current;
    if (!host || !isEnabled) return undefined;

    const handleHostClick = (event) => {
      if (event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }
      triggerBurst(event.clientX, event.clientY);
    };

    host.addEventListener('click', handleHostClick);
    return () => host.removeEventListener('click', handleHostClick);
  }, [targetRef, triggerBurst, isEnabled]);

  if (!isEnabled) return null;

  return (
    <div
      className={`spark-burst-layer ${className}`.trim()}
      aria-hidden="true"
    >
      <span ref={pulseRef} className="spark-burst-pulse" />
    </div>
  );
}

export default memo(SparkBurst);
