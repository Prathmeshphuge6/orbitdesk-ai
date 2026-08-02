import type { ChatMessage } from "../../types/chat";
import { mockCitations } from "./citations";

export const workspaceMetadata = [
  { label: "Current model", value: "Gemma-4-31B-IT" },
  { label: "Embedding model", value: "bge-small-en-v1.5" },
  { label: "Vector database", value: "FAISS" },
] as const;

export const emptyConversationPrompts = [
  "Why did my scheduled export fail after changing the workspace timezone?",
  "How do API credentials rotate when a secret may be exposed?",
  "Where are audit logs stored, and how long are they retained?",
  "How do scheduled exports work when a data refresh is still running?",
] as const;

export const mockConversation: ChatMessage[] = [
  {
    id: "system-001",
    role: "system",
    timestamp: "09:41",
    content:
      "This workspace uses the supplied OrbitDesk knowledge base. Responses are grounded in retrieved documentation and may include source references.",
  },
  {
    id: "user-001",
    role: "user",
    timestamp: "09:42",
    content:
      "Our daily dashboard export stopped appearing at the expected time after an Admin changed the workspace timezone yesterday. The schedule still looks active. What should we check, and can the missed export be recovered?",
  },
  {
    id: "assistant-001",
    role: "assistant",
    timestamp: "09:42",
    citations: [mockCitations[0], mockCitations[1]],
    content: `## Check the existing schedule first

Changing the workspace timezone does **not** automatically update an existing recurring export schedule. Open the affected schedule, review its displayed next-run time, and select **Save schedule**. The \`Timezone update pending\` notice should disappear once the schedule has been resaved.

Then review the documented export checks:

1. Confirm the schedule is **Active** and the next-run time is correct.
2. Open **Schedule > Run history** and record the latest status and error code.
3. Confirm the dashboard, required connections, and destination are still available.

> Resaving the schedule changes future runs only. It does not recreate an export that was already missed.

After correcting the cause, an Analyst, Admin, or Owner can use **Run now** to generate a replacement delivery. This manual run does not change the recurring schedule's next-run time.

| Check | Expected result |
| --- | --- |
| Schedule save | Pending-timezone notice clears |
| Run history | Latest state and error code are known |
| Manual run | A replacement export is requested |

If the issue persists, record a minimal diagnostic note without customer data:

\`\`\`text
workspace_id: <workspace identifier>
schedule_id: <affected schedule identifier>
last_run_id: <latest run identifier>
timestamp: <include timezone>
\`\`\`

\`Run now\` should only be used after the schedule and its dependencies have been checked.`,
  },
];
