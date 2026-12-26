import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  Brain,
  Code2,
  Database,
  Monitor,
  RotateCcw,
  Server,
} from 'lucide-react';
import { floatingSkills, skillCategories } from '../../data/skills';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import { useReducedMotionPref } from '../../hooks/useReducedMotion';
import { useScrollSubscription } from '../../hooks/useScrollManager';
import { useSectionVisibility } from '../../hooks/useSectionVisibility';
import { FloatingSkillField } from '../effects';
import SectionHeading from '../SectionHeading';
import SkillCard from './SkillCard';

const GRAVITY_STATES = {
  FLOATING: 'FLOATING',
  RELEASING: 'RELEASING',
  FALLING: 'FALLING',
  SETTLED: 'SETTLED',
};

const DEPTH_CONFIG = {
  0: { scale: 0.9, opacity: 0.8 },
  1: { scale: 0.97, opacity: 0.91 },
  2: { scale: 1.03, opacity: 1 },
};

const CATEGORY_ICONS = {
  code: Code2,
  monitor: Monitor,
  server: Server,
  brain: Brain,
  database: Database,
};

const RELEASE_PAUSE_MS = 150;
const FALL_DURATION_MS = 460;
const CATEGORY_GLOW_MS = 700;

const SKILL_BY_ID = new Map(floatingSkills.map((item) => [item.id, item]));

export default function SkillsSection() {
  const [skillStates, setSkillStates] = useState({});
  const [releasedOrder, setReleasedOrder] = useState([]);
  const [receivingCategories, setReceivingCategories] = useState({});

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const entryProgressRef = useRef(0);
  const skillTimersRef = useRef(new Map());
  const categoryTimersRef = useRef(new Map());

  const reducedMotion = useReducedMotionPref();
  const isMobile = useMobileViewport();
  const isVisible = useSectionVisibility(stageRef);

  const enableFloatingMotion = !reducedMotion && isVisible;

  const clearSkillTimers = useCallback((skillId) => {
    const existing = skillTimersRef.current.get(skillId);
    if (existing) {
      existing.forEach((id) => window.clearTimeout(id));
      skillTimersRef.current.delete(skillId);
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    skillTimersRef.current.forEach((list) => {
      list.forEach((id) => window.clearTimeout(id));
    });
    skillTimersRef.current.clear();

    categoryTimersRef.current.forEach((timerId) => {
      window.clearTimeout(timerId);
    });
    categoryTimersRef.current.clear();
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  // Connect section entry rise directly to the central ScrollManager (no duplicate listeners)
  useScrollSubscription(() => {
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!stage) return;

    if (reducedMotion || !section) {
      stage.style.setProperty('--zg-entry', '1');
      return;
    }

    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 800;

    // In jsdom or non-layout environments, default skills into suspended position
    if (rect.height === 0 && rect.top === 0) {
      stage.style.setProperty('--zg-entry', '1');
      return;
    }

    const raw = Math.min(1, Math.max(0, (vh * 0.95 - rect.top) / (vh * 0.62)));
    const eased = 1 - Math.pow(1 - raw, 3);
    entryProgressRef.current = Math.max(entryProgressRef.current, eased);
    stage.style.setProperty('--zg-entry', entryProgressRef.current.toFixed(4));
  }, true);

  const triggerCategoryHighlight = useCallback(
    (categoryId) => {
      if (reducedMotion || !categoryId) return;
      const existingTimer = categoryTimersRef.current.get(categoryId);
      if (existingTimer) {
        window.clearTimeout(existingTimer);
      }

      setReceivingCategories((prev) => ({
        ...prev,
        [categoryId]: true,
      }));

      const timerId = window.setTimeout(() => {
        setReceivingCategories((prev) => {
          if (!prev[categoryId]) return prev;
          const next = { ...prev };
          delete next[categoryId];
          return next;
        });
        categoryTimersRef.current.delete(categoryId);
      }, CATEGORY_GLOW_MS);

      categoryTimersRef.current.set(categoryId, timerId);
    },
    [reducedMotion]
  );

  const handleReleaseSkill = useCallback(
    (skillId) => {
      const currentState = skillStates[skillId] || GRAVITY_STATES.FLOATING;
      if (currentState !== GRAVITY_STATES.FLOATING) return;

      const meta = SKILL_BY_ID.get(skillId);
      clearSkillTimers(skillId);

      setReleasedOrder((prev) =>
        prev.includes(skillId) ? prev : [...prev, skillId]
      );

      if (reducedMotion) {
        setSkillStates((prev) => ({
          ...prev,
          [skillId]: GRAVITY_STATES.SETTLED,
        }));
        return;
      }

      setSkillStates((prev) => ({
        ...prev,
        [skillId]: GRAVITY_STATES.RELEASING,
      }));

      const fallTimer = window.setTimeout(() => {
        setSkillStates((prev) => {
          if (prev[skillId] !== GRAVITY_STATES.RELEASING) return prev;
          return {
            ...prev,
            [skillId]: GRAVITY_STATES.FALLING,
          };
        });
        if (meta?.categoryId) {
          triggerCategoryHighlight(meta.categoryId);
        }
      }, RELEASE_PAUSE_MS);

      const settleTimer = window.setTimeout(() => {
        setSkillStates((prev) => {
          if (
            prev[skillId] !== GRAVITY_STATES.FALLING &&
            prev[skillId] !== GRAVITY_STATES.RELEASING
          ) {
            return prev;
          }
          return {
            ...prev,
            [skillId]: GRAVITY_STATES.SETTLED,
          };
        });
        skillTimersRef.current.delete(skillId);
      }, RELEASE_PAUSE_MS + FALL_DURATION_MS);

      skillTimersRef.current.set(skillId, [fallTimer, settleTimer]);
    },
    [clearSkillTimers, reducedMotion, skillStates, triggerCategoryHighlight]
  );

  const handleRestoreSelected = useCallback(() => {
    clearAllTimers();
    setReleasedOrder([]);
    setSkillStates({});
    setReceivingCategories({});
  }, [clearAllTimers]);

  // Group released (FALLING / SETTLED) skills into their predefined permanent category container
  const categorySkillsMap = useMemo(() => {
    const map = new Map();
    skillCategories.forEach((cat) => {
      map.set(cat.id, []);
    });

    for (let i = 0; i < releasedOrder.length; i += 1) {
      const id = releasedOrder[i];
      const state = skillStates[id] || GRAVITY_STATES.FLOATING;
      if (state === GRAVITY_STATES.FALLING || state === GRAVITY_STATES.SETTLED) {
        const meta = SKILL_BY_ID.get(id);
        if (meta && map.has(meta.categoryId)) {
          map.get(meta.categoryId).push({
            ...meta,
            gravityState: state,
          });
        }
      }
    }

    return map;
  }, [releasedOrder, skillStates]);

  const discoveredCount = releasedOrder.length;
  const totalCount = floatingSkills.length;

  return (
    <section
      ref={sectionRef}
      className="skills-section section-shell section-surface-primary"
      id="skills"
    >
      <SectionHeading label="Capabilities" title="TECHNICAL SKILLS" />

      <div className="skills-gravity-toolbar container">
        <div className="skills-gravity-meta">
          <span
            className={`skills-gravity-indicator ${
              discoveredCount > 0 ? 'is-organized' : 'is-floating'
            }`}
            aria-hidden="true"
          />
          <p className="skills-gravity-status" role="status" aria-live="polite">
            {discoveredCount} / {totalCount} SKILLS DISCOVERED
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary skills-gravity-btn"
          disabled={discoveredCount === 0}
          onClick={handleRestoreSelected}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Restore Gravity</span>
        </button>
      </div>

      <FloatingSkillField>
        <LayoutGroup id="zero-gravity-skills">
          <div className="container">
            <div
              ref={stageRef}
              className={`zero-gravity-stage ${
                isMobile ? 'zero-gravity-stage--mobile' : ''
              }`}
              aria-label="Suspended technical skills"
            >
              {!isMobile ? (
                [0, 1, 2].map((depth) => {
                  const depthItems = floatingSkills.filter(
                    (item) => item.depth === depth
                  );
                  const depthStyle = DEPTH_CONFIG[depth];

                  return (
                    <div
                      key={depth}
                      className={`zero-gravity-depth-layer zero-gravity-depth-layer--${depth}`}
                      style={{ opacity: depthStyle.opacity }}
                    >
                      {depthItems.map((item) => {
                        const state =
                          skillStates[item.id] || GRAVITY_STATES.FLOATING;
                        const isVisibleInStage =
                          state === GRAVITY_STATES.FLOATING ||
                          state === GRAVITY_STATES.RELEASING;

                        if (!isVisibleInStage) {
                          return null;
                        }

                        const isReleasing = state === GRAVITY_STATES.RELEASING;
                        const FloatNode = reducedMotion ? 'div' : motion.div;
                        const floatAnimProps = reducedMotion
                          ? {}
                          : {
                              animate: isReleasing
                                ? {
                                    y: 10,
                                    rotate: item.rotate >= 0 ? 7 : -7,
                                    scale: 0.96,
                                  }
                                : enableFloatingMotion
                                  ? {
                                      y: [-item.floatAmp, item.floatAmp, -item.floatAmp],
                                      rotate: [
                                        item.rotate - 1.4,
                                        item.rotate + 1.4,
                                        item.rotate - 1.4,
                                      ],
                                      scale: 1,
                                    }
                                  : { y: 0, rotate: item.rotate, scale: 1 },
                              transition: isReleasing
                                ? { duration: 0.14, ease: [0.32, 0, 0.67, 0] }
                                : {
                                    y: {
                                      duration: item.floatDuration,
                                      repeat: Infinity,
                                      ease: 'easeInOut',
                                      delay: item.floatDelay,
                                    },
                                    rotate: {
                                      duration: item.floatDuration * 1.2,
                                      repeat: Infinity,
                                      ease: 'easeInOut',
                                      delay: item.floatDelay,
                                    },
                                  },
                            };

                        return (
                          <div
                            key={item.id}
                            className="zero-gravity-node"
                            style={{
                              left: `${item.xPct}%`,
                              top: `${item.yPct}%`,
                              transform: `translate(-50%, -50%) scale(${depthStyle.scale})`,
                            }}
                          >
                            <div
                              className="zero-gravity-rise"
                              style={{
                                '--zg-start-x': `${item.entryOffsetX}px`,
                                '--zg-start-y': `${item.entryOffsetY}px`,
                                '--zg-start-rot': `${item.entryRotate}deg`,
                              }}
                            >
                              <FloatNode {...floatAnimProps}>
                                <SkillCard
                                  skill={item}
                                  variant={item.variant}
                                  interactive
                                  gravityState={state}
                                  onClick={() => handleReleaseSkill(item.id)}
                                  ariaLabel={`Release ${item.name} from zero gravity`}
                                  layoutId={`zg-skill-${item.id}`}
                                  transition={{
                                    type: 'spring',
                                    stiffness: 155,
                                    damping: 20,
                                    mass: 0.9,
                                  }}
                                  className={`zero-gravity-badge zero-gravity-badge--${item.accentTone} ${
                                    isReleasing ? 'zero-gravity-badge--releasing' : ''
                                  }`.trim()}
                                />
                              </FloatNode>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              ) : (
                <div className="zero-gravity-mobile-cloud">
                  {floatingSkills.map((item) => {
                    const state = skillStates[item.id] || GRAVITY_STATES.FLOATING;
                    const isVisibleInStage =
                      state === GRAVITY_STATES.FLOATING ||
                      state === GRAVITY_STATES.RELEASING;
                    const isReleasing = state === GRAVITY_STATES.RELEASING;

                    return (
                      <div
                        key={item.id}
                        className={`zero-gravity-mobile-item ${
                          !isVisibleInStage ? 'is-vacated' : ''
                        }`.trim()}
                        style={
                          reducedMotion
                            ? undefined
                            : {
                                transform: `translateY(${item.mobileOffsetY}px) rotate(${
                                  item.rotate * 0.45
                                }deg)`,
                              }
                        }
                      >
                        {isVisibleInStage ? (
                          <SkillCard
                            skill={item}
                            variant={item.variant}
                            interactive
                            gravityState={state}
                            onClick={() => handleReleaseSkill(item.id)}
                            ariaLabel={`Release ${item.name} from zero gravity`}
                            layoutId={`zg-skill-${item.id}`}
                            className={`zero-gravity-badge zero-gravity-badge--${item.accentTone} ${
                              isReleasing ? 'zero-gravity-badge--releasing' : ''
                            }`.trim()}
                          />
                        ) : (
                          <span className="zero-gravity-mobile-spacer" aria-hidden="true">
                            {item.name}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Five Permanent Category-Based Formation Containers (3 top row + 2 bottom row) */}
            <div
              className="skills-category-formation-grid"
              aria-label="Categorised skills formation"
            >
              {skillCategories.map((category, idx) => {
                const CategoryIcon = CATEGORY_ICONS[category.icon] || Code2;
                const activeSkills = categorySkillsMap.get(category.id) || [];
                const isReceiving = Boolean(receivingCategories[category.id]);
                const spanClass =
                  idx < 3
                    ? 'skills-category-box--top-row'
                    : 'skills-category-box--bottom-row';

                return (
                  <article
                    key={category.id}
                    data-category-id={category.id}
                    data-receiving={isReceiving ? 'true' : 'false'}
                    className={`ui-card skills-category-box ${spanClass} ${
                      isReceiving ? 'is-receiving' : ''
                    }`.trim()}
                  >
                    <div className="skills-category-box-top">
                      <div className="skills-category-box-title-group">
                        <div className="skill-category-icon" aria-hidden="true">
                          <CategoryIcon size={17} />
                        </div>
                        <div className="skills-category-box-headings">
                          <span className="skills-category-number">
                            CATEGORY {category.number}
                          </span>
                          <h3>{category.title}</h3>
                        </div>
                      </div>

                      <span className="ui-badge skills-category-counter">
                        {activeSkills.length}{' '}
                        {activeSkills.length === 1 ? 'SKILL' : 'SKILLS'}
                      </span>
                    </div>

                    <div className="skill-category-divider" aria-hidden="true" />

                    {activeSkills.length === 0 ? (
                      <div className="skills-category-empty">
                        <span>Awaiting skills</span>
                      </div>
                    ) : (
                      <div className="skill-cards-grid skills-category-badges">
                        {activeSkills.map((item) => {
                          const CardWrap = reducedMotion ? 'div' : motion.div;
                          return (
                            <CardWrap
                              key={item.id}
                              className="skills-category-badge-wrap"
                              {...(reducedMotion
                                ? {}
                                : {
                                    initial: {
                                      rotate: item.rotate >= 0 ? 8 : -8,
                                      scale: 0.94,
                                    },
                                    animate: { rotate: 0, scale: 1 },
                                    transition: {
                                      duration: 0.42,
                                      ease: [0.22, 1, 0.36, 1],
                                    },
                                  })}
                            >
                              <SkillCard
                                skill={item}
                                variant={item.variant}
                                interactive
                                gravityState={item.gravityState}
                                ariaLabel={`${item.name} in ${category.title}`}
                                layoutId={`zg-skill-${item.id}`}
                                transition={{
                                  layout: {
                                    type: 'spring',
                                    stiffness: 165,
                                    damping: 22,
                                    mass: 0.92,
                                  },
                                }}
                                className="skill-item-card--settled"
                              />
                            </CardWrap>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </LayoutGroup>
      </FloatingSkillField>
    </section>
  );
}
