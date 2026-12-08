"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plus, Sparkles, Search } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { NotificationBell } from "@/components/NotificationBell";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getPageSection(pathname: string): string {
  if (pathname === "/dashboard") return "Overview";
  if (pathname.startsWith("/live-jobs")) return "Live External Jobs";
  if (pathname.startsWith("/job-descriptions")) return "Jobs";
  if (pathname.startsWith("/resumes")) return "Resumes";
  if (pathname.startsWith("/applications")) return "Applications";
  if (pathname.startsWith("/match/history")) return "Match History";
  if (pathname.startsWith("/match")) return "AI Match Studio";
  return "Workspace";
}

export function TopHeader({
  onOpenMenu,
  onOpenCommand,
}: {
  onOpenMenu?: () => void;
  onOpenCommand?: () => void;
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const isRecruiter = user?.role === "recruiter";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMenu && (
          <button
            type="button"
            onClick={onOpenMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span className="text-slate-600">{getPageSection(pathname)}</span>
            <span>•</span>
            <span>{today}</span>
          </div>
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
            {getGreeting()}
            {user ? `, ${user.email.split("@")[0]}` : ""}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {onOpenCommand && (
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden sm:inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 text-xs text-slate-500 transition-colors cursor-pointer"
          >
            <Search size={13} className="text-slate-400" />
            <span>Quick jump...</span>
            <kbd className="text-[10px] font-mono font-semibold text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
              Ctrl K
            </kbd>
          </button>
        )}

        <NotificationBell />

        <Link
          href={isRecruiter ? "/job-descriptions/new" : "/match"}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium px-3.5 py-2 rounded-xl transition-colors shadow-xs shadow-indigo-600/20"
        >
          {isRecruiter ? (
            <>
              <Plus size={15} />
              <span className="hidden sm:inline">New Job</span>
              <span className="sm:hidden">Job</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>Run Match</span>
            </>
          )}
        </Link>
      </div>
    </header>
  );
}
