import { useEffect, useState } from 'react';

/**
 * Observes whether a target element is near/within the viewport AND the document tab is active.
 * Used to pause decorative requestAnimationFrame loops when sections are off-screen.
 */
export function useSectionVisibility(
  elementRef,
  { rootMargin = '140px 0px', threshold = 0.01 } = {}
) {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => {
      setTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const node = elementRef?.current;
    if (!node || typeof window === 'undefined' || !window.IntersectionObserver) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [elementRef, rootMargin, threshold]);

  return inView && tabVisible;
}
