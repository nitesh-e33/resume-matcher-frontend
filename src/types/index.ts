export interface JobDescription {
  id: string;
  title: string;
  rawText: string;
  createdAt: string;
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