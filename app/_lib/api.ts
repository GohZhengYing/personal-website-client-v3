import { API_URL, PORTFOLIO_ID } from './config';
import { emptyProject, Project } from '../_types/project';

const TOKEN_KEY = 'token';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please try again shortly.', 0);
  }

  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    try {
      const body = await res.json();
      if (body?.message) {
        message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      }
    } catch {
      // Non-JSON error body: keep the status text.
    }
    throw new ApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

/** Fills in any fields missing from the stored document so the UI never sees undefined. */
function normalize(data: Partial<Project>): Project {
  return {
    ...emptyProject,
    ...data,
    homePageSkills: data.homePageSkills ?? [],
    projects: (data.projects ?? []).map((p) => ({ ...p, skills: p.skills ?? [] })),
    contacts: { ...emptyProject.contacts, ...data.contacts },
  };
}

export async function fetchPortfolio(): Promise<Project> {
  return normalize(await request<Partial<Project>>(`/project/${PORTFOLIO_ID}`));
}

export async function savePortfolio(project: Project): Promise<Project> {
  // Send only content fields; server-managed ones (_id, timestamps) are rejected.
  const payload: Omit<Project, '_id'> = {
    homePageHeader: project.homePageHeader,
    homePageBody: project.homePageBody,
    homePageImage: project.homePageImage,
    aboutMe: project.aboutMe,
    contacts: { ...project.contacts },
    homePageSkills: project.homePageSkills
      .filter((s) => s.skill.trim() !== '')
      .map(({ skill, image }) => ({ skill: skill.trim(), image })),
    projects: project.projects.map(({ title, body, image, link, skills }) => ({
      title,
      body,
      image,
      link: link.trim(),
      skills: skills.map((s) => s.trim()).filter(Boolean),
    })),
  };

  const data = await request<Partial<Project>>(`/project/${PORTFOLIO_ID}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${getToken() ?? ''}` },
    body: JSON.stringify(payload),
  });
  return normalize(data);
}

export async function login(email: string, password: string): Promise<void> {
  const { accessToken } = await request<{ accessToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  });
  localStorage.setItem(TOKEN_KEY, accessToken);
}

export function getToken(): string | null {
  return typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
}
