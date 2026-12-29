import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch by email, LinkedIn or GitHub.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
