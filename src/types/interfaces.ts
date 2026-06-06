export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}


export interface LoginRequest {
  user: string;
  pass: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  email: string;
}

export interface Response<T> {
  timestamp: string;
  status: number;
  message: T;
  path: string;
}

export interface LoginMessage {
  accesToken: string;
}

export interface Skill {
  id: number;
  skill: string;
  estado?: string;
  fechaCreacion?: string | null;
  fechaModificacion?: string | null;
  qdrantPointId?: string | null;
  score?: number | null;
  transaccionId?: string | null;
  usuarioCreacion?: string | null;
  usuarioModificacion?: string | null;
  version?: number;
}

export interface JobRoleRequiredSkill {
  id?: number;
  skill: string;
  qdrantPointId?: string | null;
  score?: number | null;
}

export interface JobRole {
  id: number;
  title: string;
  area: string;
  vacantes: number;
  seniority: string;
  description: string;
  minExperienceYears: number;
  maxExperienceYears: number;
  status: "ACTIVE" | "CLOSED" | "DRAFT" | string;
  qdrantPointId?: string | null;
  createdAt?: string;

  requiredSkills?: JobRoleRequiredSkill[];
  optionalSkills?: string[];
  responsibilities?: string[];
}

export type AppStackParamList = {
  Home: undefined;
  JobRoles: undefined;
  CandidateDetail: { candidate: CandidateResponse };
  Detail: {
    postId: number;
    title: string;
  };
  CreateJobRole:
  | {
    jobRole?: JobRole;
  }
  | undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};


export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// types/candidate.types.ts

export interface ExperienceRequest {
  company: string;
  position: string;
  description?: string;
  duration?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  employmentType?: string; // FULL_TIME, PART_TIME, FREELANCE, CONTRACTOR
  responsibilities?: string;
  achievements?: string;
}

export interface SkillRequest {
  id?: number | null;
  skill: string;
  skillType?: string; // technical, soft, tool, language
  qdrantPointId?: string;
}
// types/candidate.types.ts

// ========== REQUEST (lo que envías al backend) ==========
export interface CandidateRequest {
  fullName: string;
  email: string;
  phone: string;
  location?: string | null;
  estado?: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  username?: string | null;
  experiences?: ExperienceRequest[];
  skills?: SkillRequest[];
}

export interface ExperienceRequest {
  company: string;
  position: string;
  description?: string;
  duration?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  employmentType?: string;
  responsibilities?: string;
  achievements?: string;
}

export interface SkillRequest {
  id?: number | null;
  skill: string;
  skillType?: string;
}

// ========== RESPONSE (lo que recibes del backend) ==========
export interface CandidateResponse {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  estado: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  username: string;
  experiences: ExperienceResponse[];
  skills: SkillResponse[];
  createdAt: string;      // ← Campo requerido
  updatedAt: string;      // ← Campo requerido
}

export interface ExperienceResponse {
  id: number;
  company: string;
  position: string;
  description: string;
  durationMonths: number;
  startDate: string;
  endDate: string;
  employmentType: string;
  responsibilities: string;
  achievements: string;
}

export interface SkillResponse {
  id: number;
  skill: string;
  skillType: string;
  qdrantPointId: string;
}