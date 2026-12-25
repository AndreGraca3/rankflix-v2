import { Component, type ReactNode } from "react";

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "100vh", gap: 20, padding: 32,
          textAlign: "center", color: "var(--text)",
        }}>
          <span style={{ fontSize: 56 }}>🎬</span>
          <h2 style={{ margin: 0 }}>Something went wrong</h2>
          <p className="muted" style={{ maxWidth: 420, margin: 0 }}>
            {this.state.error.message || "An unexpected error occurred."}
          </p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
            style={{ marginTop: 8 }}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
