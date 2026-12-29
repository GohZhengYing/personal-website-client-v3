'use client';

import { Stack, TextField } from '@mui/material';
import { EditorProps } from './types';
import ImageField from './ImageField';

export default function HomePageEditorComponent({ project, update }: EditorProps) {
  return (
    <Stack spacing={3}>
      <TextField
        label="Headline"
        helperText="The large heading at the top of the home page."
        value={project.homePageHeader}
        onChange={(e) => update({ homePageHeader: e.target.value })}
      />
      <TextField
        label="Introduction"
        multiline
        minRows={3}
        value={project.homePageBody}
        onChange={(e) => update({ homePageBody: e.target.value })}
      />
      <ImageField
        label="Profile photo"
        value={project.homePageImage}
        onChange={(homePageImage) => update({ homePageImage })}
        maxSize={800}
        size={112}
        rounded
      />
    </Stack>
  );
}
