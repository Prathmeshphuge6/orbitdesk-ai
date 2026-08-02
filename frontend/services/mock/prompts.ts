import type { PromptExample, RecentPrompt } from "../../types/conversation";

export const MAX_PROMPT_LENGTH = 2000;

export const promptExamples: PromptExample[] = [
  {
    category: "Troubleshooting",
    description: "Investigate an unexpected delivery failure.",
    id: "scheduled-export",
    title: "Scheduled exports",
    value: "Why did my scheduled export fail?",
  },
  {
    category: "Security",
    description: "Understand rotation and safe recovery steps.",
    id: "api-credentials",
    title: "API credentials",
    value: "How do API credentials rotate?",
  },
  {
    category: "Compliance",
    description: "Review access, timezones, and retention.",
    id: "audit-logs",
    title: "Audit logs",
    value: "Where are audit logs stored?",
  },
  {
    category: "Data Sources",
    description: "Collect the right connection diagnostics.",
    id: "workspace-refreshing",
    title: "Data refreshes",
    value: "Why is my data refresh failing?",
  },
];

export const recentPrompts: RecentPrompt[] = [
  {
    id: "recent-timezone",
    value: "Why did the daily dashboard export run at the wrong time?",
  },
  {
    id: "recent-credential",
    value: "Can an Analyst create a workspace API credential?",
  },
  {
    id: "recent-refresh",
    value: "What does source_refresh_timeout mean for a scheduled export?",
  },
  {
    id: "recent-escalation",
    value: "What information is safe to include in a render_failed escalation?",
  },
  {
    id: "recent-limits",
    value: "What are the rate limits for the reporting API?",
  },
];
