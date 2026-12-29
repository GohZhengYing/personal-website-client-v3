'use client';

import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NextLink from 'next/link';
import SiteLayout from '../_layouts/SiteLayout';
import SectionHeader from '../_common/SectionHeader';
import SkillCard from '../_common/SkillCard';
import { ErrorState, LoadingState } from '../_common/Status';
import { usePortfolio } from '../_hooks/usePortfolio';

export default function About() {
  const { data, loading, error, retry } = usePortfolio();

  return (
    <SiteLayout>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <SectionHeader asPageTitle eyebrow="About" title="A little about me" />

        {loading && !data && <LoadingState />}
        {error && !data && <ErrorState message={error} onRetry={retry} />}

        {data && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: data.homePageImage ? '2fr 1fr' : '1fr' },
              gap: { xs: 5, md: 8 },
              alignItems: 'start',
            }}
          >
            <Box>
              <Typography
                color="text.secondary"
                sx={{ fontSize: { xs: '1.05rem', md: '1.125rem' }, lineHeight: 1.85, whiteSpace: 'pre-line', maxWidth: 720 }}
              >
                {data.aboutMe || 'More about me coming soon.'}
              </Typography>

              {data.homePageSkills.length > 0 && (
                <Box sx={{ mt: 6 }}>
                  <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
                    What I work with
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1.5}>
                    {data.homePageSkills.map((s) => (
                      <SkillCard key={s.skill} name={s.skill} image={s.image} />
                    ))}
                  </Stack>
                </Box>
              )}
            </Box>

            {data.homePageImage && (
              <Paper sx={{ p: 3, position: { md: 'sticky' }, top: { md: 100 }, border: '1px solid', borderColor: 'divider' }} elevation={0}>
                <Box
                  component="img"
                  src={data.homePageImage}
                  alt="Portrait"
                  sx={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 3, mb: 3 }}
                />
                <Typography fontWeight={600} sx={{ mb: 0.5 }}>
                  Want to work together?
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  I&apos;m always happy to chat about new opportunities.
                </Typography>
                <Button
                  component={NextLink}
                  href="/contacts"
                  variant="contained"
                  color="secondary"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                >
                  Get in touch
                </Button>
              </Paper>
            )}
          </Box>
        )}
      </Container>
    </SiteLayout>
  );
}
