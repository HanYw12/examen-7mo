import { CandidateResponse, JobRole } from "../types/interfaces";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;

};

export type AppStackParamList = {
  CreateCandidate: { candidate: any };
  CandidateDetail: { candidate: CandidateResponse };
  CreateCandidateProfile: undefined;
  User: undefined;
  Home: undefined;
  Admin: undefined;
  CreateJobRoleAI: undefined;
  Detail: { postId: number; title: string };
  CreateJobRole: { jobRole: JobRole } | undefined;
};