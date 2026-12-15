"use client";

import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";

export default function LogoutButton() {
  // The admin layout also wraps the sign-in page, which has nothing to log out of.
  if (usePathname() === "/admin/login") return null;

  return (
    <form action={logoutAction} className="shrink-0">
      <button
        type="submit"
        className="inline-flex h-11 items-center whitespace-nowrap gap-2 rounded-xl border border-slate-800/70 px-4 text-sm font-semibold text-slate-200 transition hover:border-emerald-400/70 hover:text-emerald-200"
      >
        <LogOut size={16} aria-hidden="true" />
        Log out
      </button>
    </form>
  );
}
