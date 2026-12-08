"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  LayoutDashboard,
  Briefcase,
  FileText,
  Sparkles,
  History,
  ClipboardList,
  Plus,
  Upload,
  Globe,
  CornerDownLeft,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getJobDescriptions } from "@/lib/api/job-descriptions";
import { getResumes } from "@/lib/api/resumes";

interface CommandItem {
  id: string;
  label: string;
  subtitle?: string;
  category: "Navigation" | "Jobs" | "Resumes";
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onToggle,
}: CommandPaletteProps) {
  const router = useRouter();
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: jobs } = useQuery({
    queryKey: ["job-descriptions"],
    queryFn: getJobDescriptions,
    enabled: isOpen && !!user,
  });

  const { data: resumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: getResumes,
    enabled: isOpen && !!user,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onToggle();
      } else if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, onToggle]);

  const items = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      {
        id: "nav-dashboard",
        label: "Dashboard",
        subtitle: "Workspace overview & metrics",
        category: "Navigation",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        id: "nav-jobs",
        label: isRecruiter ? "Job Descriptions" : "Browse Jobs",
        subtitle: "Explore & manage roles",
        category: "Navigation",
        href: "/job-descriptions",
        icon: Briefcase,
      },
      {
        id: "nav-resumes",
        label: isRecruiter ? "Candidate Resumes" : "My Resumes",
        subtitle: "PDF library & Q&A",
        category: "Navigation",
        href: "/resumes",
        icon: FileText,
      },
      {
        id: "nav-match",
        label: isRecruiter ? "Bulk Match Studio" : "AI Match Studio",
        subtitle: "Score resumes & AI tools",
        category: "Navigation",
        href: "/match",
        icon: Sparkles,
      },
      {
        id: "nav-history",
        label: "Match History",
        subtitle: "Past compatibility reports",
        category: "Navigation",
        href: "/match/history",
        icon: History,
      },
    ];

    if (isRecruiter) {
      nav.push({
        id: "nav-new-job",
        label: "Create New Job Description",
        subtitle: "Post a role or draft with AI",
        category: "Navigation",
        href: "/job-descriptions/new",
        icon: Plus,
      });
    } else {
      nav.push(
        {
          id: "nav-live-jobs",
          label: "Live External Jobs",
          subtitle: "LinkedIn, Indeed & live public postings",
          category: "Navigation",
          href: "/live-jobs",
          icon: Globe,
        },
        {
          id: "nav-apps",
          label: "My Applications",
          subtitle: "Track hiring pipeline status",
          category: "Navigation",
          href: "/applications",
          icon: ClipboardList,
        },
        {
          id: "nav-upload",
          label: "Upload New Resume",
          subtitle: "Add a PDF resume",
          category: "Navigation",
          href: "/resumes/new",
          icon: Upload,
        },
      );
    }

    const jobItems: CommandItem[] = (jobs ?? []).slice(0, 6).map((j) => ({
      id: `job-${j.id}`,
      label: j.title,
      subtitle: j.companyName ?? j.location ?? "Job description",
      category: "Jobs",
      href: `/job-descriptions/${j.id}`,
      icon: Briefcase,
    }));

    const resumeItems: CommandItem[] = (resumes ?? []).slice(0, 6).map((r) => ({
      id: `resume-${r.id}`,
      label: r.originalFilename,
      subtitle: "PDF Resume",
      category: "Resumes",
      href: `/resumes/${r.id}`,
      icon: FileText,
    }));

    const all = [...nav, ...jobItems, ...resumeItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [isRecruiter, jobs, resumes, query]);

  const handleSelect = (item: CommandItem) => {
    onClose();
    setQuery("");
    router.push(item.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0,
      );
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      handleSelect(items[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search pages, jobs, or resumes..."
                className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="text-[10px] font-mono font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {items.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-10">
                  No results found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-indigo-50 text-indigo-950"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Icon size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {item.label}
                          </p>
                          {item.subtitle && (
                            <p className="text-xs text-slate-400 truncate">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {item.category}
                        </span>
                        {active && (
                          <CornerDownLeft size={13} className="text-indigo-500" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Use ↑ ↓ to navigate</span>
              <span>↵ Enter to open</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
