'use client';

import { Box, Button, Card, CardActionArea, Container, Stack, Typography } from '@mui/material';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import SiteLayout from '../_layouts/SiteLayout';
import SectionHeader from '../_common/SectionHeader';
import { ErrorState, LoadingState } from '../_common/Status';
import { usePortfolio } from '../_hooks/usePortfolio';

function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
}

export default function Contacts() {
  const { data, loading, error, retry } = usePortfolio();
  const c = data?.contacts;

  const channels = c
    ? [
        c.email && {
          name: 'Email',
          value: c.email,
          href: `mailto:${c.email}`,
          icon: <EmailOutlinedIcon />,
          color: '#2563EB',
          external: false,
        },
        c.linkedinUrl && {
          name: 'LinkedIn',
          value: displayUrl(c.linkedinUrl),
          href: c.linkedinUrl,
          icon: <LinkedInIcon />,
          color: '#0A66C2',
          external: true,
        },
        c.githubUrl && {
          name: 'GitHub',
          value: displayUrl(c.githubUrl),
          href: c.githubUrl,
          icon: <GitHubIcon />,
          color: '#0F172A',
          external: true,
        },
      ].filter((x): x is Exclude<typeof x, '' | undefined> => Boolean(x))
    : [];

  return (
    <SiteLayout>
      <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
        <SectionHeader
          asPageTitle
          eyebrow="Contact"
          title="Let's connect"
          subtitle="Whether it's a role, a project, a collaboration or just a hello, I'd love to hear from you. I usually reply within a couple of days."
        />

        {loading && !data && <LoadingState />}
        {error && !data && <ErrorState message={error} onRetry={retry} />}

        {data && (
          <>
            <Stack spacing={2}>
              {channels.map((ch) => (
                <Card key={ch.name} sx={{ '&:hover': { borderColor: ch.color, boxShadow: '0 12px 24px -16px rgba(15,23,42,0.3)' } }}>
                  <CardActionArea
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    sx={{ p: { xs: 2.5, sm: 3 }, display: 'flex', alignItems: 'center', gap: 2.5, justifyContent: 'flex-start' }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        color: ch.color,
                        bgcolor: `${ch.color}14`,
                      }}
                    >
                      {ch.icon}
                    </Box>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography fontWeight={600}>{ch.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {ch.value}
                      </Typography>
                    </Box>
                    <ArrowOutwardIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </CardActionArea>
                </Card>
              ))}
            </Stack>

            {c?.email && (
              <Box sx={{ mt: 6, textAlign: 'center' }}>
                <Button
                  href={`mailto:${c.email}`}
                  variant="contained"
                  color="secondary"
                  size="large"
                  startIcon={<EmailOutlinedIcon />}
                >
                  Send me an email
                </Button>
              </Box>
            )}

            {channels.length === 0 && (
              <Typography color="text.secondary">Contact details will be added soon.</Typography>
            )}
          </>
        )}
      </Container>
    </SiteLayout>
  );
}
