export interface JobDescription {
  id: string;
  title: string;
  rawText: string;
  companyName: string | null;
  location?: string | null;
  workMode?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  salaryRange?: string | null;
  isOpen?: boolean;
  createdAt: string;
  updatedAt: string;
  recruiterId?: string;
  recruiterName?: string;
}

export type ResumeSource = "candidate_self" | "recruiter_sourced";

export interface Resume {
  id: string;
  originalFilename: string;
  textPreview: string;
  createdAt?: string;
  updatedAt?: string;
  source?: ResumeSource;
  uploadedById?: string;
  uploadedByName?: string;
}

export interface BulkUploadResult {
  uploaded: Resume[];
  failed: { filename: string; reason: string }[];
}

export type AuthenticityRiskLevel = "Low" | "Medium" | "High";

export interface AuthenticitySignalBreakdown {
  jdCopyScore: number;
  evidenceDepthScore: number;
  humanVoiceScore: number;
  consistencyScore: number;
}

export interface AuthenticityAnalysis {
  authenticityScore: number;
  riskLevel: AuthenticityRiskLevel;
  verdict: string;
  jdOverlapPercent: number;
  copiedPhrases: string[];
  aiBuzzwordsFound: string[];
  breakdown: AuthenticitySignalBreakdown;
  redFlags: string[];
  greenFlags: string[];
  unsupportedSkills: string[];
  verificationQuestions: string[];
  analyzedAt: string;
  disclaimer: string;
}

export interface MatchResult {
  id: string;
  score: number;
  strengths: string[];
  gaps: string[];
  summary: string;
  authenticity?: AuthenticityAnalysis;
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

export interface HiringFunnel {
  applied: number;
  shortlisted: number;
  interview: number;
  hired: number;
  rejected: number;
  totalApplications: number;
}

export interface JobPerformanceStat {
  id: string;
  title: string;
  isOpen: boolean;
  applicantCount: number;
  shortlistedCount: number;
  interviewCount: number;
  hiredCount: number;
  averageMatchScore: number | null;
}

export interface DashboardStats {
  totalJobDescriptions: number;
  totalResumes: number;
  totalApplications?: number;
  totalMatches: number;
  averageScore: number;
  funnel?: HiringFunnel;
  perJobStats?: JobPerformanceStat[];
  recentMatches: {
    id: string;
    score: number;
    jobDescriptionTitle: string;
    resumeFilename: string;
    createdAt: string;
  }[];
}

export interface RecruiterMember {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  companyName: string | null;
  createdAt: string;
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

export type InterviewMode = "video" | "phone" | "in_person";
export type ScorecardRecommendation = "strong_yes" | "yes" | "hold" | "no";
export type OfferStatus = "draft" | "sent" | "accepted" | "declined";
export type ApplicationSource = "portal" | "referral" | "recruiter_added";

export interface Application {
  id: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  candidateId?: string;
  candidateName?: string;
  candidateEmail?: string;
  applicationSource?: ApplicationSource;
  jobDescriptionId?: string;
  jobDescriptionTitle?: string;
  companyName?: string | null;
  resumeId?: string;
  resumeFilename?: string;
  matchResultId?: string;
  matchScore?: number;
  recruiterNotes?: string | null;
  phone?: string | null;
  noticePeriod?: string | null;
  currentCtc?: string | null;
  expectedCtc?: string | null;
  portfolioUrl?: string | null;
  interviewScheduledAt?: string | null;
  interviewDurationMinutes?: number | null;
  interviewMode?: InterviewMode | null;
  interviewMeetingLink?: string | null;
  interviewerName?: string | null;
  interviewInstructions?: string | null;
  scorecardTechnical?: number | null;
  scorecardCommunication?: number | null;
  scorecardProblemSolving?: number | null;
  scorecardCultureFit?: number | null;
  scorecardRecommendation?: ScorecardRecommendation | null;
  scorecardNotes?: string | null;
  offerStatus?: OfferStatus | null;
  offeredCtc?: string | null;
  joiningDate?: string | null;
  offerNotes?: string | null;
}

export interface UpdateScorecardPayload {
  technical?: number | null;
  communication?: number | null;
  problemSolving?: number | null;
  cultureFit?: number | null;
  recommendation?: ScorecardRecommendation | null;
  notes?: string | null;
}

export interface UpdateOfferPayload {
  offerStatus?: OfferStatus | null;
  offeredCtc?: string | null;
  joiningDate?: string | null;
  offerNotes?: string | null;
  moveToHiredStage?: boolean;
}

export interface ApplyToJobPayload {
  jobDescriptionId: string;
  resumeId: string;
  matchResultId?: string;
  phone?: string;
  noticePeriod?: string;
  currentCtc?: string;
  expectedCtc?: string;
  portfolioUrl?: string;
}

export interface CreateManualApplicationPayload {
  jobDescriptionId: string;
  resumeId: string;
  candidateName: string;
  candidateEmail?: string;
  phone?: string;
  noticePeriod?: string;
  currentCtc?: string;
  expectedCtc?: string;
  portfolioUrl?: string;
  matchResultId?: string;
  source?: "referral" | "recruiter_added";
  notes?: string;
}

export interface ScheduleInterviewPayload {
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  meetingLink?: string;
  interviewerName?: string;
  instructions?: string;
  moveToInterviewStage?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ResumeSuggestions {
  missingKeywords: string[];
  improvementTips: string[];
  overallAdvice: string;
}

export interface CoverLetterResult {
  subject: string;
  coverLetter: string;
  highlights: string[];
}

export interface BulletRewriteResult {
  bullets: {
    original: string;
    improved: string;
    reason: string;
  }[];
}

export interface InterviewQuestion {
  question: string;
  focusArea: string;
  difficulty: "Easy" | "Medium" | "Hard";
  samplePoints: string[];
}

export interface InterviewPrepResult {
  questions: InterviewQuestion[];
}

export interface InterviewEvaluationResult {
  score: number;
  feedback: string;
  improvedAnswer: string;
}

export interface GeneratedJD {
  generatedText: string;
}

export interface ExternalJob {
  id: string;
  title: string;
  companyName: string;
  companyLogo: string | null;
  publisher: string;
  location: string;
  isRemote: boolean;
  employmentType: string | null;
  salaryRange: string | null;
  postedAt: string | null;
  applyLink: string;
  description: string;
}

export interface ExternalJobsSearchResponse {
  provider: "jsearch" | "public";
  hasRapidApiKey: boolean;
  notice?: string;
  jobs: ExternalJob[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicMatchPreview {
  jobDescriptionId: string;
  jobDescriptionTitle: string;
  companyName: string | null;
  score: number;
  strengths: string[];
  gaps: string[];
  summary: string;
}
