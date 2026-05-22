import type { Metadata } from 'next';
import { Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { TopNav } from '../components/nav/TopNav';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Travel Portfolio Gallery',
  description: 'A warm editorial travel gallery showcasing journeys, cities, and stories.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${serif.className} ${mono.className} min-h-screen bg-cream-bg text-ink-soft`}>
        <TopNav />
        {children}
      </body>
    </html>
  );
}
