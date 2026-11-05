import { Compass, Home, LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-40 mask-fade-b"
        aria-hidden="true"
      />
      <div className="relative">
        <p className="font-mono text-7xl font-semibold tracking-tight text-white/[0.08] sm:text-8xl">
          404
        </p>
        <p className="eyebrow mt-2">Off the map</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
          This page doesn&apos;t exist
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-mist-400">
          The link may be out of date, or the lesson was generated under a different account. The
          catalog and your library are still one click away.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/explore" className="btn-primary">
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore topics
          </Link>
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-secondary">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
          ) : (
            <Link to="/" className="btn-secondary">
              <Home className="h-4 w-4" aria-hidden="true" />
              Back home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
