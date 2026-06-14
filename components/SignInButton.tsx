"use client";

import { LogOut, UserRound } from "lucide-react";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "@/lib/msalConfig";

function getInitials(name?: string) {
  if (!name) {
    return "MI";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function SignInButton() {
  const { instance, accounts } = useMsal();
  const account = accounts[0];
  const displayName = account?.name ?? account?.username;

  const handleSignIn = () => {
    instance.loginPopup(loginRequest).catch((error) => {
      console.error("Microsoft sign-in failed:", error);
    });
  };

  const handleSignOut = () => {
    instance.logoutPopup({ account }).catch((error) => {
      console.error("Microsoft sign-out failed:", error);
    });
  };

  if (account) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-3 rounded-full border border-slate-700/80 bg-slate-900/90 px-4 py-2 text-sm text-slate-200">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-100">
            {getInitials(displayName)}
          </span>
          <span className="max-w-48 truncate font-semibold">{displayName}</span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-950/90 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-violet-400/60 hover:bg-slate-900"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      className="inline-flex items-center gap-3 rounded-full bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(139,92,246,0.28)] transition hover:bg-violet-400"
    >
      <UserRound className="h-4 w-4" />
      Sign in with Microsoft
    </button>
  );
}
