export type Project = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budget: string;
  duration: string;
};

export type Profile = {
  name: string;
  skills: string[];
  experience: string;
  contact: string;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Projects: undefined;
  ProjectDetails: { project: Project };
  Profile: undefined;
};
