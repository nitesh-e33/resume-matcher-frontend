"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  UserPlus,
  Users,
  Mail,
  Building2,
  Calendar,
  X,
  ShieldCheck,
  Lock,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { createRecruiter, getRecruiters } from "@/lib/api/users";
import { ModalShell } from "@/components/ui/ModalShell";
import {
  EmptyState,
  SkeletonList,
  fadeUpItem,
  staggerContainer,
} from "@/components/ui/MotionPrimitives";

export default function TeamPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isRecruiter = user?.role === "recruiter";

  const [showAddModal, setShowAddModal] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("Khelo Tech");

  const { data: recruiters, isLoading } = useQuery({
    queryKey: ["recruiters"],
    queryFn: getRecruiters,
    enabled: isRecruiter,
  });

  const createMutation = useMutation({
    mutationFn: createRecruiter,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["recruiters"] });
      toast.success(`Added recruiter account for ${created.email}`);
      setShowAddModal(false);
      setFullName("");
      setEmail("");
      setPassword("");
      setCompanyName("Khelo Tech");
    },
    onError: (error: unknown) => {
      const err = error as {
        response?: { data?: { message?: string | string[] } };
      };
      const raw = err?.response?.data?.message;
      toast.error(
        Array.isArray(raw) ? raw.join(", ") : (raw ?? "Failed to add recruiter"),
      );
    },
  });

  if (!isRecruiter) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-10 text-center">
        <p className="text-sm font-medium text-slate-600">
          This page is restricted to HR &amp; recruiter accounts.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            HR &amp; Hiring Team
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create recruiter accounts directly without database access
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20 cursor-pointer"
        >
          <UserPlus size={16} />
          Add Recruiter
        </button>
      </div>

      <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-4 py-3 flex items-start gap-2.5 text-xs text-indigo-900">
        <ShieldCheck size={16} className="text-indigo-600 shrink-0 mt-0.5" />
        <p>
          Public recruiter signup is disabled on the careers portal. Accounts
          you add here can immediately sign in as recruiters to post jobs,
          review applicants, and schedule interviews.
        </p>
      </div>

      {isLoading && <SkeletonList count={3} height="h-24" />}

      {!isLoading && (!recruiters || recruiters.length === 0) && (
        <EmptyState
          icon={Users}
          title="No recruiters found"
          description="Add your first HR team member to get started."
        />
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {recruiters?.map((member) => (
          <motion.div
            key={member.id}
            variants={fadeUpItem}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-start gap-3.5"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-900 to-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {member.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900 truncate">
                  {member.fullName}
                </h3>
                {member.id === user?.id && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    You
                  </span>
                )}
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 truncate max-w-full">
                <Mail size={12} className="text-slate-400 shrink-0" />
                <span className="truncate">{member.email}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Building2 size={11} />
                  {member.companyName ?? "Khelo Tech"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar size={11} />
                  Joined{" "}
                  {new Date(member.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Add Recruiter Modal */}
      <ModalShell
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              fullName: fullName.trim(),
              email: email.trim(),
              password,
              companyName: companyName.trim() || "Khelo Tech",
            });
          }}
          className="space-y-4"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <UserPlus size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Add Recruiter Account
                </h3>
                <p className="text-xs text-slate-500">
                  Share the email &amp; temporary password securely
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <UserIcon
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Verma"
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Work Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hiring@khelotech.com"
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Temporary Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Company Name
            </label>
            <div className="relative">
              <Building2
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Khelo Tech"
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
            >
              <UserPlus size={14} />
              {createMutation.isPending ? "Creating..." : "Create Recruiter"}
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
