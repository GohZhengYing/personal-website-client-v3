'use client';

import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MenuIcon from '@mui/icons-material/Menu';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { siteConfig } from '../_lib/config';
import { usePortfolio } from '../_hooks/usePortfolio';

type SiteLayoutProps = {
  children: React.ReactNode;
  /** Hide the footer (e.g. on the editor where a sticky action bar sits at the bottom). */
  hideFooter?: boolean;
};

function isActive(pathname: string, href: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
}

export default function SiteLayout({ children, hideFooter = false }: SiteLayoutProps) {
  const pathname = usePathname() ?? '/';
  const { data } = usePortfolio();
  // The Apps page only appears in the menu once there is something to show on it.
  const nav = data?.apps.length
    ? [...siteConfig.nav.slice(0, 2), { label: 'Apps', href: '/apps' }, ...siteConfig.nav.slice(2)]
    : siteConfig.nav;
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="a"
        href="#main"
        sx={{
          position: 'absolute',
          left: -9999,
          '&:focus': { left: 16, top: 16, zIndex: 2000, bgcolor: 'background.paper', p: 1, borderRadius: 1 },
        }}
      >
        Skip to content
      </Box>

      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: 'rgba(248, 250, 252, 0.8)',
          backdropFilter: 'saturate(180%) blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 60, md: 68 }, justifyContent: 'space-between' }}>
            <Box
              component={NextLink}
              href="/"
              aria-label={`${siteConfig.name}, home`}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.primary', textDecoration: 'none' }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '10px',
                  bgcolor: 'secondary.main',
                  color: 'secondary.contrastText',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  letterSpacing: '0.02em',
                }}
              >
                {siteConfig.shortName}
              </Box>
              <Typography fontWeight={700} sx={{ display: { xs: 'none', sm: 'block' } }}>
                {siteConfig.name}
              </Typography>
            </Box>

            <Stack component="nav" aria-label="Main" direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
              {nav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Button
                    key={item.href}
                    component={NextLink}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      color: active ? 'text.primary' : 'text.secondary',
                      fontWeight: active ? 700 : 500,
                      px: 2,
                      position: 'relative',
                      '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.04)', color: 'text.primary' },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 16,
                        right: 16,
                        bottom: 4,
                        height: 2,
                        borderRadius: 2,
                        bgcolor: 'primary.main',
                        transform: active ? 'scaleX(1)' : 'scaleX(0)',
                        transition: 'transform 200ms ease',
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Stack>

            <IconButton
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { xs: 'inline-flex', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: 280 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <List component="nav" aria-label="Main">
          {nav.map((item) => (
            <ListItemButton
              key={item.href}
              component={NextLink}
              href={item.href}
              selected={isActive(pathname, item.href)}
              onClick={() => setDrawerOpen(false)}
              sx={{ mx: 1, borderRadius: 2 }}
            >
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box component="main" id="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>

      {!hideFooter && <SiteFooter />}
    </Box>
  );
}

function SiteFooter() {
  const { data } = usePortfolio();
  const contacts = data?.contacts;
  const links = [
    contacts?.githubUrl && { label: 'GitHub', href: contacts.githubUrl, icon: <GitHubIcon fontSize="small" /> },
    contacts?.linkedinUrl && { label: 'LinkedIn', href: contacts.linkedinUrl, icon: <LinkedInIcon fontSize="small" /> },
    contacts?.email && { label: 'Email', href: `mailto:${contacts.email}`, icon: <EmailOutlinedIcon fontSize="small" /> },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode }[];

  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
          sx={{ py: 4 }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </Typography>
          <Stack direction="row" spacing={0.5}>
            {links.map((l) => (
              <IconButton
                key={l.label}
                component="a"
                href={l.href}
                target={l.href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={l.label}
                sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
              >
                {l.icon}
              </IconButton>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
