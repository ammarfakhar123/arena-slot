import { Component } from 'react';

const RELOAD_GUARD_KEY = 'arenaslot_chunk_reload';

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || '',
    };
  }

  componentDidCatch(error) {
    const msg = String(error?.message || '');
    const isStaleChunkError =
      msg.includes('dynamically imported module') ||
      msg.includes('Failed to fetch') ||
      msg.includes('Importing a module script failed') ||
      error?.name === 'ChunkLoadError';

    // Automatically reload once when Vite/lazy-loaded chunks changed after a code update
    if (isStaleChunkError && !sessionStorage.getItem(RELOAD_GUARD_KEY)) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, '1');
      window.location.reload();
    }
  }

  componentDidUpdate(prevProps) {
    // Clear error state if the user navigates to another route
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ paddingBlock: '4rem', textAlign: 'center', display: 'grid', gap: '0.85rem', justifyItems: 'center' }}>
          <h2 style={{ margin: 0, color: 'var(--brand-navy)' }}>Page failed to load</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {this.state.errorMessage || 'A module update occurred. Click below to reload the view.'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              sessionStorage.removeItem(RELOAD_GUARD_KEY);
              window.location.reload();
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
