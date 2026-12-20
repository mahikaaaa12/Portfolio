const DEFAULT_PLAUSIBLE_SCRIPT = 'https://plausible.io/js/script.tagged-events.js';

let initialized = false;

/**
 * Initializes Plausible cookieless analytics when VITE_PLAUSIBLE_DOMAIN is set.
 * Safe no-op when unconfigured or running in test/SSR environments.
 */
export function initAnalytics() {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  const domain = (import.meta.env.VITE_PLAUSIBLE_DOMAIN || '').trim();
  if (!domain) return;

  const scriptSrc = (
    import.meta.env.VITE_PLAUSIBLE_SCRIPT_URL || DEFAULT_PLAUSIBLE_SCRIPT
  ).trim();

  // Standard Plausible queue stub so early events are buffered before script load
  window.plausible =
    window.plausible ||
    function queueEvent(...args) {
      (window.plausible.q = window.plausible.q || []).push(args);
    };

  if (document.querySelector(`script[data-domain="${domain}"]`)) {
    return;
  }

  const script = document.createElement('script');
  script.defer = true;
  script.setAttribute('data-domain', domain);
  script.src = scriptSrc;
  document.head.appendChild(script);
}

/**
 * Dispatches a privacy-safe custom event without collecting PII.
 */
export function trackEvent(eventName, props = {}) {
  if (!eventName || typeof window === 'undefined') return;

  const sanitizedProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined && value !== null && value !== '') {
      sanitizedProps[key] = value;
    }
  }

  if (import.meta.env.DEV && import.meta.env.VITE_ANALYTICS_DEBUG === 'true') {
    console.debug('[Analytics]', eventName, sanitizedProps);
  }

  if (typeof window.plausible === 'function') {
    window.plausible(eventName, { props: sanitizedProps });
  }
}
