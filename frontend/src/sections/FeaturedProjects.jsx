import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECTS_REVEAL_CONFIG,
  ZANPAKUTO_SEQUENCE_CONFIG,
  ZANPAKUTO_STATES,
  projects,
  zanpakutoShowcaseProjects,
} from '../data/projects';
import { useReducedMotionPref } from '../hooks/useReducedMotion';
import ErrorBoundary from '../components/ErrorBoundary';
import SectionHeading from '../components/SectionHeading';
import { SmokeTransition, ZanpakutoProjects } from '../components/effects';

const ALL_INDICES = zanpakutoShowcaseProjects.map((_, idx) => idx);

export default function FeaturedProjects({
  revealDurationMs = PROJECTS_REVEAL_CONFIG.revealDurationMs,
  dissipateDurationMs = PROJECTS_REVEAL_CONFIG.dissipateDurationMs,
  initialPauseMs = ZANPAKUTO_SEQUENCE_CONFIG.initialPauseMs,
  unsheatheIntervalMs = ZANPAKUTO_SEQUENCE_CONFIG.unsheatheIntervalMs,
  unsheatheDurationMs = ZANPAKUTO_SEQUENCE_CONFIG.unsheatheDurationMs,
}) {
  const reducedMotion = useReducedMotionPref();
  const isStaticMode =
    reducedMotion ||
    typeof window === 'undefined' ||
    !window.IntersectionObserver;

  const sectionRef = useRef(null);
  const observerRef = useRef(null);
  const smokeTimersRef = useRef([]);
  const swordTimersRef = useRef([]);
  const scheduleSwordDrawRef = useRef(null);

  const hasCompletedSmokeRef = useRef(isStaticMode);
  const hasStartedSequenceRef = useRef(isStaticMode);
  const smokeCountdownActiveRef = useRef(false);
  const animationStateRef = useRef(
    isStaticMode
      ? ZANPAKUTO_STATES.ALL_SWORDS_REVEALED
      : ZANPAKUTO_STATES.SMOKE_VISIBLE
  );
  const startedSwordsRef = useRef(new Set(isStaticMode ? ALL_INDICES : []));
  const settledSwordsRef = useRef(new Set(isStaticMode ? ALL_INDICES : []));

  const [animationState, setAnimationState] = useState(() =>
    isStaticMode
      ? ZANPAKUTO_STATES.ALL_SWORDS_REVEALED
      : ZANPAKUTO_STATES.SMOKE_VISIBLE
  );
  const [smokeCountdownActive, setSmokeCountdownActive] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(() =>
    isStaticMode ? 0 : Math.ceil(revealDurationMs / 1000)
  );
  const [emergedIndices, setEmergedIndices] = useState(() =>
    isStaticMode ? ALL_INDICES : []
  );
  const [settledIndices, setSettledIndices] = useState(() =>
    isStaticMode ? ALL_INDICES : []
  );
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const clearSmokeTimers = useCallback(() => {
    smokeTimersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    smokeTimersRef.current = [];
  }, []);

  const clearSwordTimers = useCallback(() => {
    swordTimersRef.current.forEach((id) => {
      window.clearTimeout(id);
    });
    swordTimersRef.current = [];
  }, []);

  const setAnimationStateSafe = useCallback((nextState) => {
    animationStateRef.current = nextState;
    setAnimationState(nextState);
  }, []);

  const setCountdownActiveSafe = useCallback((active) => {
    smokeCountdownActiveRef.current = active;
    setSmokeCountdownActive(active);
  }, []);

  const scheduleSwordDraw = useCallback(
    (index) => {
      if (index >= zanpakutoShowcaseProjects.length) return;
      if (startedSwordsRef.current.has(index)) return;

      startedSwordsRef.current.add(index);
      setAnimationStateSafe(ZANPAKUTO_STATES.UNSHEATHING);
      setEmergedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));

      const settleTimer = window.setTimeout(() => {
        settledSwordsRef.current.add(index);
        setSettledIndices((prev) =>
          prev.includes(index) ? prev : [...prev, index]
        );

        if (
          settledSwordsRef.current.size >= zanpakutoShowcaseProjects.length &&
          animationStateRef.current !== ZANPAKUTO_STATES.PROJECT_DETAILS_OPEN
        ) {
          setAnimationStateSafe(ZANPAKUTO_STATES.ALL_SWORDS_REVEALED);
        }
      }, unsheatheDurationMs);

      swordTimersRef.current.push(settleTimer);

      if (index + 1 < zanpakutoShowcaseProjects.length) {
        const nextTimer = window.setTimeout(() => {
          scheduleSwordDrawRef.current?.(index + 1);
        }, unsheatheIntervalMs);
        swordTimersRef.current.push(nextTimer);
      }
    },
    [setAnimationStateSafe, unsheatheDurationMs, unsheatheIntervalMs]
  );

  useEffect(() => {
    scheduleSwordDrawRef.current = scheduleSwordDraw;
  }, [scheduleSwordDraw]);

  const beginSheathReveal = useCallback(() => {
    if (hasStartedSequenceRef.current) return;
    hasStartedSequenceRef.current = true;
    clearSwordTimers();

    setAnimationStateSafe(ZANPAKUTO_STATES.SHEATHES_REVEALED);

    const introStepMs = Math.min(100, Math.floor(initialPauseMs / 2));
    const remainingWaitMs = Math.max(0, initialPauseMs - introStepMs);

    const waitStateTimer = window.setTimeout(() => {
      setAnimationStateSafe(ZANPAKUTO_STATES.WAITING_TO_UNSHEATHE);

      const firstSwordTimer = window.setTimeout(() => {
        scheduleSwordDrawRef.current?.(0);
      }, remainingWaitMs);
      swordTimersRef.current.push(firstSwordTimer);
    }, introStepMs);

    swordTimersRef.current.push(waitStateTimer);
  }, [clearSwordTimers, initialPauseMs, setAnimationStateSafe]);

  const handleBypass = useCallback(() => {
    hasCompletedSmokeRef.current = true;
    clearSmokeTimers();
    observerRef.current?.disconnect();
    setCountdownActiveSafe(false);
    setSecondsRemaining(0);
    beginSheathReveal();
  }, [beginSheathReveal, clearSmokeTimers, setCountdownActiveSafe]);

  const handleOpenProject = useCallback(
    (project) => {
      if (!project) return;

      // Pause any pending un-triggered swords; settle any sword currently mid-draw
      clearSwordTimers();
      startedSwordsRef.current.forEach((idx) => {
        if (!settledSwordsRef.current.has(idx)) {
          settledSwordsRef.current.add(idx);
        }
      });
      setSettledIndices(Array.from(settledSwordsRef.current));

      setSelectedProjectId(project.id);
      setAnimationStateSafe(ZANPAKUTO_STATES.PROJECT_DETAILS_OPEN);
    },
    [clearSwordTimers, setAnimationStateSafe]
  );

  const handleCloseProject = useCallback(() => {
    setSelectedProjectId(null);

    if (
      isStaticMode ||
      settledSwordsRef.current.size >= zanpakutoShowcaseProjects.length
    ) {
      setAnimationStateSafe(ZANPAKUTO_STATES.ALL_SWORDS_REVEALED);
      return;
    }

    const nextIndex = startedSwordsRef.current.size;
    if (nextIndex === 0) {
      setAnimationStateSafe(ZANPAKUTO_STATES.WAITING_TO_UNSHEATHE);
      const resumeTimer = window.setTimeout(() => {
        scheduleSwordDrawRef.current?.(0);
      }, initialPauseMs);
      swordTimersRef.current.push(resumeTimer);
      return;
    }

    setAnimationStateSafe(ZANPAKUTO_STATES.UNSHEATHING);
    const resumeTimer = window.setTimeout(() => {
      scheduleSwordDrawRef.current?.(nextIndex);
    }, unsheatheIntervalMs);
    swordTimersRef.current.push(resumeTimer);
  }, [
    initialPauseMs,
    isStaticMode,
    setAnimationStateSafe,
    unsheatheIntervalMs,
  ]);

  useEffect(() => {
    if (isStaticMode) {
      hasCompletedSmokeRef.current = true;
      hasStartedSequenceRef.current = true;
      startedSwordsRef.current = new Set(ALL_INDICES);
      settledSwordsRef.current = new Set(ALL_INDICES);
      return undefined;
    }

    const node = sectionRef.current;
    if (!node) return undefined;

    const startCountdown = () => {
      if (
        hasCompletedSmokeRef.current ||
        animationStateRef.current !== ZANPAKUTO_STATES.SMOKE_VISIBLE ||
        smokeCountdownActiveRef.current ||
        smokeTimersRef.current.length > 0
      ) {
        return;
      }

      setCountdownActiveSafe(true);
      setSecondsRemaining(Math.ceil(revealDurationMs / 1000));

      const startAt = Date.now();
      const intervalId = window.setInterval(() => {
        const elapsed = Date.now() - startAt;
        const remaining = Math.max(
          0,
          Math.ceil((revealDurationMs - elapsed) / 1000)
        );
        setSecondsRemaining(remaining);
        if (remaining <= 0) {
          window.clearInterval(intervalId);
        }
      }, 250);

      const dissipateTimer = window.setTimeout(() => {
        setSecondsRemaining(0);
        setCountdownActiveSafe(false);
        setAnimationStateSafe(ZANPAKUTO_STATES.SMOKE_DISSIPATING);
      }, revealDurationMs);

      const revealTimer = window.setTimeout(() => {
        hasCompletedSmokeRef.current = true;
        setCountdownActiveSafe(false);
        clearSmokeTimers();
        observerRef.current?.disconnect();
        beginSheathReveal();
      }, revealDurationMs + dissipateDurationMs);

      smokeTimersRef.current = [intervalId, dissipateTimer, revealTimer];
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        // Require actual section visibility inside the viewport before starting
        const hasVisibleRatio =
          entry.intersectionRatio === undefined || entry.intersectionRatio >= 0.12;
        const isInSection = Boolean(entry.isIntersecting && hasVisibleRatio);

        if (isInSection) {
          if (
            !hasCompletedSmokeRef.current &&
            animationStateRef.current === ZANPAKUTO_STATES.SMOKE_VISIBLE &&
            !smokeCountdownActiveRef.current
          ) {
            startCountdown();
          }
          return;
        }

        // Visitor left Projects before 5-second countdown finished: cancel cleanly so no duplicate timers remain
        if (
          !hasCompletedSmokeRef.current &&
          animationStateRef.current === ZANPAKUTO_STATES.SMOKE_VISIBLE &&
          smokeCountdownActiveRef.current
        ) {
          clearSmokeTimers();
          setCountdownActiveSafe(false);
          setSecondsRemaining(Math.ceil(revealDurationMs / 1000));
        }
      },
      {
        rootMargin: '0px 0px -18% 0px',
        threshold: [0, 0.15, 0.3],
      }
    );

    observerRef.current = observer;
    observer.observe(node);

    return () => {
      observer.disconnect();
      clearSmokeTimers();
      clearSwordTimers();
    };
  }, [
    isStaticMode,
    revealDurationMs,
    dissipateDurationMs,
    beginSheathReveal,
    clearSmokeTimers,
    clearSwordTimers,
    setAnimationStateSafe,
    setCountdownActiveSafe,
  ]);

  const effectiveAnimationState = isStaticMode
    ? selectedProjectId
      ? ZANPAKUTO_STATES.PROJECT_DETAILS_OPEN
      : ZANPAKUTO_STATES.ALL_SWORDS_REVEALED
    : animationState;

  const effectiveEmergedIndices = isStaticMode ? ALL_INDICES : emergedIndices;
  const effectiveSettledIndices = isStaticMode ? ALL_INDICES : settledIndices;

  const smokeRevealPhase = useMemo(() => {
    if (isStaticMode) return 'revealed';
    if (effectiveAnimationState === ZANPAKUTO_STATES.SMOKE_VISIBLE) {
      return smokeCountdownActive ? 'obscured' : 'idle';
    }
    if (effectiveAnimationState === ZANPAKUTO_STATES.SMOKE_DISSIPATING) {
      return 'dissipating';
    }
    return 'revealed';
  }, [isStaticMode, effectiveAnimationState, smokeCountdownActive]);

  const selectedProject = useMemo(
    () =>
      zanpakutoShowcaseProjects.find((item) => item.id === selectedProjectId) ||
      null,
    [selectedProjectId]
  );

  return (
    <section
      ref={sectionRef}
      className="page4 section-shell section-surface-secondary projects-showcase-section"
      id="projects"
    >
      <ErrorBoundary fallback={null}>
        <SmokeTransition
          mode="reveal"
          revealPhase={smokeRevealPhase}
          secondsRemaining={isStaticMode ? 0 : secondsRemaining}
          onBypass={handleBypass}
        />
      </ErrorBoundary>

      <div className="projects-showcase-inner">
        <SectionHeading
          label="Selected Work & Case Studies"
          title="FEATURED PROJECTS"
          actionText={`View all ${projects.length} Projects →`}
          actionTo="/projects"
          withActionRow
        />

        <ZanpakutoProjects
          projects={zanpakutoShowcaseProjects}
          animationState={effectiveAnimationState}
          emergedIndices={effectiveEmergedIndices}
          settledIndices={effectiveSettledIndices}
          selectedProject={selectedProject}
          onOpenProject={handleOpenProject}
          onCloseProject={handleCloseProject}
          unsheatheDurationMs={unsheatheDurationMs}
          className="container"
        />
      </div>
    </section>
  );
}
