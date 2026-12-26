import { memo, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useSectionVisibility } from '../../hooks/useSectionVisibility';
import { useScrollSubscription } from '../../hooks/useScrollManager';

const SMOKE_PUFFS = 16;

/**
 * Deku's Smokescreen-inspired volumetric purple fog layer (#A78BFA, #6550A4, #C4B5FD).
 * Supports both 'ambient' mode (archive header) and 'reveal' mode (5-second cinematic
 * concealment + outward edge dissipation in Featured Projects).
 */
function SmokeTransition({
  mode = 'ambient',
  revealPhase = 'revealed',
  secondsRemaining = 0,
  onBypass = null,
  className = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const leftPlumeRef = useRef(null);
  const rightPlumeRef = useRef(null);

  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const isVisible = useSectionVisibility(wrapRef);

  const isRevealMode = mode === 'reveal';
  const isDense = isRevealMode && (revealPhase === 'idle' || revealPhase === 'obscured');
  const isDissipating = isRevealMode && revealPhase === 'dissipating';
  const shouldRunCanvas =
    isRevealMode &&
    !reducedMotion &&
    !isMobile &&
    isVisible &&
    (isDense || isDissipating);

  useScrollSubscription(({ progress }) => {
    if (reducedMotion || isMobile || !isVisible || isDense || isDissipating) return;
    if (leftPlumeRef.current) {
      const shift = ((progress - 0.5) * 42).toFixed(1);
      leftPlumeRef.current.style.transform = `translate3d(${shift}px, 0, 0)`;
    }
    if (rightPlumeRef.current) {
      const shift = ((0.5 - progress) * 34).toFixed(1);
      rightPlumeRef.current.style.transform = `translate3d(${shift}px, 0, 0)`;
    }
  }, !reducedMotion && !isMobile && isVisible);

  useEffect(() => {
    if (!shouldRunCanvas) return undefined;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.fillRect !== 'function') return undefined;

    let width = wrap.clientWidth || 1200;
    let height = wrap.clientHeight || 720;

    const resize = () => {
      width = wrap.clientWidth || 1200;
      height = wrap.clientHeight || 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const puffs = Array.from({ length: SMOKE_PUFFS }, (_, idx) => {
      const lane = idx % 3;
      const color =
        lane === 0
          ? '167, 139, 250' // #A78BFA main smoke
          : lane === 1
            ? '101, 80, 164' // #6550A4 deep purple
            : '196, 181, 253'; // #C4B5FD secondary mist

      return {
        x: ((idx + 0.5) / SMOKE_PUFFS) * width,
        y: (0.14 + ((idx * 31) % 72) / 100) * height,
        r: 150 + (idx % 4) * 65,
        vx: ((idx % 2 === 0 ? 1 : -1) * (0.28 + (idx % 3) * 0.14)),
        vy: Math.sin(idx) * 0.16,
        alpha: 0.28 + (idx % 4) * 0.12,
        phase: idx * 0.9,
        color,
        side: idx % 2 === 0 ? -1 : 1,
      };
    });

    let rafId = 0;
    let tick = 0;
    let dissipationFactor = 0;

    const loop = () => {
      tick += 0.018;
      if (isDissipating) {
        dissipationFactor = Math.min(1, dissipationFactor + 0.016);
      } else {
        dissipationFactor = Math.max(0, dissipationFactor - 0.02);
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < puffs.length; i += 1) {
        const p = puffs[i];
        p.x += p.vx + p.side * dissipationFactor * 3.4;
        p.y += p.vy + Math.sin(tick + p.phase) * 0.25;

        if (!isDissipating) {
          if (p.x < -p.r) p.x = width + p.r;
          if (p.x > width + p.r) p.x = -p.r;
        }

        const effectiveAlpha = p.alpha * (1 - dissipationFactor * 0.85);
        if (effectiveAlpha <= 0.01) continue;

        if (typeof ctx.createRadialGradient === 'function') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(${p.color}, ${effectiveAlpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(101, 80, 164, ${(effectiveAlpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(9, 11, 16, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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
  }, [shouldRunCanvas, isDissipating]);

  return (
    <div
      ref={wrapRef}
      className={`smoke-transition smoke-transition--${mode} smoke-transition--phase-${revealPhase} ${className}`.trim()}
      data-phase={revealPhase}
    >
      {/* Layered volumetric purple-grey CSS fog banks */}
      <div
        ref={leftPlumeRef}
        className="smoke-transition-plume smoke-transition-plume--primary"
        aria-hidden="true"
      />
      <div
        ref={rightPlumeRef}
        className="smoke-transition-plume smoke-transition-plume--secondary"
        aria-hidden="true"
      />
      <div className="smoke-transition-plume smoke-transition-plume--core" aria-hidden="true" />
      <div className="smoke-transition-veil" aria-hidden="true" />

      {shouldRunCanvas && (
        <canvas ref={canvasRef} className="smoke-transition-canvas" aria-hidden="true" />
      )}

      {/* Accessible immediate bypass & countdown status during 5-second reveal */}
      {isRevealMode && (isDense || isDissipating) && onBypass && (
        <div className="smoke-reveal-hud" role="region" aria-label="Smokescreen reveal control">
          <div className="smoke-reveal-status" aria-live="polite">
            <span className="smoke-reveal-dot" aria-hidden="true" />
            <span>
              {isDissipating
                ? 'Smokescreen dissipating — shields emerging…'
                : revealPhase === 'obscured'
                  ? `Smokescreen active · revealing in ${Math.max(1, secondsRemaining)}s`
                  : 'Smokescreen active · enter section to start 5s reveal'}
            </span>
          </div>

          <button
            type="button"
            className="btn smoke-bypass-btn"
            onClick={onBypass}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Reveal Projects Now</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(SmokeTransition);
