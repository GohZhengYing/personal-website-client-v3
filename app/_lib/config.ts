export const siteConfig = {
  name: 'Goh Zheng Ying',
  shortName: 'ZY',
  description:
    'Portfolio of Goh Zheng Ying, software engineer: selected projects, skills and contact details.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contacts' },
  ],
} as const;

export const API_URL = (process.env.NEXT_PUBLIC_SERVER_URL ?? '').replace(/\/+$/, '');

/** ID of the portfolio document that drives the site's content. */
export const PORTFOLIO_ID =
  process.env.NEXT_PUBLIC_PORTFOLIO_ID ?? '69777d53f34c5481bb1b78cb';
