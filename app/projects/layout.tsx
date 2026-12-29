import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected software projects I have designed and built.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
