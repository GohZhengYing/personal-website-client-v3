'use client';

import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useState } from 'react';
import { isAppetizeUrl, toEmbedUrl } from '../_lib/apps';
import { AppItem } from '../_types/project';

const PHONE_WIDTH = 360;
const PHONE_HEIGHT = 760;

/**
 * Runs an app's interactive build in an iframe. The iframe only loads after the visitor
 * presses "Launch", so streamed emulator sessions (which are metered) aren't started on
 * every page view. Appetize renders its own device skin, so it isn't wrapped in ours.
 */
export default function AppRunner({ app }: { app: AppItem }) {
  const [launched, setLaunched] = useState(false);
  const [session, setSession] = useState(0);
  const src = toEmbedUrl(app.embedUrl);
  const appetize = isAppetizeUrl(src);

  const screen = launched ? (
    <Box
      key={session}
      component="iframe"
      src={src}
      title={`${app.name}: live demo`}
      allow="autoplay; clipboard-read; clipboard-write; fullscreen; microphone; camera; geolocation"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      sx={{ border: 0, width: '100%', height: '100%', display: 'block', bgcolor: appetize ? 'transparent' : '#fff' }}
    />
  ) : (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={2.5}
      sx={{
        height: '100%',
        px: 3,
        textAlign: 'center',
        color: 'common.white',
        background: 'linear-gradient(160deg, #0F172A 0%, #1E3A8A 100%)',
      }}
    >
      {app.icon ? (
        <Box
          component="img"
          src={app.icon}
          alt=""
          sx={{ width: 88, height: 88, borderRadius: '20px', objectFit: 'cover', boxShadow: '0 12px 30px rgba(0,0,0,0.35)' }}
        />
      ) : (
        <Box sx={{ width: 88, height: 88, borderRadius: '20px', bgcolor: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center' }}>
          <Typography variant="h4" fontWeight={800}>
            {app.name.charAt(0).toUpperCase()}
          </Typography>
        </Box>
      )}
      <Box>
        <Typography variant="h6">{app.name}</Typography>
        <Typography variant="body2" sx={{ opacity: 0.75 }}>
          Runs live in your browser, no install needed
        </Typography>
      </Box>
      <Button
        variant="contained"
        size="large"
        startIcon={<PlayArrowRoundedIcon />}
        onClick={() => setLaunched(true)}
        sx={{ bgcolor: 'common.white', color: 'secondary.main', '&:hover': { bgcolor: '#E2E8F0' } }}
      >
        Launch app
      </Button>
      {appetize && (
        <Typography variant="caption" sx={{ opacity: 0.6 }}>
          Streams a real device. It may take a few seconds to start.
        </Typography>
      )}
    </Stack>
  );

  return (
    <Stack alignItems="center" spacing={2}>
      {appetize ? (
        <Box
          sx={{
            width: { xs: '100%', sm: 400 },
            maxWidth: 400,
            height: { xs: 760, sm: 820 },
            borderRadius: '24px',
            overflow: 'hidden',
            bgcolor: launched ? 'transparent' : 'secondary.main',
          }}
        >
          {screen}
        </Box>
      ) : (
        <PhoneFrame>{screen}</PhoneFrame>
      )}

      <Stack direction="row" spacing={1} alignItems="center">
        {launched && (
          <Tooltip title="Restart app">
            <IconButton aria-label="Restart app" onClick={() => setSession((s) => s + 1)}>
              <RestartAltIcon />
            </IconButton>
          </Tooltip>
        )}
        <Button
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          color="inherit"
          endIcon={<OpenInNewIcon fontSize="small" />}
        >
          Open full screen
        </Button>
      </Stack>
    </Stack>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: { xs: '100%', sm: PHONE_WIDTH + 24 },
        maxWidth: PHONE_WIDTH + 24,
        aspectRatio: `${PHONE_WIDTH + 24} / ${PHONE_HEIGHT + 24}`,
        p: '12px',
        borderRadius: '48px',
        bgcolor: '#0B1220',
        boxShadow: '0 0 0 2px #1E293B, 0 40px 80px -30px rgba(15, 23, 42, 0.55)',
      }}
    >
      {/* Camera notch */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 22,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 90,
          height: 24,
          borderRadius: 12,
          bgcolor: '#0B1220',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      <Box sx={{ width: '100%', height: '100%', borderRadius: '36px', overflow: 'hidden', bgcolor: '#fff' }}>
        {children}
      </Box>
    </Box>
  );
}
