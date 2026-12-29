'use client';

import { Box, Container, Typography } from '@mui/material';
import SiteLayout from '../_layouts/SiteLayout';
import ProjectCard from '../_common/ProjectCard';
import SectionHeader from '../_common/SectionHeader';
import { ErrorState, LoadingState } from '../_common/Status';
import { usePortfolio } from '../_hooks/usePortfolio';

export default function Projects() {
  const { data, loading, error, retry } = usePortfolio();

  return (
    <SiteLayout>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <SectionHeader
          asPageTitle
          eyebrow="Portfolio"
          title="Projects"
          subtitle="Things I've designed and built, from side projects to production work."
        />

        {loading && !data && <LoadingState />}
        {error && !data && <ErrorState message={error} onRetry={retry} />}

        {data && data.projects.length === 0 && (
          <Typography color="text.secondary">No projects to show yet. Check back soon.</Typography>
        )}

        {data && data.projects.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              gap: 3,
            }}
          >
            {data.projects.map((project, i) => (
              <ProjectCard key={`${project.title}-${i}`} project={project} />
            ))}
          </Box>
        )}
      </Container>
    </SiteLayout>
  );
}
