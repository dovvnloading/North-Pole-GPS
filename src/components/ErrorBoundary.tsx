import { Component, type ReactNode } from "react";
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? (
      <main className="error-page"><h1>Tracker unavailable</h1><button onClick={() => window.location.reload()}>Reload</button></main>
    ) : this.props.children;
  }
}
