'use client';

import { Box, Button, Container, Typography } from '@mui/material';
import NextLink from 'next/link';
import SiteLayout from './_layouts/SiteLayout';

export default function NotFound() {
  return (
    <SiteLayout>
      <Container maxWidth="sm" sx={{ py: { xs: 12, md: 18 }, textAlign: 'center' }}>
        <Typography variant="overline" color="primary" component="p">
          404
        </Typography>
        <Typography component="h1" variant="h3" sx={{ mb: 2 }}>
          Page not found
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 5 }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </Typography>
        <Box>
          <Button component={NextLink} href="/" variant="contained" color="secondary" size="large">
            Back to home
          </Button>
        </Box>
      </Container>
    </SiteLayout>
  );
}
