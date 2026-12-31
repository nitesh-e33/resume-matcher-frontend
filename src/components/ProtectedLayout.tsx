"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Sidebar } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { PageTransition } from "@/components/PageTransition";
import { CommandPalette } from "@/components/CommandPalette";

const PUBLIC_ROUTES = ["/", "/login", "/register"];

export function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const isAlwaysAccessibleRoute = pathname.startsWith("/jobs/");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    if (isLoading || isAlwaysAccessibleRoute) return;
    if (!user && !isPublicRoute) {
      router.push("/login");
    }
    if (user && isPublicRoute) {
      router.push("/dashboard");
    }
  }, [user, isLoading, isPublicRoute, isAlwaysAccessibleRoute, router]);

  if (isAlwaysAccessibleRoute) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-600/25"
        >
          <Sparkles size={20} className="text-white" />
        </motion.div>
        <p className="text-slate-500 text-xs font-medium tracking-wide">
          Loading workspace...
        </p>
      </div>
    );
  }

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          onOpenMenu={() => setMobileMenuOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onToggle={() => setCommandOpen((prev) => !prev)}
      />
    </div>
  );
}
