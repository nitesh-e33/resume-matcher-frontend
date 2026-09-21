import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { QueryProvider } from '@/lib/query-provider';
import { Sidebar } from '@/components/Sidebar';
import { PageTransition } from '@/components/PageTransition';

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
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#1f2937',
                color: '#fff',
                fontSize: '14px',
                borderRadius: '10px',
              },
              success: {
                iconTheme: { primary: '#10b981', secondary: '#fff' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#fff' },
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}