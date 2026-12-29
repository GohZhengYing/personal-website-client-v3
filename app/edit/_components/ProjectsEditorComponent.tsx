'use client';

import {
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
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { appPath } from '../../_lib/apps';
import { ProjectItem } from '../../_types/project';
import { EditorProps } from './types';
import ImageField from './ImageField';

const emptyItem: ProjectItem = { title: '', body: '', image: '', link: '', skills: [] };

export default function ProjectsEditorComponent({ project, update }: EditorProps) {
  const items = project.projects;
  const apps = project.apps.filter((a) => a.slug && a.name);
  const skillOptions = project.homePageSkills.map((s) => s.skill).filter(Boolean);

  const setItem = (index: number, patch: Partial<ProjectItem>) =>
    update({ projects: items.map((p, i) => (i === index ? { ...p, ...patch } : p)) });

  const move = (from: number, to: number) => {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    update({ projects: next });
  };

  const remove = (index: number) => {
    const name = items[index].title || `Project ${index + 1}`;
    if (window.confirm(`Delete "${name}"? You can still discard changes before saving.`)) {
      update({ projects: items.filter((_, i) => i !== index) });
    }
  };

  return (
    <Stack spacing={3}>
      {items.map((p, i) => {
        const linkInvalid = p.link.trim() !== '' && !/^(https?:\/\/|\/)/i.test(p.link.trim());
        return (
          <Box key={i} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Typography fontWeight={600} noWrap sx={{ minWidth: 0 }}>
                {p.title || `Project ${i + 1}`}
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
                    <IconButton
                      size="small"
                      aria-label="Move down"
                      disabled={i === items.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Delete project">
                  <IconButton size="small" color="error" aria-label="Delete project" onClick={() => remove(i)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            <Stack spacing={2.5}>
              <TextField label="Title" value={p.title} onChange={(e) => setItem(i, { title: e.target.value })} />
              <TextField
                label="Description"
                multiline
                minRows={3}
                value={p.body}
                onChange={(e) => setItem(i, { body: e.target.value })}
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Link"
                  placeholder="https://"
                  value={p.link}
                  error={linkInvalid}
                  helperText={
                    linkInvalid
                      ? 'Links should start with http://, https:// or /'
                      : 'Optional. Cards without a link are not clickable.'
                  }
                  onChange={(e) => setItem(i, { link: e.target.value })}
                />
                {apps.length > 0 && (
                  <TextField
                    select
                    label="…or link to an app"
                    value={apps.some((a) => appPath(a.slug) === p.link) ? p.link : ''}
                    onChange={(e) => setItem(i, { link: e.target.value })}
                    helperText="Lets visitors try the app"
                    sx={{ minWidth: { sm: 220 } }}
                  >
                    {apps.map((a) => (
                      <MenuItem key={a.slug} value={appPath(a.slug)}>
                        {a.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Stack>
              <Autocomplete
                multiple
                freeSolo
                options={skillOptions}
                value={p.skills}
                onChange={(_, value) => setItem(i, { skills: value.map((v) => v.trim()).filter(Boolean) })}
                renderValue={(value, getItemProps) =>
                  value.map((option, index) => {
                    const { key, ...itemProps } = getItemProps({ index });
                    return <Chip key={key} size="small" label={option} {...itemProps} />;
                  })
                }
                renderInput={(params) => (
                  <TextField {...params} label="Tech stack" placeholder="Type and press Enter" />
                )}
              />
              <ImageField label="Cover image" value={p.image} onChange={(image) => setItem(i, { image })} size={120} />
            </Stack>
          </Box>
        );
      })}

      <Button
        startIcon={<AddIcon />}
        variant="outlined"
        onClick={() => update({ projects: [...items, { ...emptyItem }] })}
        sx={{ alignSelf: 'flex-start' }}
      >
        Add project
      </Button>
    </Stack>
  );
}
