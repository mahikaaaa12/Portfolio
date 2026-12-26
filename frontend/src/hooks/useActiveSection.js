import { useScrollManager } from './useScrollManager';

/**
 * Reads coordinated active section and scroll threshold from the central ScrollManager
 * so navigation never attaches competing scroll listeners.
 */
export function useActiveSection(sectionIds = [], enabled = true) {
  const { activeSection, isScrolled } = useScrollManager();

  if (!enabled || sectionIds.length === 0) {
    return { activeSection: '', isScrolled };
  }

  return {
    activeSection: sectionIds.includes(activeSection) ? activeSection : '',
    isScrolled,
  };
}
