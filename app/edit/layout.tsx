import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit content',
  description: 'Manage site content.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
