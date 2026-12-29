'use client';

import { Alert, AppBar, Box, Button, Container, Snackbar, Stack, Toolbar, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ErrorState, LoadingState } from '../_common/Status';
import { setPortfolioCache } from '../_hooks/usePortfolio';
import { ApiError, fetchPortfolio, getToken, logout, savePortfolio } from '../_lib/api';
import { firstAppProblem } from '../_lib/apps';
import { Project } from '../_types/project';
import AboutEditorComponent from './_components/AboutEditorComponent';
import AppsEditorComponent from './_components/AppsEditorComponent';
import ContactsEditorComponent from './_components/ContactsEditorComponent';
import EditorSection from './_components/EditorSection';
import HomePageEditorComponent from './_components/HomePageEditorComponent';
import ProjectsEditorComponent from './_components/ProjectsEditorComponent';
import SkillsEditorComponent from './_components/SkillsEditorComponent';

type Toast = { severity: 'success' | 'error'; message: string } | null;

// Reads the login token without setting state in an effect. The server snapshot is
// "signed out", so the prerendered page shows nothing until the browser checks.
const noopSubscribe = () => () => {};
const useHasToken = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => Boolean(getToken()),
    () => false,
  );

export default function EditLayout() {
  const router = useRouter();
  const authed = useHasToken();
  const [project, setProject] = useState<Project | null>(null);
  const [saved, setSaved] = useState<string>('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const snapshot = useMemo(() => (project ? JSON.stringify(project) : ''), [project]);
  const dirty = project !== null && snapshot !== saved;

  const signOut = useCallback(() => {
    logout();
    router.replace('/login');
  }, [router]);

  // State is only set in the async callbacks, so this is safe to call from an effect.
  const fetchContent = useCallback(() => {
    fetchPortfolio()
      .then((data) => {
        setProject(data);
        setSaved(JSON.stringify(data));
        setLoadError(null);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  const retryLoad = () => {
    setLoadError(null);
    fetchContent();
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    fetchContent();
  }, [router, fetchContent]);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const update = useCallback((patch: Partial<Project>) => {
    setProject((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const sessionExpired = useCallback(() => {
    setToast({ severity: 'error', message: 'Your session has expired. Please sign in again.' });
    setTimeout(signOut, 1500);
  }, [signOut]);

  const save = async () => {
    if (!project) return;
    const problem = firstAppProblem(project.apps);
    if (problem) {
      setToast({ severity: 'error', message: `Fix before saving: ${problem}` });
      document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setSaving(true);
    try {
      const updated = await savePortfolio(project);
      setProject(updated);
      setSaved(JSON.stringify(updated));
      setPortfolioCache(updated);
      setToast({ severity: 'success', message: 'Changes saved.' });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        sessionExpired();
      } else {
        setToast({ severity: 'error', message: `Save failed: ${(e as Error).message}` });
      }
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    if (saved && window.confirm('Discard all unsaved changes?')) setProject(JSON.parse(saved));
  };

  if (!authed) return null;

  return (
    <>
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 4 }}
        >
          <Box>
            <Typography component="h1" variant="h4">
              Edit content
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
              Changes go live as soon as you save.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button component={NextLink} href="/" target="_blank" startIcon={<OpenInNewIcon />} color="inherit">
              View site
            </Button>
            <Button onClick={signOut} startIcon={<LogoutIcon />} color="inherit">
              Sign out
            </Button>
          </Stack>
        </Stack>

        {!project && !loadError && <LoadingState />}
        {loadError && !project && <ErrorState message={loadError} onRetry={retryLoad} />}

        {project && (
          <Stack spacing={3} sx={{ pb: 12 }}>
            <EditorSection id="home" title="Home page" description="Headline, introduction and profile photo.">
              <HomePageEditorComponent project={project} update={update} />
            </EditorSection>
            <EditorSection id="skills" title="Skills" description="Shown on the home and about pages.">
              <SkillsEditorComponent project={project} update={update} />
            </EditorSection>
            <EditorSection id="projects" title="Projects" description="Displayed in this order. The first three are featured on the home page.">
              <ProjectsEditorComponent project={project} update={update} />
            </EditorSection>
            <EditorSection
              id="apps"
              title="Apps"
              description="Mobile apps visitors can run in the browser or install. Each gets its own page you can link to from a project."
            >
              <AppsEditorComponent project={project} update={update} onUnauthorized={sessionExpired} />
            </EditorSection>
            <EditorSection id="about" title="About">
              <AboutEditorComponent project={project} update={update} />
            </EditorSection>
            <EditorSection id="contacts" title="Contact details">
              <ContactsEditorComponent project={project} update={update} />
            </EditorSection>
          </Stack>
        )}
      </Container>

      {project && (
        <AppBar
          position="fixed"
          color="inherit"
          elevation={0}
          sx={{
            top: 'auto',
            bottom: 0,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <Container maxWidth="md">
            <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 2 }}>
              <Typography variant="body2" color={dirty ? 'warning.main' : 'text.secondary'} fontWeight={500}>
                {dirty ? 'You have unsaved changes' : 'All changes saved'}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button onClick={discard} disabled={!dirty || saving} color="inherit">
                  Discard
                </Button>
                <Button variant="contained" onClick={save} disabled={!dirty || saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </Button>
              </Stack>
            </Toolbar>
          </Container>
        </AppBar>
      )}

      <Snackbar
        open={toast !== null}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
