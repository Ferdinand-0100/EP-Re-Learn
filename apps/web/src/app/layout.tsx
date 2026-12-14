import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { LangProvider } from '@/lib/i18n';
import NavigationProgress from '@/components/NavigationProgress';

export const metadata: Metadata = {
  title: 'Re:Learn',
  description: 'Turn the pages you read into a personal quiz library.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full min-h-screen bg-[#e8e0d0]">
        <LangProvider>
          <Suspense>
            <NavigationProgress />
          </Suspense>
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
