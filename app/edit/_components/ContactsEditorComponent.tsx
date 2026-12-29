'use client';

import { Stack, TextField } from '@mui/material';
import { Contacts } from '../../_types/project';
import { EditorProps } from './types';

export default function ContactsEditorComponent({ project, update }: EditorProps) {
  const set = (patch: Partial<Contacts>) => update({ contacts: { ...project.contacts, ...patch } });

  return (
    <Stack spacing={2.5}>
      <TextField
        label="Email"
        type="email"
        helperText="Leave any field empty to hide it from the site."
        value={project.contacts.email}
        onChange={(e) => set({ email: e.target.value })}
      />
      <TextField
        label="LinkedIn URL"
        type="url"
        placeholder="https://www.linkedin.com/in/…"
        value={project.contacts.linkedinUrl}
        onChange={(e) => set({ linkedinUrl: e.target.value })}
      />
      <TextField
        label="GitHub URL"
        type="url"
        placeholder="https://github.com/…"
        value={project.contacts.githubUrl}
        onChange={(e) => set({ githubUrl: e.target.value })}
      />
    </Stack>
  );
}
