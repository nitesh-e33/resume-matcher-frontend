"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  Sparkles,
  History,
  LogOut,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const recruiterNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: "My Job Descriptions", href: "/job-descriptions", icon: FileText },
  { label: 'Candidate Resumes', href: '/resumes', icon: Users },
  { label: "Bulk Match", href: "/match", icon: Sparkles, exact: true },
  { label: "Match History", href: "/match/history", icon: History },
];

const candidateNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: "Browse Jobs", href: "/job-descriptions", icon: FileText },
  { label: "My Resumes", href: "/resumes", icon: Users },
    { label: 'My Applications', href: '/applications', icon: ClipboardList },
  { label: "Match", href: "/match", icon: Sparkles, exact: true },
  { label: "Match History", href: "/match/history", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems =
    user.role === "recruiter" ? recruiterNavItems : candidateNavItems;

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col px-4 py-6 sticky top-0">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-white" />
        </div>
        <h1 className="text-lg font-bold truncate">Resume Matcher</h1>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-3 pl-4 pr-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-gray-400 hover:bg-gray-800/60 hover:text-white"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] bg-blue-500 rounded-r-full" />
              )}
              <Icon size={18} className="shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium shrink-0">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user.email}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800/60 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
