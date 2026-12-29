import { API_URL, PORTFOLIO_ID } from './config';
import { emptyApp, emptyProject, Project } from '../_types/project';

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
    apps: (data.apps ?? []).map((a) => ({ ...emptyApp, ...a, skills: a.skills ?? [] })),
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
    apps: project.apps.map((a) => ({
      slug: a.slug.trim(),
      name: a.name.trim(),
      tagline: a.tagline.trim(),
      description: a.description,
      icon: a.icon,
      platform: a.platform,
      embedUrl: a.embedUrl.trim(),
      downloadUrl: a.downloadUrl.trim(),
      playStoreUrl: a.playStoreUrl.trim(),
      appStoreUrl: a.appStoreUrl.trim(),
      sourceUrl: a.sourceUrl.trim(),
      skills: a.skills.map((s) => s.trim()).filter(Boolean),
      apkFileId: a.apkFileId,
      apkFileName: a.apkFileName,
      apkSize: a.apkSize,
    })),
  };

  const data = await request<Partial<Project>>(`/project/${PORTFOLIO_ID}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${getToken() ?? ''}` },
    body: JSON.stringify(payload),
  });
  return normalize(data);
}

export type ApkConfig = { appetizeEnabled: boolean; maxApkMb: number };

export type ApkUploadResult = {
  fileId: string;
  fileName: string;
  size: number;
  /** Set when the server also sent the APK to Appetize.io for in-browser streaming. */
  embedUrl?: string;
  warning?: string;
};

export function fetchApkConfig(): Promise<ApkConfig> {
  return request<ApkConfig>('/apk/config');
}

export function apkDownloadUrl(fileId: string): string {
  return `${API_URL}/apk/${fileId}`;
}

/**
 * Uploads an APK to be stored in MongoDB. Uses XHR (not fetch) for upload progress.
 * Pass the app's current Appetize key to update that app in place.
 */
export function uploadApk(
  file: File,
  options: { appetizeKey?: string; onProgress?: (fraction: number) => void } = {},
): Promise<ApkUploadResult> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('file', file);
    if (options.appetizeKey) form.append('appetizeKey', options.appetizeKey);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/apk/upload`);
    xhr.setRequestHeader('Authorization', `Bearer ${getToken() ?? ''}`);
    xhr.responseType = 'json';
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) options.onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      const body = xhr.response as (ApkUploadResult & { message?: string | string[] }) | null;
      if (xhr.status >= 200 && xhr.status < 300 && body) return resolve(body);
      const message =
        xhr.status === 413
          ? 'That APK is larger than the server allows.'
          : Array.isArray(body?.message)
            ? body.message.join(', ')
            : body?.message || 'Upload failed';
      reject(new ApiError(message, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError('Upload failed: could not reach the server.', 0));
    xhr.send(form);
  });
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
