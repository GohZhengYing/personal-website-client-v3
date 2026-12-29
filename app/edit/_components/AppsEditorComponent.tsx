'use client';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useEffect, useState } from 'react';
import { ApkConfig, fetchApkConfig } from '../../_lib/api';
import { appErrors, appPath, platformLabels, slugify, toEmbedUrl } from '../../_lib/apps';
import { AppItem, AppPlatform, emptyApp } from '../../_types/project';
import ApkUploadField from './ApkUploadField';
import ImageField from './ImageField';
import { EditorProps } from './types';

type AppsEditorProps = EditorProps & { onUnauthorized: () => void };

export default function AppsEditorComponent({ project, update, onUnauthorized }: AppsEditorProps) {
  const apps = project.apps;
  const skillOptions = project.homePageSkills.map((s) => s.skill).filter(Boolean);
  const [config, setConfig] = useState<ApkConfig | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetchApkConfig()
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  const setApp = (index: number, patch: Partial<AppItem>) =>
    update({ apps: apps.map((a, i) => (i === index ? { ...a, ...patch } : a)) });

  const setName = (index: number, name: string) => {
    const app = apps[index];
    // Keep the URL in sync with the name until the slug is edited by hand.
    const slugFollowsName = app.slug === '' || app.slug === slugify(app.name);
    setApp(index, slugFollowsName ? { name, slug: slugify(name) } : { name });
  };

  const move = (from: number, to: number) => {
    const next = [...apps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    update({ apps: next });
  };

  const remove = (index: number) => {
    const name = apps[index].name || `App ${index + 1}`;
    if (window.confirm(`Delete "${name}"? Projects linking to it will show "App not found".`)) {
      update({ apps: apps.filter((_, i) => i !== index) });
    }
  };

  const copyLink = async (slug: string) => {
    await navigator.clipboard.writeText(`${window.location.origin}${appPath(slug)}`);
    setCopied(slug);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Stack spacing={3}>
      {config && !config.appetizeEnabled && (
        <Alert severity="info" variant="outlined">
          Uploaded APKs are saved to your database and offered as a download. To let visitors <b>run</b> them in the
          browser, set <code>APPETIZE_API_TOKEN</code> on the server (APKs are then sent to Appetize.io automatically),
          or paste an embed URL into &ldquo;Live demo URL&rdquo;.
        </Alert>
      )}

      {apps.map((app, i) => {
        const errors = appErrors(app, apps);
        const linkReady = app.slug && !errors.slug;
        return (
          <Box key={i} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Typography fontWeight={600} noWrap sx={{ minWidth: 0 }}>
                {app.name || `App ${i + 1}`}
              </Typography>
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Move up">
                  <span>
                    <IconButton size="small" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                      <ArrowUpwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Move down">
                  <span>
                    <IconButton size="small" aria-label="Move down" disabled={i === apps.length - 1} onClick={() => move(i, i + 1)}>
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Delete app">
                  <IconButton size="small" color="error" aria-label="Delete app" onClick={() => remove(i)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            <Stack spacing={2.5}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="App name"
                  value={app.name}
                  error={Boolean(errors.name)}
                  helperText={errors.name}
                  onChange={(e) => setName(i, e.target.value)}
                />
                <TextField
                  select
                  label="Platform"
                  value={app.platform}
                  onChange={(e) => setApp(i, { platform: e.target.value as AppPlatform })}
                  sx={{ minWidth: { sm: 200 } }}
                >
                  {Object.entries(platformLabels).map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <TextField
                label="Page URL"
                value={app.slug}
                error={Boolean(errors.slug)}
                helperText={errors.slug ?? 'Link to this in a project to let visitors try the app.'}
                onChange={(e) => setApp(i, { slug: e.target.value.toLowerCase() })}
                slotProps={{
                  input: {
                    startAdornment: (
                      <Typography color="text.secondary" variant="body2" sx={{ mr: 0.5, whiteSpace: 'nowrap' }}>
                        /apps?app=
                      </Typography>
                    ),
                    endAdornment: linkReady ? (
                      <Stack direction="row">
                        <Tooltip title={copied === app.slug ? 'Copied!' : 'Copy link'}>
                          <IconButton size="small" aria-label="Copy link" onClick={() => void copyLink(app.slug)}>
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Open page (save first)">
                          <IconButton size="small" aria-label="Open app page" href={appPath(app.slug)} target="_blank">
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    ) : undefined,
                  },
                }}
              />

              <TextField label="Tagline" placeholder="One line about what it does" value={app.tagline} onChange={(e) => setApp(i, { tagline: e.target.value })} />
              <TextField label="Description" multiline minRows={3} value={app.description} onChange={(e) => setApp(i, { description: e.target.value })} />

              <ApkUploadField
                app={app}
                config={config}
                onUnauthorized={onUnauthorized}
                onUploaded={(r) =>
                  setApp(i, {
                    apkFileId: r.fileId,
                    apkFileName: r.fileName,
                    apkSize: r.size,
                    ...(r.embedUrl ? { embedUrl: r.embedUrl } : {}),
                  })
                }
                onRemove={() => setApp(i, { apkFileId: '', apkFileName: '', apkSize: 0 })}
              />

              <TextField
                label="Live demo URL"
                placeholder="https://appetize.io/embed/…"
                value={app.embedUrl}
                error={Boolean(errors.embedUrl)}
                helperText={
                  errors.embedUrl ??
                  'Runs in a phone frame on the app page. Filled in automatically when an APK is sent to Appetize; you can also paste an Appetize link or a hosted web build (Expo, Flutter web…).'
                }
                onChange={(e) => setApp(i, { embedUrl: e.target.value })}
                onBlur={() => setApp(i, { embedUrl: toEmbedUrl(app.embedUrl) })}
              />

              <Autocomplete
                multiple
                freeSolo
                options={skillOptions}
                value={app.skills}
                onChange={(_, value) => setApp(i, { skills: value.map((v) => v.trim()).filter(Boolean) })}
                renderValue={(value, getItemProps) =>
                  value.map((option, index) => {
                    const { key, ...itemProps } = getItemProps({ index });
                    return <Chip key={key} size="small" label={option} {...itemProps} />;
                  })
                }
                renderInput={(params) => <TextField {...params} label="Tech stack" placeholder="Type and press Enter" />}
              />

              <ImageField label="App icon" value={app.icon} onChange={(icon) => setApp(i, { icon })} maxSize={256} size={72} />

              <Typography variant="body2" fontWeight={600} sx={{ pt: 1 }}>
                Links (optional)
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                {(
                  [
                    ['playStoreUrl', 'Google Play URL'],
                    ['appStoreUrl', 'App Store URL'],
                    ['sourceUrl', 'Source code URL'],
                    ['downloadUrl', 'External download URL'],
                  ] as const
                ).map(([key, label]) => (
                  <TextField
                    key={key}
                    label={label}
                    size="small"
                    value={app[key]}
                    error={Boolean(errors[key])}
                    helperText={errors[key] ?? (key === 'downloadUrl' ? 'Used only if no APK is uploaded.' : undefined)}
                    onChange={(e) => setApp(i, { [key]: e.target.value })}
                  />
                ))}
              </Box>
            </Stack>
          </Box>
        );
      })}

      <Button
        startIcon={<AddIcon />}
        variant="outlined"
        onClick={() => update({ apps: [...apps, { ...emptyApp }] })}
        sx={{ alignSelf: 'flex-start' }}
      >
        Add app
      </Button>
    </Stack>
  );
}
