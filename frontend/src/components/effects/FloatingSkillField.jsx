import { memo, useEffect, useRef } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useSectionVisibility } from '../../hooks/useSectionVisibility';

const ORBIT_MOTES = 18;

/**
 * Zero Gravity-inspired Glacial Blue (#8EDFFF) ambient orbital field for SkillsSection.
 * Pauses requestAnimationFrame when section leaves the viewport and falls back to
 * static orbital vector geometry on mobile and prefers-reduced-motion.
 */
function FloatingSkillField({ children, className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const isVisible = useSectionVisibility(wrapRef);

  const shouldAnimate = !reducedMotion && !isMobile && isVisible;

  useEffect(() => {
    if (!shouldAnimate) return undefined;
    const container = wrapRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.fillRect !== 'function') return undefined;

    let width = container.clientWidth || 1000;
    let height = container.clientHeight || 520;

    const resize = () => {
      width = container.clientWidth || 1000;
      height = container.clientHeight || 520;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const motes = Array.from({ length: ORBIT_MOTES }, (_, idx) => ({
      x: ((idx + 0.5) / ORBIT_MOTES) * width,
      baseY: (0.15 + ((idx * 37) % 70) / 100) * height,
      radius: 1.4 + (idx % 3) * 0.65,
      amp: 12 + (idx % 4) * 6,
      speed: 0.008 + (idx % 5) * 0.003,
      phase: idx * 0.85,
      ring: idx % 4 === 0,
    }));

    let rafId = 0;
    let tick = 0;

    const loop = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        const y = m.baseY + Math.sin(tick * m.speed + m.phase) * m.amp;
        const x = m.x + Math.cos(tick * m.speed * 0.6 + m.phase) * 8;

        ctx.strokeStyle = 'rgba(142, 223, 255, 0.24)';
        ctx.fillStyle = 'rgba(142, 223, 255, 0.35)';

        if (m.ring) {
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, m.radius * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, m.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [shouldAnimate]);

  return (
    <div ref={wrapRef} className={`floating-skill-field ${className}`.trim()}>
      <svg
        className="floating-skill-orbits"
        viewBox="0 0 1200 600"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <ellipse
          cx="600"
          cy="300"
          rx="520"
          ry="210"
          stroke="rgba(142, 223, 255, 0.08)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <ellipse
          cx="600"
          cy="300"
          rx="360"
          ry="135"
          stroke="rgba(142, 223, 255, 0.06)"
          strokeWidth="1"
        />
      </svg>

      {shouldAnimate && (
        <canvas
          ref={canvasRef}
          className="floating-skill-canvas"
          aria-hidden="true"
        />
      )}

      <div className="floating-skill-content">{children}</div>
    </div>
  );
}

export default memo(FloatingSkillField);
