import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.06]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm leading-6 text-mist-500">
            Interactive AI lessons for computer science, mathematics, and physics. Built as a
            portfolio MVP with Django REST Framework and React.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-mist-500">
              Learn
            </p>
            <ul className="space-y-1.5 text-mist-400">
              <li>
                <Link to="/explore" className="hover:text-white">
                  Explore
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-white">
                  Library
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-mist-500">
              Account
            </p>
            <ul className="space-y-1.5 text-mist-400">
              <li>
                <Link to="/login" className="hover:text-white">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white">
                  Profile
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-mist-500">
              Stack
            </p>
            <ul className="space-y-1.5 text-mist-500">
              <li>Django + DRF</li>
              <li>React + TypeScript</li>
              <li>Three.js / R3F</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/[0.04] px-4 py-4 text-center text-xs text-mist-600">
        ConceptVerse AI · Portfolio MVP · {new Date().getFullYear()}
      </div>
    </footer>
  );
}
