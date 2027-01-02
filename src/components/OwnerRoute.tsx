import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function OwnerRoute() {
  const { isOwner, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F1] flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isOwner) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
