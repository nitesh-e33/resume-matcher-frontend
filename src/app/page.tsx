'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '@/lib/api/dashboard';
import { FileText, Users, Sparkles, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  });

  const scoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600 bg-green-50';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const statCards = [
    {
      label: 'Job Descriptions',
      value: stats?.totalJobDescriptions ?? 0,
      href: '/job-descriptions',
      color: 'bg-blue-50 text-blue-600',
      icon: FileText,
    },
    {
      label: 'Resumes',
      value: stats?.totalResumes ?? 0,
      href: '/resumes',
      color: 'bg-purple-50 text-purple-600',
      icon: Users,
    },
    {
      label: 'Matches Run',
      value: stats?.totalMatches ?? 0,
      href: '/match/history',
      color: 'bg-emerald-50 text-emerald-600',
      icon: Sparkles,
    },
    {
      label: 'Avg. Match Score',
      value: `${stats?.averageScore ?? 0}%`,
      href: '/match/history',
      color: 'bg-amber-50 text-amber-600',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of your resume matching activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${card.color}`}
              >
                <Icon size={18} />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {isLoading ? (
                  <span className="inline-block w-10 h-7 bg-gray-100 rounded animate-pulse" />
                ) : (
                  card.value
                )}
              </p>
              <p className="text-sm text-gray-500 mt-1">{card.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          href="/job-descriptions/new"
          className="bg-blue-600 text-white rounded-xl p-5 hover:bg-blue-700 transition-colors"
        >
          <p className="font-medium">+ New Job Description</p>
          <p className="text-sm text-blue-100 mt-1">
            Add a job to match resumes against
          </p>
        </Link>
        <Link
          href="/resumes/new"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all"
        >
          <p className="font-medium text-gray-900">+ Upload Resume</p>
          <p className="text-sm text-gray-500 mt-1">
            Add a candidate resume
          </p>
        </Link>
        <Link
          href="/match"
          className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all"
        >
          <p className="font-medium text-gray-900">Run a Match</p>
          <p className="text-sm text-gray-500 mt-1">
            Get an AI-powered match score
          </p>
        </Link>
      </div>

      {/* Recent Matches */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Matches
          </h2>
          <Link
            href="/match/history"
            className="text-sm text-blue-600 hover:underline"
          >
            View all →
          </Link>
        </div>

        {isLoading && (
          <div className="p-6 pt-0 space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-gray-100 rounded-lg animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && stats?.recentMatches.length === 0 && (
          <p className="text-gray-500 text-sm px-6 pb-6">
            No matches run yet.
          </p>
        )}

        <ul className="divide-y divide-gray-100">
          {stats?.recentMatches.map((match) => (
            <li key={match.id}>
              <Link
                href={`/match/history/${match.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {match.jobDescriptionTitle}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    vs {match.resumeFilename}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-lg shrink-0 ${scoreColor(
                    match.score,
                  )}`}
                >
                  {match.score}%
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}