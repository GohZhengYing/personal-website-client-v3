'use client';

import { TextField } from '@mui/material';
import { EditorProps } from './types';

export default function AboutEditorComponent({ project, update }: EditorProps) {
  return (
    <TextField
      label="About me"
      multiline
      minRows={6}
      helperText="Line breaks are preserved on the About page."
      value={project.aboutMe}
      onChange={(e) => update({ aboutMe: e.target.value })}
    />
  );
}
