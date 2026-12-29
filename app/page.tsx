'use client';

import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NextLink from 'next/link';
import SiteLayout from './_layouts/SiteLayout';
import SkillCard from './_common/SkillCard';
import ProjectCard from './_common/ProjectCard';
import SectionHeader from './_common/SectionHeader';
import { ErrorState, LoadingState } from './_common/Status';
import { usePortfolio } from './_hooks/usePortfolio';

const FEATURED_COUNT = 3;

export default function Home() {
  const { data, loading, error, retry } = usePortfolio();

  return (
    <SiteLayout>
      {loading && !data && <LoadingState />}
      {error && !data && <ErrorState message={error} onRetry={retry} />}

      {data && (
        <>
          {/* HERO */}
          <Box
            component="section"
            sx={{
              position: 'relative',
              overflow: 'hidden',
              background:
                'radial-gradient(60rem 30rem at 85% -10%, rgba(37, 99, 235, 0.12), transparent 60%), radial-gradient(40rem 24rem at -10% 110%, rgba(15, 23, 42, 0.06), transparent 60%)',
            }}
          >
            <Container maxWidth="lg" sx={{ py: { xs: 8, md: 14 } }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: data.homePageImage ? '1.4fr 1fr' : '1fr' },
                  gap: { xs: 6, md: 8 },
                  alignItems: 'center',
                }}
              >
                <Box sx={{ textAlign: { xs: 'center', md: 'left' }, order: { xs: 2, md: 1 } }}>
                  <Typography
                    component="h1"
                    variant="h1"
                    sx={{ fontSize: { xs: '2.25rem', sm: '3rem', md: '3.75rem' }, mb: 3 }}
                  >
                    {data.homePageHeader}
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{
                      fontSize: { xs: '1.05rem', md: '1.2rem' },
                      lineHeight: 1.75,
                      maxWidth: 620,
                      mx: { xs: 'auto', md: 0 },
                      mb: 5,
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {data.homePageBody}
                  </Typography>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    justifyContent={{ xs: 'center', md: 'flex-start' }}
                  >
                    <Button
                      component={NextLink}
                      href="/projects"
                      variant="contained"
                      color="secondary"
                      size="large"
                      endIcon={<ArrowForwardIcon />}
                    >
                      View my work
                    </Button>
                    <Button component={NextLink} href="/contacts" variant="outlined" color="secondary" size="large">
                      Get in touch
                    </Button>
                  </Stack>
                </Box>

                {data.homePageImage && (
                  <Box sx={{ order: { xs: 1, md: 2 }, display: 'flex', justifyContent: 'center' }}>
                    <Box
                      sx={{
                        position: 'relative',
                        width: { xs: 200, sm: 260, md: '100%' },
                        maxWidth: 380,
                        aspectRatio: '1',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          inset: 0,
                          borderRadius: '32px',
                          transform: 'rotate(6deg)',
                          background: 'linear-gradient(135deg, #2563EB, #60A5FA)',
                          opacity: 0.2,
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={data.homePageImage}
                        alt={data.homePageHeader || 'Portrait'}
                        sx={{
                          position: 'relative',
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '32px',
                          border: '6px solid',
                          borderColor: 'background.paper',
                          boxShadow: '0 30px 60px -30px rgba(15, 23, 42, 0.45)',
                          bgcolor: 'background.paper',
                        }}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            </Container>
          </Box>

          {/* SKILLS */}
          {data.homePageSkills.length > 0 && (
            <Box component="section" sx={{ py: { xs: 8, md: 10 }, bgcolor: 'background.paper', borderBlock: '1px solid', borderColor: 'divider' }}>
              <Container maxWidth="lg">
                <SectionHeader
                  eyebrow="Toolkit"
                  title="Skills & technologies"
                  subtitle="The languages, frameworks and tools I use to design, build and ship software."
                />
                <Stack direction="row" flexWrap="wrap" gap={1.5}>
                  {data.homePageSkills.map((skill) => (
                    <SkillCard key={skill.skill} name={skill.skill} image={skill.image} />
                  ))}
                </Stack>
              </Container>
            </Box>
          )}

          {/* FEATURED PROJECTS */}
          {data.projects.length > 0 && (
            <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
              <Container maxWidth="lg">
                <SectionHeader
                  eyebrow="Portfolio"
                  title="Featured projects"
                  subtitle="A selection of things I've built recently."
                  action={
                    data.projects.length > FEATURED_COUNT && (
                      <Button component={NextLink} href="/projects" endIcon={<ArrowForwardIcon />}>
                        All projects
                      </Button>
                    )
                  }
                />
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                    gap: 3,
                  }}
                >
                  {data.projects.slice(0, FEATURED_COUNT).map((project, i) => (
                    <ProjectCard key={`${project.title}-${i}`} project={project} />
                  ))}
                </Box>
              </Container>
            </Box>
          )}

          {/* CTA */}
          <Box component="section" sx={{ pb: { xs: 8, md: 12 }, pt: data.projects.length ? 0 : { xs: 8, md: 12 } }}>
            <Container maxWidth="lg">
              <Paper
                sx={{
                  p: { xs: 4, md: 7 },
                  textAlign: 'center',
                  color: 'common.white',
                  background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
                }}
              >
                <Typography component="h2" variant="h4" sx={{ mb: 1.5 }}>
                  Let&apos;s build something together
                </Typography>
                <Typography sx={{ opacity: 0.8, maxWidth: 560, mx: 'auto', mb: 4 }}>
                  Open to new opportunities, collaborations and interesting problems. I&apos;d love to hear from you.
                </Typography>
                <Button
                  component={NextLink}
                  href="/contacts"
                  variant="contained"
                  size="large"
                  sx={{ bgcolor: 'common.white', color: 'secondary.main', '&:hover': { bgcolor: '#E2E8F0' } }}
                >
                  Contact me
                </Button>
              </Paper>
            </Container>
          </Box>
        </>
      )}
    </SiteLayout>
  );
}
