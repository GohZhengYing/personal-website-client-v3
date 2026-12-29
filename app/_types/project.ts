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
};

export const emptyProject: Project = {
  homePageHeader: '',
  homePageBody: '',
  homePageImage: '',
  homePageSkills: [],
  projects: [],
  aboutMe: '',
  contacts: { email: '', linkedinUrl: '', githubUrl: '' },
};
