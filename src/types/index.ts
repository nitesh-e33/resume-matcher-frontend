export interface JobDescription {
  id: string;
  title: string;
  rawText: string;
  companyName: string | null;
  createdAt: string;
  updatedAt: string;
  recruiterId?: string;
  recruiterName?: string;
}

export interface Resume {
  id: string;
  originalFilename: string;
  textPreview: string;
}

export interface MatchResult {
  id: string;
  score: number;
  strengths: string[];
  gaps: string[];
  summary: string;
  resumeId?: string;
  resumeFilename?: string;
  jobDescriptionId?: string;
  jobDescriptionTitle?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface DashboardStats {
  totalJobDescriptions: number;
  totalResumes: number;
  totalMatches: number;
  averageScore: number;
  recentMatches: {
    id: string;
    score: number;
    jobDescriptionTitle: string;
    resumeFilename: string;
    createdAt: string;
  }[];
}

export type UserRole = "recruiter" | "candidate";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  companyName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "interview"
  | "rejected"
  | "hired";

export interface Application {
  id: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  candidateId?: string;
  candidateName?: string;
  jobDescriptionId?: string;
  jobDescriptionTitle?: string;
  companyName?: string | null;
  resumeId?: string;
  resumeFilename?: string;
  matchScore?: number;
}

export interface ResumeSuggestions {
  missingKeywords: string[];
  improvementTips: string[];
  overallAdvice: string;
}
export interface GeneratedJD {
  generatedText: string;
}
