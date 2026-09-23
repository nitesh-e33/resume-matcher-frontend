"use client";

import { useAuth } from "@/lib/auth-context";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function TopHeader() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex items-center justify-between px-8 py-5 bg-white border-b border-gray-100 sticky top-0 z-10">
      <div>
        <p className="text-sm text-gray-400">{today}</p>
        <h2 className="text-lg font-semibold text-gray-900">
          {getGreeting()}
          {user ? `, ${user.email.split("@")[0]}` : ""} 👋
        </h2>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 capitalize">
          {user?.role}
        </span>
      </div>
    </header>
  );
}
