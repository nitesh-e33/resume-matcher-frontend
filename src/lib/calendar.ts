import type {
  Application,
  InterviewMode,
  OfferStatus,
  ScorecardRecommendation,
} from "@/types";

export function formatRecommendation(
  rec?: ScorecardRecommendation | null,
): string {
  if (rec === "strong_yes") return "Strong Yes";
  if (rec === "yes") return "Yes";
  if (rec === "hold") return "Hold";
  if (rec === "no") return "No";
  return "";
}

export function formatOfferStatus(status?: OfferStatus | null): string {
  if (status === "draft") return "Draft";
  if (status === "sent") return "Offer Sent";
  if (status === "accepted") return "Accepted";
  if (status === "declined") return "Declined";
  return "";
}

export function getScorecardAverage(app: Application): number | null {
  const vals = [
    app.scorecardTechnical,
    app.scorecardCommunication,
    app.scorecardProblemSolving,
    app.scorecardCultureFit,
  ].filter((v): v is number => typeof v === "number" && v >= 1 && v <= 5);
  if (vals.length === 0) return null;
  return Math.round((vals.reduce((s, n) => s + n, 0) / vals.length) * 10) / 10;
}

export function formatInterviewMode(mode?: InterviewMode | null): string {
  if (mode === "video") return "Video Call";
  if (mode === "phone") return "Phone Call";
  if (mode === "in_person") return "In-Person";
  return "Interview";
}

function toIcsTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadInterviewIcs(app: Application): void {
  if (!app.interviewScheduledAt) return;
  const start = new Date(app.interviewScheduledAt);
  if (Number.isNaN(start.getTime())) return;

  const duration = app.interviewDurationMinutes ?? 30;
  const end = new Date(start.getTime() + duration * 60_000);

  const company = app.companyName ?? "Khelo Tech";
  const roleTitle = app.jobDescriptionTitle ?? "Open Role";
  const modeLabel = formatInterviewMode(app.interviewMode);
  const summary = `Interview: ${roleTitle} (${company})`;

  const descParts = [
    `Mode: ${modeLabel}`,
    app.candidateName ? `Candidate: ${app.candidateName}` : "",
    app.interviewerName ? `Interviewer: ${app.interviewerName}` : "",
    app.interviewMeetingLink ? `Meeting Link: ${app.interviewMeetingLink}` : "",
    app.interviewInstructions ? `Notes: ${app.interviewInstructions}` : "",
  ].filter(Boolean);

  const location =
    app.interviewMeetingLink ||
    (app.interviewMode === "phone"
      ? "Phone Call"
      : app.interviewMode === "in_person"
        ? `${company} Office`
        : modeLabel);

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Khelo Tech Careers//Interview Scheduler//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:interview-${app.id}@khelotech.careers`,
    `DTSTAMP:${toIcsTimestamp(new Date())}`,
    `DTSTART:${toIcsTimestamp(start)}`,
    `DTEND:${toIcsTimestamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join("\n"))}`,
    `LOCATION:${escapeIcsText(location)}`,
    app.interviewMeetingLink ? `URL:${app.interviewMeetingLink}` : "",
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);

  const safeRole = roleTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  triggerDownload(
    icsLines.join("\r\n"),
    `interview-${safeRole || "khelo-tech"}.ics`,
    "text/calendar;charset=utf-8",
  );
}

function csvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export function downloadApplicantsCsv(
  applications: Application[],
  filenamePrefix = "applicants",
): void {
  const headers = [
    "Candidate Name",
    "Email",
    "Phone",
    "Status",
    "Match Score (%)",
    "Notice Period",
    "Current CTC",
    "Expected CTC",
    "Portfolio / LinkedIn",
    "Resume Filename",
    "Applied Date",
    "Interview Date/Time",
    "Interview Mode",
    "Duration (min)",
    "Meeting Link",
    "Interviewer",
    "Scorecard Avg (/5)",
    "Recommendation",
    "Offer Status",
    "Offered CTC",
    "Joining Date",
    "Recruiter Notes",
  ];

  const rows = applications.map((app) => [
    app.candidateName ?? "",
    app.candidateEmail ?? "",
    app.phone ?? "",
    app.status,
    app.matchScore ?? "",
    app.noticePeriod ?? "",
    app.currentCtc ?? "",
    app.expectedCtc ?? "",
    app.portfolioUrl ?? "",
    app.resumeFilename ?? "",
    new Date(app.createdAt).toLocaleDateString("en-IN"),
    app.interviewScheduledAt
      ? new Date(app.interviewScheduledAt).toLocaleString("en-IN")
      : "",
    app.interviewMode ? formatInterviewMode(app.interviewMode) : "",
    app.interviewDurationMinutes ?? "",
    app.interviewMeetingLink ?? "",
    app.interviewerName ?? "",
    getScorecardAverage(app) ?? "",
    formatRecommendation(app.scorecardRecommendation),
    formatOfferStatus(app.offerStatus),
    app.offeredCtc ?? "",
    app.joiningDate ?? "",
    app.recruiterNotes ?? "",
  ]);

  const csvContent = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ].join("\r\n");

  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerDownload(
    `\uFEFF${csvContent}`,
    `${filenamePrefix}-${dateStamp}.csv`,
    "text/csv;charset=utf-8",
  );
}
