import { Box, Paper, Typography } from '@mui/material';

type EditorSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
};

export default function EditorSection({ id, title, description, children }: EditorSectionProps) {
  return (
    <Paper
      component="section"
      id={id}
      aria-labelledby={`${id}-title`}
      elevation={0}
      sx={{ p: { xs: 2.5, sm: 4 }, border: '1px solid', borderColor: 'divider', scrollMarginTop: 96 }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography id={`${id}-title`} component="h2" variant="h6">
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>
      {children}
    </Paper>
  );
}
