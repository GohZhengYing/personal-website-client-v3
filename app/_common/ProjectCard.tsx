import { Box, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import { ProjectItem } from '../_types/project';

function CardBody({ project }: { project: ProjectItem }) {
  return (
    <>
      <Box
        sx={{
          aspectRatio: '16 / 9',
          bgcolor: '#F1F5F9',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
        }}
      >
        {project.image ? (
          <Box
            component="img"
            src={project.image}
            alt={`${project.title} preview`}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 2 }}
          />
        ) : (
          <Typography variant="h3" color="text.disabled" fontWeight={800} aria-hidden>
            {project.title.charAt(0).toUpperCase()}
          </Typography>
        )}
      </Box>

      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1.5, flexGrow: 1 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Typography component="h3" variant="h6" lineHeight={1.35}>
            {project.title}
          </Typography>
          {project.link && (
            <ArrowOutwardIcon
              className="project-arrow"
              fontSize="small"
              sx={{ color: 'text.secondary', mt: 0.5, transition: 'transform 200ms ease, color 200ms ease' }}
            />
          )}
        </Stack>

        <Typography color="text.secondary" variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7, flexGrow: 1 }}>
          {project.body}
        </Typography>

        {project.skills.length > 0 && (
          <Stack direction="row" flexWrap="wrap" gap={1} sx={{ pt: 1 }}>
            {project.skills.map((skill) => (
              <Chip key={skill} label={skill} size="small" sx={{ bgcolor: 'primary.light', color: 'primary.dark' }} />
            ))}
          </Stack>
        )}
      </Box>
    </>
  );
}

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const interactive = Boolean(project.link);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...(interactive && {
          '&:hover': {
            borderColor: 'primary.main',
            transform: 'translateY(-4px)',
            boxShadow: '0 16px 32px -16px rgba(15, 23, 42, 0.25)',
          },
          '&:hover .project-arrow': { transform: 'translate(2px, -2px)', color: 'primary.main' },
        }),
      }}
    >
      {interactive ? (
        <CardActionArea
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} (opens in a new tab)`}
          sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
        >
          <CardBody project={project} />
        </CardActionArea>
      ) : (
        <CardBody project={project} />
      )}
    </Card>
  );
}
