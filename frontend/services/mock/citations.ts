import type { Citation } from "../../types/chat";

export const mockCitations: Citation[] = [
  {
    id: "timezone-schedule",
    sourceId: "KB-003",
    documentTitle: "Workspace Settings and Timezones",
    passage:
      "Changing the workspace timezone does not immediately rewrite existing recurring export schedules. Open the schedule, review the next-run time, and save it to apply the new timezone to future runs.",
  },
  {
    id: "missed-export",
    sourceId: "KB-004",
    documentTitle: "Scheduled Exports",
    passage:
      "Resaving changes future run times only. Use Run now after correcting the cause; it does not alter the recurring schedule's next-run time.",
  },
  {
    id: "credential-security",
    sourceId: "KB-005",
    documentTitle: "API Credentials",
    passage:
      "Only Owners and Admins can create or revoke workspace API credentials. The secret is shown once at creation and cannot be revealed again.",
  },
  {
    id: "audit-retention",
    sourceId: "KB-009",
    documentTitle: "Audit Logs",
    passage:
      "Audit events are stored in UTC, displayed in the viewer's selected locale, and retained for 90 days.",
  },
];
