import React from 'react';

/** Catches rendering errors so one broken view never blanks the whole app. */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card notice-error" role="alert">
          <h2>Something went wrong</h2>
          <p className="muted">This view failed to render. Your saved history is unaffected.</p>
          <button className="btn btn-secondary" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
