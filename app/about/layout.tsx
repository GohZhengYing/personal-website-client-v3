import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Background, experience and the tools I work with.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
