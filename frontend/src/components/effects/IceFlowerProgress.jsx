import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import {
  ICE_FLOWER_TRANSITIONS,
  getCrumbledPetalSet,
  useScrollManager,
} from '../../hooks/useScrollManager';
import IceFlowerGlyph from './IceFlowerGlyph';

const FLOWER_INDICES = [0, 1, 2];
const PETAL_ANGLES_RAD = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
const SHARD_COLORS = ['142, 223, 255', '232, 237, 245', '167, 139, 250'];

function createPetalShards(originX, originY, petalIndex) {
  const baseAngle = PETAL_ANGLES_RAD[petalIndex] || 0;
  const count = 8;

  return Array.from({ length: count }, (_, idx) => {
    const spread = (idx / count - 0.5) * 0.9 + (Math.random() - 0.5) * 0.3;
    const angle = baseAngle + spread;
    const speed = 0.7 + Math.random() * 1.4;
    const radialOrigin = 10 + Math.random() * 16;

    return {
      mode: 'scatter',
      x: originX + Math.cos(baseAngle) * radialOrigin + (Math.random() - 0.5) * 5,
      y: originY + Math.sin(baseAngle) * radialOrigin + (Math.random() - 0.5) * 5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.15,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      size: 2.4 + Math.random() * 3.8,
      skew: 0.45 + Math.random() * 0.45,
      life: 1,
      decay: 0.015 + Math.random() * 0.012,
      color: SHARD_COLORS[idx % SHARD_COLORS.length],
    };
  });
}

function createRestoreShards(originX, originY, petalIndex) {
  const baseAngle = PETAL_ANGLES_RAD[petalIndex] || 0;
  const count = 8;

  return Array.from({ length: count }, (_, idx) => {
    const spread = (idx / count - 0.5) * 0.95 + (Math.random() - 0.5) * 0.25;
    const scatterAngle = baseAngle + spread;
    const startDist = 26 + Math.random() * 18;
    const targetDist = 8 + Math.random() * 14;

    const startX = originX + Math.cos(scatterAngle) * startDist;
    const startY = originY + Math.sin(scatterAngle) * startDist + 14;
    const targetX = originX + Math.cos(baseAngle) * targetDist;
    const targetY = originY + Math.sin(baseAngle) * targetDist;

    return {
      mode: 'gather',
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      progress: 0,
      speed: 0.048 + Math.random() * 0.02,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.12,
      size: 2.4 + Math.random() * 3.6,
      skew: 0.45 + Math.random() * 0.45,
      life: 0.25,
      color: SHARD_COLORS[idx % SHARD_COLORS.length],
    };
  });
}

/**
 * Shared, persistent 3-Ice-Flower arrangement mounted once at the App root.
 * - Exactly 3 four-petal crystalline ice flowers (12 petals total)
 * - Deterministic bidirectional coordination with ScrollManager's 6 section transitions:
 *   downward crumbles 2 petals per entry; upward restores the exact 2 petals in reverse order
 *   via reverse crystalline shard gathering.
 */
function IceFlowerProgress() {
  const { completedTransitions } = useScrollManager();
  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();

  const containerRef = useRef(null);
  const flowerRefs = useRef([]);
  const canvasRef = useRef(null);
  const shardsRef = useRef([]);
  const rafIdRef = useRef(0);
  const prevStepRef = useRef(completedTransitions);
  const activeTimersRef = useRef(new Set());

  const [crackingKeys, setCrackingKeys] = useState(() => new Set());
  const [gatheringKeys, setGatheringKeys] = useState(() => new Set());
  const [restoringKeys, setRestoringKeys] = useState(() => new Set());

  const isStatic = reducedMotion || isMobile;

  const scheduleTimer = useCallback((fn, delay) => {
    const id = window.setTimeout(() => {
      activeTimersRef.current.delete(id);
      fn();
    }, delay);
    activeTimersRef.current.add(id);
    return id;
  }, []);

  const getFlowerCenter = useCallback((flowerIndex) => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    const flowerEl = flowerRefs.current[flowerIndex];
    if (flowerEl && containerRect && containerRect.width > 0) {
      const r = flowerEl.getBoundingClientRect();
      return {
        ox: r.left - containerRect.left + r.width * 0.5,
        oy: r.top - containerRect.top + r.height * 0.5,
      };
    }
    return { ox: 48, oy: 42 + flowerIndex * 84 };
  }, []);

  const startShardLoop = useCallback(() => {
    if (rafIdRef.current || isStatic) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.fillRect !== 'function') return;

    const width = containerRef.current?.clientWidth || 96;
    const height = containerRef.current?.clientHeight || 260;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const step = () => {
      ctx.clearRect(0, 0, width, height);
      const shards = shardsRef.current;

      for (let i = shards.length - 1; i >= 0; i -= 1) {
        const s = shards[i];

        if (s.mode === 'gather') {
          s.progress = Math.min(1, s.progress + s.speed);
          const eased = 1 - Math.pow(1 - s.progress, 3);
          s.x = s.startX + (s.targetX - s.startX) * eased;
          s.y = s.startY + (s.targetY - s.startY) * eased;
          s.rot += s.vRot;
          s.life = s.progress < 0.8 ? 0.3 + s.progress * 0.85 : (1 - s.progress) * 4.5;

          if (s.progress >= 1) {
            shards.splice(i, 1);
            continue;
          }
        } else {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.985;
          s.vy += 0.042;
          s.rot += s.vRot;
          s.life = Math.max(0, s.life - s.decay);

          if (s.life <= 0) {
            shards.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = `rgba(${s.color}, ${Math.min(1, s.life * 0.88).toFixed(3)})`;
        ctx.strokeStyle = `rgba(232, 237, 245, ${Math.min(1, s.life * 0.7).toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * s.skew, 0);
        ctx.lineTo(0, s.size * 0.75);
        ctx.lineTo(-s.size * 0.5, s.size * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (shardsRef.current.length > 0) {
        rafIdRef.current = window.requestAnimationFrame(step);
      } else {
        rafIdRef.current = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [isStatic]);

  // Handle bidirectional transitions (downward crumble & upward reverse fragmentation)
  useEffect(() => {
    const prev = prevStepRef.current;
    if (completedTransitions === prev) return;
    prevStepRef.current = completedTransitions;

    if (completedTransitions > prev) {
      const newlyDestroyed = [];
      for (let i = 0; i < ICE_FLOWER_TRANSITIONS.length; i += 1) {
        const t = ICE_FLOWER_TRANSITIONS[i];
        if (t.step > prev && t.step <= completedTransitions) {
          t.petals.forEach((p) => newlyDestroyed.push(p));
        }
      }

      if (isStatic || newlyDestroyed.length === 0) return;

      const keys = newlyDestroyed.map(
        ({ flowerIndex, petalIndex }) => `${flowerIndex}-${petalIndex}`
      );

      scheduleTimer(() => {
        setGatheringKeys((curr) => {
          const next = new Set(curr);
          keys.forEach((k) => next.delete(k));
          return next;
        });
        setCrackingKeys((curr) => {
          const next = new Set(curr);
          keys.forEach((k) => next.add(k));
          return next;
        });
      }, 0);

      scheduleTimer(() => {
        setCrackingKeys((curr) => {
          const next = new Set(curr);
          keys.forEach((k) => next.delete(k));
          return next;
        });

        newlyDestroyed.forEach(({ flowerIndex, petalIndex }) => {
          const { ox, oy } = getFlowerCenter(flowerIndex);
          shardsRef.current.push(...createPetalShards(ox, oy, petalIndex));
        });

        startShardLoop();
      }, 220);
      return;
    }

    // Upward scroll: restore petals in exact reverse order of destruction
    const newlyRestored = [];
    for (let i = ICE_FLOWER_TRANSITIONS.length - 1; i >= 0; i -= 1) {
      const t = ICE_FLOWER_TRANSITIONS[i];
      if (t.step <= prev && t.step > completedTransitions) {
        for (let p = t.petals.length - 1; p >= 0; p -= 1) {
          newlyRestored.push(t.petals[p]);
        }
      }
    }

    if (isStatic || newlyRestored.length === 0) return;

    const keys = newlyRestored.map(
      ({ flowerIndex, petalIndex }) => `${flowerIndex}-${petalIndex}`
    );

    scheduleTimer(() => {
      setCrackingKeys((curr) => {
        const next = new Set(curr);
        keys.forEach((k) => next.delete(k));
        return next;
      });
      setGatheringKeys((curr) => {
        const next = new Set(curr);
        keys.forEach((k) => next.add(k));
        return next;
      });

      newlyRestored.forEach(({ flowerIndex, petalIndex }) => {
        const { ox, oy } = getFlowerCenter(flowerIndex);
        shardsRef.current.push(...createRestoreShards(ox, oy, petalIndex));
      });

      startShardLoop();
    }, 0);

    scheduleTimer(() => {
      setGatheringKeys((curr) => {
        const next = new Set(curr);
        keys.forEach((k) => next.delete(k));
        return next;
      });
      setRestoringKeys((curr) => {
        const next = new Set(curr);
        keys.forEach((k) => next.add(k));
        return next;
      });
    }, 320);

    scheduleTimer(() => {
      setRestoringKeys((curr) => {
        const next = new Set(curr);
        keys.forEach((k) => next.delete(k));
        return next;
      });
    }, 580);
  }, [completedTransitions, isStatic, getFlowerCenter, scheduleTimer, startShardLoop]);

  useEffect(() => {
    const timers = activeTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  }, []);

  const crumbledSet = useMemo(
    () => getCrumbledPetalSet(completedTransitions),
    [completedTransitions]
  );

  const flowerSize = isMobile ? 34 : 58;
  const allTwelveCrumbled = completedTransitions >= ICE_FLOWER_TRANSITIONS.length;

  return (
    <aside
      ref={containerRef}
      className={`ice-flower-progress ${isStatic ? 'ice-flower-progress--static' : ''}`}
      data-completed-transitions={completedTransitions}
      data-intact-petals={Math.max(0, 12 - crumbledSet.size)}
      aria-hidden="true"
    >
      {!isStatic && (
        <canvas ref={canvasRef} className="ice-flower-shard-canvas" />
      )}

      <div className="ice-flower-triad">
        {FLOWER_INDICES.map((flowerIndex) => {
          const petalStates = [0, 1, 2, 3].map((petalIndex) => {
            const key = `${flowerIndex}-${petalIndex}`;
            if (crackingKeys.has(key)) return 'cracking';
            if (crumbledSet.has(key) || gatheringKeys.has(key)) return 'crumbled';
            if (restoringKeys.has(key)) return 'restoring';
            return 'intact';
          });

          const intactCount = petalStates.filter((s) => s !== 'crumbled').length;

          return (
            <div
              key={flowerIndex}
              ref={(el) => {
                flowerRefs.current[flowerIndex] = el;
              }}
              className={`ice-flower-node ice-flower-node--slot-${flowerIndex}`}
              data-flower-index={flowerIndex}
              data-intact-count={intactCount}
            >
              <IceFlowerGlyph
                size={flowerSize}
                petalStates={petalStates}
                allCrumbled={allTwelveCrumbled && intactCount === 0}
              />
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default memo(IceFlowerProgress);
