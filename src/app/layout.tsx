import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider } from '@/lib/query-provider';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'Resume Matcher',
  description: 'AI-powered resume matching tool',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <div className="flex">
            <Sidebar />
            <main className="flex-1 min-h-screen bg-gray-50 p-8">
              {children}
            </main>
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}