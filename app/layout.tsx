import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { themeScript } from '@/components/Theme';
import { NavigationProgress } from '@/components/NavigationProgress';

export const metadata: Metadata = {
  title: { default: 'ICpEP.SE CIT-U Portal', template: '%s · ICpEP.SE CIT-U' },
  description: 'Official portal of the CIT-U Computer Engineering student organization – events, news, announcements and membership.',
  icons: { icon: '/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen font-sans">
        <Suspense fallback={null}><NavigationProgress /></Suspense>
        {children}
      </body>
    </html>
  );
}
