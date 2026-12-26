import { memo, useEffect, useRef, useState } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useSectionVisibility } from '../../hooks/useSectionVisibility';
import {
  AI_STATES,
  createAutonomousSimulation,
  stepAutonomousSimulation,
} from './divineDogsAI';
import { renderDivineDogsScene } from './divineDogs3DRenderer';

/**
 * Megumi's Divine Dogs (Stylized 3D Game Characters with Autonomous AI Movement)
 * - Runs completely autonomously whenever the Contact section is visible (zero user input required).
 * - Renders true 3D yaw-rotated skeletal capsules, textured fur clumps, stride-locked paw kinematics,
 *   golden eyes, red forehead markings, and soft ground shadows on a single optimized 2D-3D Canvas.
 * - Pauses cleanly when scrolled out of view and preserves saved state/positions upon return.
 */
function DivineDogs({ className = '' }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const simRef = useRef(null);

  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const isVisible = useSectionVisibility(stageRef, {
    rootMargin: '40px 0px',
    threshold: 0.05,
  });

  const [dogStates, setDogStates] = useState({
    black: AI_STATES.WALKING,
    white: AI_STATES.IDLE,
  });

  const shouldAnimate = !reducedMotion && isVisible;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = stage.clientWidth || 1040;
    let height = stage.clientHeight || (isMobile ? 124 : 184);

    if (!simRef.current) {
      simRef.current = createAutonomousSimulation(width, isMobile);
    }

    const resize = () => {
      width = stage.clientWidth || 1040;
      height = stage.clientHeight || (isMobile ? 124 : 184);
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderDivineDogsScene(ctx, simRef.current, width, height, isMobile);
    };

    resize();

    if (!shouldAnimate) {
      // Static grounded 3D frame when reduced-motion is preferred or section is paused off-screen
      renderDivineDogsScene(ctx, simRef.current, width, height, isMobile);
      return undefined;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now) => {
      if (document.visibilityState === 'hidden') {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const sim = simRef.current;
      stepAutonomousSimulation(sim, dt, width, isMobile);
      renderDivineDogsScene(ctx, sim, width, height, isMobile);

      setDogStates((prev) => {
        if (prev.black === sim.black.state && prev.white === sim.white.state) {
          return prev;
        }
        return {
          black: sim.black.state,
          white: sim.white.state,
        };
      });

      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      } else if (document.visibilityState === 'hidden' && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [shouldAnimate, isMobile]);

  return (
    <div
      ref={stageRef}
      className={`divine-dogs-stage ${
        isVisible ? 'is-entered' : ''
      } ${isMobile ? 'divine-dogs-stage--mobile' : ''} ${className}`.trim()}
      data-autonomous="true"
      data-paused={shouldAnimate ? 'false' : 'true'}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="divine-dogs-canvas" />

      {/* Lightweight read-only telemetry nodes for companion identity & autonomous state verification */}
      <div
        className="divine-dog-companion divine-dog-companion--black"
        data-dog="black"
        data-dog-state={dogStates.black}
      />
      <div
        className="divine-dog-companion divine-dog-companion--white"
        data-dog="white"
        data-dog-state={dogStates.white}
      />
    </div>
  );
}

export default memo(DivineDogs);
