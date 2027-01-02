import React from "react";
import supabase from "../supabaseClient";
import { isDemoMode } from "./useAuth";

export type OwnerVerificationStatus = "verifying" | "authorized" | "denied";

export function useOwnerGuard() {
  const [status, setStatus] = React.useState<OwnerVerificationStatus>(() =>
    isDemoMode ? "authorized" : "verifying"
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isDemoMode) return;
    let cancelled = false;

    async function verify() {
      const { data, error } = await supabase.rpc("verify_owner_access");
      if (cancelled) return;
      if (error || data !== true) {
        setErrorMsg(error?.message ?? "Owner access required.");
        setStatus("denied");
        return;
      }
      setStatus("authorized");
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, []);

  return { status, errorMsg };
}
