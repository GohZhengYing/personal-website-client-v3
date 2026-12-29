'use client';

import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import AndroidIcon from '@mui/icons-material/Android';
import AppleIcon from '@mui/icons-material/Apple';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DownloadIcon from '@mui/icons-material/Download';
import GitHubIcon from '@mui/icons-material/GitHub';
import ShopIcon from '@mui/icons-material/Shop';
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Suspense, useEffect } from 'react';
import SectionHeader from '../_common/SectionHeader';
import { ErrorState, LoadingState } from '../_common/Status';
import { usePortfolio } from '../_hooks/usePortfolio';
import SiteLayout from '../_layouts/SiteLayout';
import { appPath, downloadHref, formatBytes, platformLabels } from '../_lib/apps';
import { siteConfig } from '../_lib/config';
import { AppItem } from '../_types/project';
import AppRunner from './AppRunner';

export default function AppsPage() {
  return (
    <SiteLayout>
      {/* useSearchParams needs a Suspense boundary in a statically exported page. */}
      <Suspense fallback={<LoadingState />}>
        <AppsContent />
      </Suspense>
    </SiteLayout>
  );
}

function AppsContent() {
  const slug = useSearchParams().get('app');
  const { data, loading, error, retry } = usePortfolio();

  if (loading && !data) return <LoadingState />;
  if (error && !data) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;

  if (slug) {
    const app = data.apps.find((a) => a.slug === slug);
    return app ? <AppDetail app={app} /> : <AppNotFound />;
  }
  return <AppList apps={data.apps} />;
}

/* ------------------------------ List ------------------------------ */

function AppList({ apps }: { apps: AppItem[] }) {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
      <SectionHeader
        asPageTitle
        eyebrow="Playground"
        title="Try my apps"
        subtitle="Run my mobile apps right here in your browser, or install them on your phone."
      />
      {apps.length === 0 ? (
        <Typography color="text.secondary">No apps to show yet. Check back soon.</Typography>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 3 }}>
          {apps.map((app) => (
            <Card key={app.slug} sx={{ '&:hover': { borderColor: 'primary.main', transform: 'translateY(-4px)', boxShadow: '0 16px 32px -16px rgba(15,23,42,0.25)' } }}>
              <CardActionArea component={NextLink} href={appPath(app.slug)} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <AppIcon app={app} size={56} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography component="h2" variant="h6" noWrap>
                      {app.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {platformLabels[app.platform]}
                    </Typography>
                  </Box>
                </Stack>
                {app.tagline && (
                  <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                    {app.tagline}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'primary.main', fontWeight: 600 }}>
                  <Typography fontWeight={600} variant="body2">
                    {app.embedUrl ? 'Try it live' : 'View app'}
                  </Typography>
                  <ArrowForwardIcon fontSize="small" />
                </Stack>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}
    </Container>
  );
}

/* ----------------------------- Detail ----------------------------- */

function AppDetail({ app }: { app: AppItem }) {
  const download = downloadHref(app);
  // This view only renders in the browser (it depends on the query string), so window is available.
  const pageUrl = typeof window === 'undefined' ? '' : window.location.href;

  useEffect(() => {
    document.title = `${app.name} | ${siteConfig.name}`;
  }, [app.name]);

  // Scanning the QR installs the APK directly when there is one; otherwise it opens this page.
  const qrValue = download || pageUrl;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
      <Button component={NextLink} href="/apps" startIcon={<ArrowBackIcon />} color="inherit" sx={{ mb: 3, ml: -1 }}>
        All apps
      </Button>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: app.embedUrl ? '1fr auto' : '1fr' },
          gap: { xs: 6, md: 8 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={2.5} alignItems="center" sx={{ mb: 3 }}>
            <AppIcon app={app} size={72} />
            <Box sx={{ minWidth: 0 }}>
              <Typography component="h1" variant="h3" sx={{ fontSize: { xs: '1.9rem', md: '2.5rem' } }}>
                {app.name}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip
                  size="small"
                  icon={app.platform === 'ios' ? <AppleIcon /> : <AndroidIcon />}
                  label={platformLabels[app.platform]}
                />
                {app.apkSize > 0 && <Chip size="small" variant="outlined" label={`APK · ${formatBytes(app.apkSize)}`} />}
              </Stack>
            </Box>
          </Stack>

          {app.tagline && (
            <Typography color="text.secondary" sx={{ fontSize: '1.15rem', mb: 3 }}>
              {app.tagline}
            </Typography>
          )}

          {app.description && (
            <Typography color="text.secondary" sx={{ whiteSpace: 'pre-line', lineHeight: 1.8, mb: 4, maxWidth: 640 }}>
              {app.description}
            </Typography>
          )}

          {app.skills.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 4 }}>
              {app.skills.map((s) => (
                <Chip key={s} size="small" label={s} sx={{ bgcolor: 'primary.light', color: 'primary.dark' }} />
              ))}
            </Stack>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 5 }}>
            {download && (
              <Button href={download} variant="contained" color="secondary" startIcon={<DownloadIcon />} size="large">
                Download APK
              </Button>
            )}
            {app.playStoreUrl && (
              <Button href={app.playStoreUrl} target="_blank" rel="noopener noreferrer" variant="outlined" color="secondary" startIcon={<ShopIcon />} size="large">
                Google Play
              </Button>
            )}
            {app.appStoreUrl && (
              <Button href={app.appStoreUrl} target="_blank" rel="noopener noreferrer" variant="outlined" color="secondary" startIcon={<AppleIcon />} size="large">
                App Store
              </Button>
            )}
            {app.sourceUrl && (
              <Button href={app.sourceUrl} target="_blank" rel="noopener noreferrer" color="inherit" startIcon={<GitHubIcon />} size="large">
                Source code
              </Button>
            )}
          </Stack>

          {qrValue && (
            <Paper elevation={0} sx={{ p: 2.5, display: 'inline-flex', gap: 2.5, alignItems: 'center', border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ p: 1, bgcolor: '#fff', borderRadius: 1.5, lineHeight: 0 }}>
                <QRCodeSVG value={qrValue} size={104} marginSize={0} />
              </Box>
              <Box sx={{ maxWidth: 220 }}>
                <Typography fontWeight={600} variant="body2">
                  {download ? 'Install on your phone' : 'Open on your phone'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {download
                    ? 'Scan with your Android camera to download the APK. You may need to allow installs from your browser.'
                    : 'Scan with your phone camera to open this page.'}
                </Typography>
              </Box>
            </Paper>
          )}

          {!app.embedUrl && !download && !app.playStoreUrl && !app.appStoreUrl && (
            <Alert severity="info" variant="outlined">
              A live demo for this app is coming soon.
            </Alert>
          )}
        </Box>

        {app.embedUrl && (
          <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
            <AppRunner app={app} />
          </Box>
        )}
      </Box>
    </Container>
  );
}

function AppNotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 12, md: 16 }, textAlign: 'center' }}>
      <Typography component="h1" variant="h4" sx={{ mb: 2 }}>
        App not found
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        This app may have been renamed or removed.
      </Typography>
      <Button component={NextLink} href="/apps" variant="contained" color="secondary">
        See all apps
      </Button>
    </Container>
  );
}

function AppIcon({ app, size }: { app: AppItem; size: number }) {
  return app.icon ? (
    <Box
      component="img"
      src={app.icon}
      alt=""
      sx={{ width: size, height: size, borderRadius: `${Math.round(size * 0.22)}px`, objectFit: 'cover', flexShrink: 0, border: '1px solid', borderColor: 'divider' }}
    />
  ) : (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        borderRadius: `${Math.round(size * 0.22)}px`,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'secondary.main',
        color: 'secondary.contrastText',
        fontWeight: 800,
        fontSize: size / 2.4,
      }}
    >
      {app.name.charAt(0).toUpperCase()}
    </Box>
  );
}
