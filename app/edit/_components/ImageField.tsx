'use client';

import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { useState } from 'react';
import { imageToDataUrl } from '../../_lib/image';

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Longest edge in pixels after downscaling. */
  maxSize?: number;
  size?: number;
  rounded?: boolean;
};

export default function ImageField({ label, value, onChange, maxSize = 1200, size = 96, rounded }: ImageFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      onChange(await imageToDataUrl(file, maxSize));
    } catch {
      setError('Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
          borderRadius: rounded ? '50%' : 2,
          border: '1px dashed',
          borderColor: 'divider',
          bgcolor: '#F1F5F9',
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
        }}
      >
        {busy ? (
          <CircularProgress size={20} />
        ) : value ? (
          <Box component="img" src={value} alt={`${label} preview`} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : (
          <ImageOutlinedIcon sx={{ color: 'text.disabled' }} />
        )}
      </Box>
      <Stack spacing={0.5} alignItems="flex-start">
        <Typography variant="body2" fontWeight={600}>
          {label}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button component="label" variant="outlined" size="small" disabled={busy}>
            {value ? 'Replace' : 'Upload'}
            <input
              hidden
              type="file"
              accept="image/*"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </Button>
          {value && (
            <Button size="small" color="error" onClick={() => onChange('')} disabled={busy}>
              Remove
            </Button>
          )}
        </Stack>
        {error && (
          <Typography variant="caption" color="error">
            {error}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}
