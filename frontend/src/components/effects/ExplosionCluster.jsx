import { memo, useEffect, useRef } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useSectionVisibility } from '../../hooks/useSectionVisibility';
import ExplosionParticle from './ExplosionParticle';
import {
  CLUSTER_ANCHORS,
  ISOLATED_SPARKLES,
  createClusterParticles,
  drawAmbientSparkle,
  drawStarburstCluster,
  stepAndDrawBursts,
} from './explosionPhysics';

/**
 * ExplosionCluster
 * Renders small, concentrated, star-shaped golden explosion clusters across the
 * landing hero viewport (#home). Animations sparkle independently with zero
 * cursor tracking or hover displacement.
 */
function ExplosionCluster({ burstsRef, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const isVisible = useSectionVisibility(containerRef);

  const shouldAnimateDesktop = !reducedMotion && !isMobile && isVisible;

  useEffect(() => {
    if (!shouldAnimateDesktop) return undefined;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.fillRect !== 'function') return undefined;

    let width = container.clientWidth || 1200;
    let height = container.clientHeight || 820;
    let scene = createClusterParticles(width, height);

    const resize = () => {
      width = container.clientWidth || 1200;
      height = container.clientHeight || 820;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = createClusterParticles(width, height);
    };
    resize();

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      if (document.visibilityState === 'hidden') {
        rafId = 0;
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // 1. Isolated tiny sparkles connecting the composition
      for (let i = 0; i < scene.ambientSparkles.length; i += 1) {
        drawAmbientSparkle(ctx, scene.ambientSparkles[i], tick);
      }

      // 2. Distributed small star-shaped golden clusters (independent twinkle)
      for (let c = 0; c < scene.clusters.length; c += 1) {
        drawStarburstCluster(ctx, scene.clusters[c], tick);
      }

      // 3. Click-triggered golden starburst bursts at click coordinates
      if (burstsRef?.current?.length) {
        stepAndDrawBursts(ctx, burstsRef.current);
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

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [shouldAnimateDesktop, burstsRef]);

  return (
    <div
      ref={containerRef}
      className={`explosion-cluster ${
        isMobile && !reducedMotion ? 'explosion-cluster--ambient' : ''
      } ${className}`.trim()}
      aria-hidden="true"
    >
      {/* Fallback / mobile / test-accessible star-shaped golden clusters */}
      {!shouldAnimateDesktop &&
        CLUSTER_ANCHORS.map((anchor, idx) => (
          <span
            key={anchor.id}
            className="explosion-star-cluster"
            style={{
              left: `${anchor.rx * 100}%`,
              top: `${anchor.ry * 100}%`,
              width: `${Math.round(anchor.size * 1.9)}px`,
              height: `${Math.round(anchor.size * 1.9)}px`,
              opacity: Number((anchor.intensity * 0.92).toFixed(2)),
              animationDelay: `${((idx % 5) * -0.9).toFixed(1)}s`,
            }}
          >
            <span className="explosion-star-halo" />
            <span className="explosion-star-ray explosion-star-ray--h" />
            <span className="explosion-star-ray explosion-star-ray--v" />
            <span className="explosion-star-ray explosion-star-ray--d1" />
            <span className="explosion-star-ray explosion-star-ray--d2" />
            <span className="explosion-star-core" />
          </span>
        ))}

      {!shouldAnimateDesktop &&
        ISOLATED_SPARKLES.map((sparkle, idx) => (
          <ExplosionParticle
            key={`${sparkle.rx}-${sparkle.ry}-${idx}`}
            x={sparkle.rx * 100}
            y={sparkle.ry * 100}
            size={sparkle.size * 1.5}
            tone={idx % 2 === 0 ? 'champagne' : 'gold'}
          />
        ))}

      {shouldAnimateDesktop && (
        <canvas ref={canvasRef} className="explosion-cluster-canvas" />
      )}
    </div>
  );
}

export default memo(ExplosionCluster);
