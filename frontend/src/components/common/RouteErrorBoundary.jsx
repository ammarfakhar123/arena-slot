import { Component } from 'react';

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ paddingBlock: '4rem', textAlign: 'center', display: 'grid', gap: '0.85rem', justifyItems: 'center' }}>
          <h2 style={{ margin: 0, color: 'var(--brand-navy)' }}>Page failed to load</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            A module update occurred. Click below to reload the view.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
