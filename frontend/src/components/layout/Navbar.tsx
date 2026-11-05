import {
  Bookmark,
  ChevronDown,
  Compass,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";
import { Logo } from "./Logo";

const APP_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/library", label: "Library", icon: Bookmark },
  { to: "/progress", label: "Progress", icon: LineChart },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          {isAuthenticated ? (
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {APP_LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
                      isActive
                        ? "bg-white/[0.07] text-white"
                        : "text-mist-400 hover:bg-white/[0.04] hover:text-mist-100",
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>
          ) : (
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              <Link to="/explore" className="btn-ghost">
                Explore topics
              </Link>
              <a href="/#how-it-works" className="btn-ghost">
                How it works
              </a>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/explore"
                className="hidden items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/20 sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                New lesson
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1 pr-2.5 text-sm transition hover:border-white/20"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Open account menu"
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-ink-950"
                    style={{ backgroundColor: user.avatar_color }}
                    aria-hidden="true"
                  >
                    {user.initials}
                  </span>
                  <span className="hidden max-w-[120px] truncate text-mist-200 sm:block">
                    {user.display_name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-mist-400" aria-hidden="true" />
                </button>
                {menuOpen ? (
                  <div
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-ink-850/95 shadow-card backdrop-blur-xl"
                  >
                    <div className="border-b border-white/[0.06] px-4 py-3">
                      <p className="truncate text-sm font-medium text-white">{user.display_name}</p>
                      <p className="truncate text-xs text-mist-500">{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/profile"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-mist-300 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                        Profile & settings
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-mist-300 transition hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !px-3.5 !py-2 text-xs sm:text-sm">
                Start learning
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="btn-ghost !p-2 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-nav" className="border-t border-white/[0.06] bg-ink-950/95 lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3" aria-label="Mobile">
            {isAuthenticated
              ? APP_LINKS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                        isActive ? "bg-white/[0.07] text-white" : "text-mist-300",
                      )
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </NavLink>
                ))
              : (
                  <>
                    <Link to="/explore" className="rounded-lg px-3 py-2.5 text-sm text-mist-300">
                      Explore topics
                    </Link>
                    <Link to="/login" className="rounded-lg px-3 py-2.5 text-sm text-mist-300">
                      Log in
                    </Link>
                  </>
                )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
