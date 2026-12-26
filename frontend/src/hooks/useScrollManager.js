import { createContext, useContext, useEffect, useRef } from 'react';

export const DEFAULT_SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'education',
  'achievements',
  'certifications',
  'contact',
];

/**
 * Six ordered section transitions across the portfolio:
 * 1. Landing -> About Me
 * 2. About Me -> Skills
 * 3. Skills -> Projects
 * 4. Projects -> Achievements & Education
 * 5. Achievements & Education -> Certificates
 * 6. Certificates -> Contact Me
 *
 * Each transition crumbles exactly 2 petals across the 3 four-petal flowers
 * in a visually balanced, deterministic order (12 petals total).
 */
export const ICE_FLOWER_TRANSITIONS = [
  {
    step: 1,
    id: 'about',
    selectors: ['about'],
    petals: [
      { flowerIndex: 0, petalIndex: 0 },
      { flowerIndex: 2, petalIndex: 2 },
    ],
  },
  {
    step: 2,
    id: 'skills',
    selectors: ['skills'],
    petals: [
      { flowerIndex: 1, petalIndex: 1 },
      { flowerIndex: 0, petalIndex: 3 },
    ],
  },
  {
    step: 3,
    id: 'projects',
    selectors: ['projects'],
    petals: [
      { flowerIndex: 2, petalIndex: 0 },
      { flowerIndex: 1, petalIndex: 3 },
    ],
  },
  {
    step: 4,
    id: 'achievements',
    selectors: ['education', 'achievements'],
    petals: [
      { flowerIndex: 0, petalIndex: 1 },
      { flowerIndex: 2, petalIndex: 3 },
    ],
  },
  {
    step: 5,
    id: 'certifications',
    selectors: ['certifications'],
    petals: [
      { flowerIndex: 1, petalIndex: 0 },
      { flowerIndex: 0, petalIndex: 2 },
    ],
  },
  {
    step: 6,
    id: 'contact',
    selectors: ['contact'],
    petals: [
      { flowerIndex: 2, petalIndex: 1 },
      { flowerIndex: 1, petalIndex: 2 },
    ],
  },
];

export function getCrumbledPetalSet(completedStepCount) {
  const set = new Set();
  for (let i = 0; i < ICE_FLOWER_TRANSITIONS.length; i += 1) {
    const t = ICE_FLOWER_TRANSITIONS[i];
    if (t.step <= completedStepCount) {
      t.petals.forEach(({ flowerIndex, petalIndex }) => {
        set.add(`${flowerIndex}-${petalIndex}`);
      });
    }
  }
  return set;
}

export const ScrollManagerContext = createContext(null);

export function readScrollSnapshot(prevY = 0) {
  if (typeof window === 'undefined') {
    return { y: 0, maxScroll: 1, progress: 0, velocity: 0 };
  }
  const y = window.scrollY || window.pageYOffset || 0;
  const docEl = document.documentElement;
  const maxScroll = Math.max(1, (docEl?.scrollHeight || 0) - window.innerHeight);
  const progress = Math.min(1, Math.max(0, y / maxScroll));
  return {
    y,
    maxScroll,
    progress,
    velocity: y - prevY,
  };
}

const FALLBACK_CONTEXT = {
  isScrolled: false,
  hideHeroScrollHint: false,
  showBackToTop: false,
  activeSection: '',
  completedTransitions: 0,
  setTransitionStep: () => {},
  completeTransition: () => {},
  subscribeScroll: (listener) => {
    listener(readScrollSnapshot(0));
    return () => {};
  },
  getScrollSnapshot: () => readScrollSnapshot(0),
};

export function useScrollManager() {
  const ctx = useContext(ScrollManagerContext);
  return ctx || FALLBACK_CONTEXT;
}

/**
 * Subscribe to 60fps scroll snapshots without causing component re-renders.
 */
export function useScrollSubscription(callback, active = true) {
  const { subscribeScroll } = useScrollManager();
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active) return undefined;
    return subscribeScroll((snapshot) => {
      callbackRef.current(snapshot);
    });
  }, [subscribeScroll, active]);
}
