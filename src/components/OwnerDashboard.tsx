import React from "react";
import { FiLock } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { Link } from "react-router-dom";
import { useOwnerGuard } from "../hooks/useOwnerGuard";
import Sidebar from "./Sidebar";

export default function OwnerDashboard() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { status, errorMsg } = useOwnerGuard();

  return (
    <div className="w-full min-h-screen bg-[#F8F5F1] text-[#2B2119] px-8 py-7">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="max-w-[1200px] mx-auto space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-md hover:bg-[#EFEAE3] transition cursor-pointer"
              aria-label="Open menu"
            >
              <GiHamburgerMenu size={20} />
            </button>
            <h1 className="text-[1.75rem] font-bold tracking-tight text-[#2B2119]">
              Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F2ECE5] border border-[#DFD5CA] text-xs font-semibold text-[#6B4A35]">
              <FiLock size={12} />
              <span>Owner</span>
            </span>
          </div>
        </header>

        {status === "verifying" ? (
          <div className="bg-white border border-[#E8E0D7] rounded-2xl py-24 flex items-center justify-center">
            <div className="w-8 h-8 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
          </div>
        ) : status === "denied" ? (
          <div className="bg-white border border-[#E8E0D7] rounded-2xl p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FADEDF] text-[#B8413E] flex items-center justify-center">
              <FiLock size={22} />
            </div>
            <h2 className="text-lg font-bold text-[#2B2119]">
              Owner Access Required
            </h2>
            <p className="text-sm text-[#8B7B6E] max-w-md mx-auto">
              {errorMsg ||
                "This page is restricted to owner accounts. Sign in with an owner account to continue."}
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#6B4A35] hover:bg-[#583B29] text-white text-sm font-semibold transition"
              >
                Back to Orders
              </Link>
            </div>
          </div>
        ) : (
          <section className="bg-white border border-dashed border-[#DFD5CA] rounded-2xl min-h-[420px] flex flex-col items-center justify-center p-10 text-center space-y-2">
            <h2 className="text-base font-semibold text-[#2B2119]">
              Owner Dashboard
            </h2>
            <p className="text-sm text-[#8B7B6E] max-w-sm">
              Access verified. This blank canvas is ready for your dashboard
              layout.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
