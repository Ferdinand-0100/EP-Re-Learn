import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
