import { Box, Typography } from '@mui/material';

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Render the title as the page's h1 (for page headers) instead of an h2. */
  asPageTitle?: boolean;
  action?: React.ReactNode;
};

export default function SectionHeader({ eyebrow, title, subtitle, asPageTitle, action }: SectionHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'flex-end' },
        justifyContent: 'space-between',
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 2,
        mb: { xs: 4, md: 5 },
      }}
    >
      <Box sx={{ maxWidth: 680 }}>
        {eyebrow && (
          <Typography variant="overline" color="primary" component="p" sx={{ mb: 1 }}>
            {eyebrow}
          </Typography>
        )}
        <Typography
          component={asPageTitle ? 'h1' : 'h2'}
          variant={asPageTitle ? 'h3' : 'h4'}
          sx={asPageTitle ? { fontSize: { xs: '2rem', md: '2.75rem' } } : undefined}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" variant="subtitle1" sx={{ mt: 1.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}
