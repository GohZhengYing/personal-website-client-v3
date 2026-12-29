import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Apps',
  description: 'Try my mobile apps live in the browser, or download them to your phone.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
