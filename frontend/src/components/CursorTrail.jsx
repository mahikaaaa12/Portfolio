import { useEffect, useRef } from 'react';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { useReducedMotionPref } from '../hooks/useReducedMotion';

export default function CursorTrail() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();

  const isEnabled = !reducedMotion && !isMobile;

  useEffect(() => {
    if (!isEnabled) return undefined;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const rootStyles = window.getComputedStyle(document.documentElement);
    const accentRgb =
      rootStyles.getPropertyValue('--color-accent-primary-rgb').trim() || '255, 135, 61';
    const accentHex =
      rootStyles.getPropertyValue('--color-accent-primary').trim() || '#FF873D';

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const particles = [];
    let mx = -200;
    let my = -200;
    let rafId = 0;

    const handleMouseMove = (event) => {
      mx = event.clientX;
      my = event.clientY;
    };
    document.addEventListener('mousemove', handleMouseMove, { passive: true });

    const createParticle = (x, y) => ({
      x,
      y,
      size: Math.random() * 3.5 + 1,
      alpha: 0.6,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4,
    });

    const loop = () => {
      if (document.visibilityState === 'hidden') {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (mx > 0 && particles.length < 48) {
        particles.push(createParticle(mx, my));
      }
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.028;
        p.size *= 0.96;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = `rgba(${accentRgb},${p.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = accentHex;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      } else if (document.visibilityState === 'hidden' && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return <canvas id="cursorCanvas" ref={canvasRef} aria-hidden="true" />;
}
