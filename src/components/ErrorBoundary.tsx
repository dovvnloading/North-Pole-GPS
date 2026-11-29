import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="error-page">
          <h1>This view couldn’t load.</h1>
          <p>Your saved stamps are still on this device.</p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            Reload SleighSignal
          </button>
          <a href="https://github.com/dovvnloading/North-Pole-GPS/issues">
            Report an issue
          </a>
        </main>
      );
    return this.props.children;
  }
}
