import { Component, type ErrorInfo, type ReactNode } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort boundary for render-time failures. Route-level data errors and
 * lab failures already have local handling; this keeps an unexpected component
 * crash from leaving the user with a blank page.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled application error", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
        <div className="card w-full max-w-lg p-8 text-center" role="alert">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
            <TriangleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold text-white">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-6 text-mist-400">
            The application hit an unexpected error. Your saved lessons and progress are safe.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-6"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reload application
          </button>
        </div>
      </div>
    );
  }
}
