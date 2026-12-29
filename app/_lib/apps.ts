import { AppItem, AppPlatform } from '../_types/project';
import { apkDownloadUrl } from './api';

export const platformLabels: Record<AppPlatform, string> = {
  android: 'Android',
  ios: 'iOS',
  'cross-platform': 'Android & iOS',
  web: 'Web',
};

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTP_URL = /^https?:\/\/\S+$/i;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Public page for an app; use this as a project's link. */
export function appPath(slug: string): string {
  return `/apps?app=${encodeURIComponent(slug)}`;
}

export function isAppetizeUrl(url: string): boolean {
  return /^https:\/\/(www\.)?appetize\.io\//i.test(url.trim());
}

/** Extracts the Appetize public key from an app, embed or share URL. */
export function appetizeKey(url: string): string | undefined {
  const m = url.trim().match(/^https:\/\/(?:www\.)?appetize\.io\/(?:app|embed)\/([A-Za-z0-9_-]+)/i);
  return m?.[1];
}

/** Converts pasted Appetize app-page links to their embeddable form; other URLs pass through. */
export function toEmbedUrl(url: string): string {
  const trimmed = url.trim();
  return trimmed.replace(/^https:\/\/(www\.)?appetize\.io\/app\//i, 'https://appetize.io/embed/');
}

/** Where visitors download the app: the uploaded APK if there is one, else the external link. */
export function downloadHref(app: AppItem): string {
  return app.apkFileId ? apkDownloadUrl(app.apkFileId) : app.downloadUrl;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function urlError(value: string): string | null {
  return value.trim() && !HTTP_URL.test(value.trim()) ? 'Must start with http:// or https://' : null;
}

/** Per-field problems for one app, or an empty object if it's valid. */
export function appErrors(app: AppItem, all: AppItem[]): Partial<Record<keyof AppItem, string>> {
  const errors: Partial<Record<keyof AppItem, string>> = {};
  if (!app.name.trim()) errors.name = 'Required';
  if (!SLUG_PATTERN.test(app.slug)) {
    errors.slug = 'Lowercase letters, numbers and dashes only';
  } else if (all.filter((a) => a.slug === app.slug).length > 1) {
    errors.slug = 'Another app already uses this URL';
  }
  for (const key of ['embedUrl', 'downloadUrl', 'playStoreUrl', 'appStoreUrl', 'sourceUrl'] as const) {
    const e = urlError(app[key]);
    if (e) errors[key] = e;
  }
  return errors;
}

/** First validation problem across all apps, phrased for a toast; null when all are valid. */
export function firstAppProblem(apps: AppItem[]): string | null {
  for (const [i, app] of apps.entries()) {
    const errors = appErrors(app, apps);
    const [field, message] = Object.entries(errors)[0] ?? [];
    if (field) return `App "${app.name || i + 1}": ${field} ${message?.toLowerCase()}`;
  }
  return null;
}
