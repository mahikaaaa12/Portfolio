import { memo, useEffect, useRef } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useScrollSubscription } from '../../hooks/useScrollManager';

const PARTICLE_COUNT = 26;

/**
 * Global ambient cinematic backdrop:
 * - Subtle obsidian vignette & architectural lighting
 * - Ultra-lightweight requestAnimationFrame canvas with 26 glacial-blue motes
 * - Pauses when tab is hidden; renders static lighting on mobile or reduced motion
 */
function BackgroundEffects() {
  const canvasRef = useRef(null);
  const scrollOffsetRef = useRef(0);
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();

  const shouldAnimate = !reducedMotion && !isMobile;

  useScrollSubscription(({ progress }) => {
    scrollOffsetRef.current = progress;
  }, shouldAnimate);

  useEffect(() => {
    if (!shouldAnimate) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.fillRect !== 'function') return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const motes = Array.from({ length: PARTICLE_COUNT }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + (idx % 3) * 0.55,
      vy: -0.12 - (idx % 4) * 0.06,
      vx: ((idx % 2 === 0 ? 1 : -1) * (0.04 + (idx % 3) * 0.03)),
      alpha: 0.14 + (idx % 5) * 0.05,
      phase: idx * 0.7,
    }));

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      if (document.visibilityState === 'hidden') {
        rafId = 0;
        return;
      }

      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      const parallaxShift = scrollOffsetRef.current * 40;

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx + Math.sin(tick + m.phase) * 0.08;
        m.y += m.vy;

        if (m.y < -12) m.y = height + 12;
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const drawY = (m.y - parallaxShift + height) % height;
        const pulse = m.alpha * (0.75 + 0.25 * Math.sin(tick * 1.4 + m.phase));

        ctx.fillStyle = `rgba(142, 223, 255, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, drawY, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else if (document.visibilityState === 'hidden' && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [shouldAnimate]);

  return (
    <div className="global-bg-effects" aria-hidden="true">
      <div className="global-bg-vignette" />
      <div className="global-bg-ember-halo" />
      <div className="global-bg-ice-halo" />
      {shouldAnimate && <canvas ref={canvasRef} className="global-bg-canvas" />}
    </div>
  );
}

export default memo(BackgroundEffects);
