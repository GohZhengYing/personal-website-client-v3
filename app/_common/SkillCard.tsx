import { Box, Typography } from '@mui/material';

type SkillCardProps = {
  name: string;
  image?: string;
};

export default function SkillCard({ name, image }: SkillCardProps) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        px: 2,
        py: 1.25,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        transition: 'border-color 200ms ease, transform 200ms ease, box-shadow 200ms ease',
        '&:hover': {
          borderColor: 'primary.main',
          transform: 'translateY(-2px)',
          boxShadow: '0 6px 16px -8px rgba(15, 23, 42, 0.25)',
        },
      }}
    >
      {image && (
        <Box
          component="img"
          src={image}
          alt=""
          aria-hidden
          loading="lazy"
          sx={{ width: 24, height: 24, objectFit: 'contain', flexShrink: 0 }}
        />
      )}
      <Typography fontWeight={500} fontSize="0.95rem" whiteSpace="nowrap">
        {name}
      </Typography>
    </Box>
  );
}
