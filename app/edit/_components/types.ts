import { Project } from '../../_types/project';

export type EditorProps = {
  project: Project;
  /** Shallow-merges a patch into the project using a functional state update. */
  update: (patch: Partial<Project>) => void;
};
