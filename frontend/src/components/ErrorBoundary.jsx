import { Component } from 'react';

/**
 * Prevents unhandled runtime or lazy-chunk errors from leaving the deployed app
 * as a completely blank screen, providing an immediate recovery action.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error);
    }
  }

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <main id="main-content" className="error-boundary-fallback" role="alert">
          <div className="error-boundary-card">
            <span className="section-label">Display Recovery</span>
            <h1>Unable to render this view cleanly.</h1>
            <p>
              A script or asset failed to load in this session. Reloading usually resolves
              stale deployment caches immediately.
            </p>
            <div className="error-boundary-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={this.handleReload}
              >
                Reload Portfolio
              </button>
              <a href="/" className="btn btn-secondary">
                Back to Home
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
