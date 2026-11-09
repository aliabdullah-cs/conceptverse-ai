import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  api,
  clearSession,
  getAccessToken,
  getRefreshToken,
  storeTokens,
  USER_KEY,
} from "../lib/api";
import type { AuthResponse, Difficulty, Role, User } from "../types";

interface RegisterInput {
  display_name: string;
  email: string;
  password: string;
  password_confirm: string;
}

interface ProfileInput {
  display_name?: string;
  role?: Role;
  avatar_color?: string;
  preferred_difficulty?: Difficulty;
}

interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function persistSession(payload: AuthResponse): void {
  storeTokens(payload.tokens.access, payload.tokens.refresh);
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [initializing, setInitializing] = useState(Boolean(getAccessToken()));

  const logout = useCallback(async () => {
    const access = getAccessToken();
    const refresh = getRefreshToken();

    // Local logout is immediate and always succeeds; server-side revocation is
    // best-effort so a network outage cannot trap the learner in the app.
    clearSession();
    setUser(null);

    if (!refresh) return;
    try {
      await api.post(
        "/auth/logout/",
        { refresh },
        {
          timeout: 8_000,
          headers: access ? { Authorization: `Bearer ${access}` } : undefined,
        },
      );
    } catch {
      /* The refresh token will expire naturally if revocation is unreachable. */
    }
  }, []);

  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("cv:session-expired", handleExpired);
    return () => window.removeEventListener("cv:session-expired", handleExpired);
  }, []);

  useEffect(() => {
    if (!getAccessToken()) {
      setInitializing(false);
      return;
    }
    let cancelled = false;
    api
      .get<User>("/auth/me/")
      .then((response) => {
        if (cancelled) return;
        setUser(response.data);
        localStorage.setItem(USER_KEY, JSON.stringify(response.data));
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<AuthResponse>("/auth/login/", {
      email,
      password,
    });
    persistSession(response.data);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const response = await api.post<AuthResponse>("/auth/register/", input);
    persistSession(response.data);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const updateProfile = useCallback(async (input: ProfileInput) => {
    const response = await api.patch<User>("/auth/me/", input);
    setUser(response.data);
    localStorage.setItem(USER_KEY, JSON.stringify(response.data));
    return response.data;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user) && Boolean(getRefreshToken()),
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, initializing, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
