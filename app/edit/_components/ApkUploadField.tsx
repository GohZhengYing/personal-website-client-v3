'use client';

import { Alert, Box, Button, LinearProgress, Link, Stack, Typography } from '@mui/material';
import AndroidIcon from '@mui/icons-material/Android';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useState } from 'react';
import { ApiError, apkDownloadUrl, ApkConfig, ApkUploadResult, uploadApk } from '../../_lib/api';
import { appetizeKey, formatBytes } from '../../_lib/apps';
import { AppItem } from '../../_types/project';

type ApkUploadFieldProps = {
  app: AppItem;
  config: ApkConfig | null;
  onUploaded: (result: ApkUploadResult) => void;
  onRemove: () => void;
  onUnauthorized: () => void;
};

export default function ApkUploadField({ app, config, onUploaded, onRemove, onUnauthorized }: ApkUploadFieldProps) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const uploading = progress !== null;

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setWarning(null);
    if (!/\.apk$/i.test(file.name)) {
      setError('Please choose an .apk file.');
      return;
    }
    if (config && file.size > config.maxApkMb * 1024 * 1024) {
      setError(`That APK is ${formatBytes(file.size)}; the limit is ${config.maxApkMb} MB.`);
      return;
    }

    setProgress(0);
    try {
      const result = await uploadApk(file, {
        // Re-uploading updates the same Appetize app, so its link keeps working.
        appetizeKey: appetizeKey(app.embedUrl),
        onProgress: setProgress,
      });
      onUploaded(result);
      if (result.warning) setWarning(result.warning);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onUnauthorized();
      else setError((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  return (
    <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2, bgcolor: '#F8FAFC' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
        <Box sx={{ width: 44, height: 44, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: '#DCFCE7', color: '#15803D', flexShrink: 0 }}>
          <AndroidIcon />
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            APK file
          </Typography>
          {app.apkFileId ? (
            <Typography variant="body2" color="text.secondary" noWrap>
              <Link href={apkDownloadUrl(app.apkFileId)}>{app.apkFileName || 'app.apk'}</Link>
              {app.apkSize > 0 && ` · ${formatBytes(app.apkSize)}`}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Stored in your database and offered as a download{config?.appetizeEnabled ? ', and set up to run in the browser' : ''}.
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component="label" variant="outlined" size="small" startIcon={<UploadFileIcon />} disabled={uploading}>
            {app.apkFileId ? 'Replace' : 'Upload APK'}
            <input
              hidden
              type="file"
              accept=".apk,application/vnd.android.package-archive"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </Button>
          {app.apkFileId && (
            <Button size="small" color="error" onClick={onRemove} disabled={uploading}>
              Remove
            </Button>
          )}
        </Stack>
      </Stack>

      {uploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant={progress < 1 ? 'determinate' : 'indeterminate'} value={progress * 100} />
          <Typography variant="caption" color="text.secondary">
            {progress < 1
              ? `Uploading… ${Math.round(progress * 100)}%`
              : config?.appetizeEnabled
                ? 'Saving and preparing the in-browser emulator…'
                : 'Saving…'}
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {warning && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {warning}
        </Alert>
      )}
    </Box>
  );
}
