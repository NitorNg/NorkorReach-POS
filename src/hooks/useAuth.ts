import React from "react";
import type { Session, User } from "@supabase/supabase-js";
import supabase from "../supabaseClient";
import { getUserRole, isOwnerRole, type UserRole } from "../utils/authRole";

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

const POS_CACHE_KEYS = ["menu_v1", "order_list", "inventory_items_v1"];

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: UserRole;
  isOwner: boolean;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const AuthContext = React.createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

function readOAuthErrorFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  return (
    searchParams.get("error_description") ||
    hashParams.get("error_description") ||
    searchParams.get("error") ||
    hashParams.get("error")
  );
}

export function useAuthProviderValue(): AuthContextValue {
  const [session, setSession] = React.useState<Session | null>(null);
  const [loading, setLoading] = React.useState(!isDemoMode);
  const [authError, setAuthError] = React.useState<string | null>(() =>
    isDemoMode ? null : readOAuthErrorFromUrl()
  );

  React.useEffect(() => {
    if (isDemoMode) return;

    if (readOAuthErrorFromUrl()) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
      if (nextSession) {
        setAuthError(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const clearAuthError = React.useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithEmail = React.useCallback(
    async (email: string, password: string): Promise<string | null> => {
      setAuthError(null);
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return error ? error.message : null;
    },
    []
  );

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut();
    try {
      for (const key of POS_CACHE_KEYS) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  const role: UserRole = isDemoMode
    ? "owner"
    : getUserRole(session?.user?.app_metadata);
  const isOwner = isDemoMode || isOwnerRole(session?.user?.app_metadata);

  return React.useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      role,
      isOwner,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signOut,
    }),
    [
      session,
      role,
      isOwner,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signOut,
    ]
  );
}
