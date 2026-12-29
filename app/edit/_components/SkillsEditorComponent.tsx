'use client';

import { Box, Button, IconButton, Stack, TextField, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Skill } from '../../_types/project';
import { EditorProps } from './types';
import ImageField from './ImageField';

export default function SkillsEditorComponent({ project, update }: EditorProps) {
  const skills = project.homePageSkills;

  const setSkill = (index: number, patch: Partial<Skill>) =>
    update({ homePageSkills: skills.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  return (
    <Stack spacing={2}>
      {skills.map((s, i) => (
        <Box
          key={i}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
            p: 2,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <ImageField label="Icon" value={s.image} onChange={(image) => setSkill(i, { image })} maxSize={128} size={56} />
          <TextField
            label="Skill name"
            size="small"
            value={s.skill}
            onChange={(e) => setSkill(i, { skill: e.target.value })}
            sx={{ flex: 1 }}
          />
          <Tooltip title="Remove skill">
            <IconButton
              aria-label={`Remove ${s.skill || 'skill'}`}
              color="error"
              onClick={() => update({ homePageSkills: skills.filter((_, idx) => idx !== i) })}
              sx={{ alignSelf: { xs: 'flex-end', sm: 'center' } }}
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ))}

      <Button
        startIcon={<AddIcon />}
        variant="outlined"
        onClick={() => update({ homePageSkills: [...skills, { skill: '', image: '' }] })}
        sx={{ alignSelf: 'flex-start' }}
      >
        Add skill
      </Button>
    </Stack>
  );
}
