import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createElement } from "react";
import type { SessionToken, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

const SESSION_TOKEN_KEY = "session_token";

interface AuthState {
  user: UserProfile | null;
  token: SessionToken | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  restoreSession: () => Promise<void>;
  setSession: (token: SessionToken, profile: UserProfile) => void;
  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { actor, isFetching } = useActor();
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const restoreSession = useCallback(async () => {
    const storedToken = localStorage.getItem(SESSION_TOKEN_KEY);
    if (!storedToken || !actor) {
      setState((prev) => ({ ...prev, isLoading: false }));
      return;
    }
    try {
      const profile = await actor.getProfile(storedToken);
      setState({
        user: profile,
        token: storedToken,
        isLoading: false,
        isAuthenticated: true,
      });
    } catch {
      localStorage.removeItem(SESSION_TOKEN_KEY);
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, [actor]);

  // Restore session when actor becomes available
  useEffect(() => {
    if (!isFetching && actor) {
      restoreSession();
    }
  }, [actor, isFetching, restoreSession]);

  const setSession = useCallback(
    (token: SessionToken, profile: UserProfile) => {
      localStorage.setItem(SESSION_TOKEN_KEY, token);
      setState({
        user: profile,
        token,
        isLoading: false,
        isAuthenticated: true,
      });
    },
    [],
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    setState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
  }, []);

  const value: AuthContextValue = {
    ...state,
    restoreSession,
    setSession,
    clearSession,
  };

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
