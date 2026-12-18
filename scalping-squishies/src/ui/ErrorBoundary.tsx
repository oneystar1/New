import { Component, type ErrorInfo, type ReactNode } from 'react';

let reporter: ((err: unknown, source?: 'error' | 'rejection' | 'render') => void) | null = null;
/** Set once the analytics pipeline exists; render crashes are reported through it. */
export function setRenderCrashReporter(r: typeof reporter): void { reporter = r; }

interface State { crashed: boolean }

/** Last line of defense: a reload card instead of a white screen. The save is untouched (autosave already wrote it). */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { crashed: false };
  static getDerivedStateFromError(): State { return { crashed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo): void {
    reporter?.({ message: error.message, name: error.name, stack: `${error.stack ?? ''}\n${info.componentStack ?? ''}` }, 'render');
  }
  render() {
    if (!this.state.crashed) return this.props.children;
    return (
      <div className="overlay">
        <div className="modal center">
          <div className="season-hero">🧯</div>
          <h2>The lot caught fire.</h2>
          <p className="sub">Something in the game crashed. Your save is safe. Reload and it picks up where you were.</p>
          <button className="btn primary block" onClick={() => location.reload()}>Reload</button>
        </div>
      </div>
    );
  }
}
