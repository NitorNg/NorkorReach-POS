import React from "react";
import type { Session } from "@supabase/supabase-js";
import supabase from "../src/supabaseClient";
import {
  AuthContext,
  isDemoMode,
  type AuthContextValue,
} from "../src/hooks/useAuth";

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

const POS_CACHE_KEYS = ["menu_v1", "order_list", "inventory_items_v1"];

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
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

    supabase.auth.getSession().then(({ data }) => {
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

  const signInWithGoogle = React.useCallback(async (): Promise<
    string | null
  > => {
    setAuthError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    return error ? error.message : null;
  }, []);

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut();
    try {
      for (const key of POS_CACHE_KEYS) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signInWithGoogle,
      signOut,
    }),
    [
      session,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signInWithGoogle,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
