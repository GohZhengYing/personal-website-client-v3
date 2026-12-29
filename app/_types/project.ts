export type Skill = {
  skill: string;
  image: string;
};

export type ProjectItem = {
  title: string;
  body: string;
  image: string;
  link: string;
  skills: string[];
};

export type Contacts = {
  email: string;
  linkedinUrl: string;
  githubUrl: string;
};

export type AppPlatform = 'android' | 'ios' | 'cross-platform' | 'web';

/** A mobile app that visitors can try in the browser at /apps?app=<slug>. */
export type AppItem = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  platform: AppPlatform;
  /** Interactive build shown in the phone frame (Appetize.io, Expo web build, …). */
  embedUrl: string;
  /** Direct download, e.g. an APK. */
  downloadUrl: string;
  playStoreUrl: string;
  appStoreUrl: string;
  sourceUrl: string;
  skills: string[];
  /** APK stored in MongoDB (GridFS) via POST /apk/upload. */
  apkFileId: string;
  apkFileName: string;
  apkSize: number;
};

export const emptyApp: AppItem = {
  slug: '',
  name: '',
  tagline: '',
  description: '',
  icon: '',
  platform: 'cross-platform',
  embedUrl: '',
  downloadUrl: '',
  playStoreUrl: '',
  appStoreUrl: '',
  sourceUrl: '',
  skills: [],
  apkFileId: '',
  apkFileName: '',
  apkSize: 0,
};

/** The single document that holds all of the site's editable content. */
export type Project = {
  _id?: string;
  homePageHeader: string;
  homePageBody: string;
  homePageImage: string;
  homePageSkills: Skill[];
  projects: ProjectItem[];
  aboutMe: string;
  contacts: Contacts;
  apps: AppItem[];
};

export const emptyProject: Project = {
  homePageHeader: '',
  homePageBody: '',
  homePageImage: '',
  homePageSkills: [],
  projects: [],
  aboutMe: '',
  contacts: { email: '', linkedinUrl: '', githubUrl: '' },
  apps: [],
};
