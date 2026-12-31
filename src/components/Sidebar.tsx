"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  Users,
  Sparkles,
  History,
  LogOut,
  ClipboardList,
  Briefcase,
  Trophy,
  X,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const recruiterNavItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Job Descriptions",
    href: "/job-descriptions",
    icon: Briefcase,
  },
  { label: "Candidate Resumes", href: "/resumes", icon: Users },
  { label: "Bulk Match", href: "/match", icon: Sparkles, exact: true },
  { label: "Match History", href: "/match/history", icon: History },
  { label: "HR Team", href: "/team", icon: UserPlus },
];

const candidateNavItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  { label: "Open Roles", href: "/job-descriptions", icon: Briefcase },
  { label: "My Resumes", href: "/resumes", icon: FileText },
  { label: "Applications", href: "/applications", icon: ClipboardList },
  { label: "AI Match", href: "/match", icon: Sparkles, exact: true },
  { label: "Match History", href: "/match/history", icon: History },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems =
    user.role === "recruiter" ? recruiterNavItems : candidateNavItems;

  const sidebarContent = (
    <div className="w-64 h-full bg-white border-r border-slate-200/80 flex flex-col px-3.5 py-5 select-none">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 mb-6">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-950 via-blue-900 to-indigo-700 flex items-center justify-center shadow-sm shadow-indigo-900/20 group-hover:scale-105 transition-transform">
            <Trophy size={16} className="text-emerald-400" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-slate-900 tracking-tight block text-[15px]">
              Khelo Tech
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Careers Portal
            </span>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Role Workspace Pill */}
      <div className="px-2 mb-4">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 capitalize">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            {user.role}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                isActive
                  ? "text-indigo-700"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-indigo-50/90 border border-indigo-100/80"
                />
              )}
              <Icon
                size={17}
                className={`relative z-10 shrink-0 ${
                  isActive ? "text-indigo-600" : "text-slate-400"
                }`}
              />
              <span className="relative z-10 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="mt-auto pt-4 border-t border-slate-200/80">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-slate-50/80 border border-slate-200/60 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user.email.split("@")[0]}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 h-full shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
