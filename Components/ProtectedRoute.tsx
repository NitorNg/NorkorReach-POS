import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { isDemoMode, useAuth } from "../src/hooks/useAuth";

export default function ProtectedRoute() {
  const { session, loading } = useAuth();

  if (isDemoMode) {
    return <Outlet />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F1] flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
