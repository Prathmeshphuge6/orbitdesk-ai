# User Journey Workflows

## 1. The Core Resolution Flow (Happy Path)
- **User Goal:** Resolve a technical support ticket instantly.
- **System Action:** User types "How to reset Cisco VPN" and hits `Enter`. Frontend POSTs to `/chat`. 
- **Expected Result:** LangGraph executes. UI displays streaming text. Citations `[1]` appear. User clicks "Copy Code" on the terminal command provided.
- **Error Handling:** None on happy path. Trace viewer silently logs `success`.

## 2. The Verification Failure & Recovery Flow
- **User Goal:** Get a reliable answer without hallucinations.
- **System Action:** LLM generates an answer but fakes a citation. LangGraph Verification Node catches the error, increments `retry_count`, and re-triggers generation.
- **Expected Result:** The UI updates the loading skeleton text from `Generating...` to `Verification Failed. Self-correcting...`. The second attempt succeeds.
- **Error Handling:** The user is shielded from the bad data. The Trace Viewer explicitly highlights the retry event in orange so the AI Engineer can investigate later.

## 3. Human Escalation Flow
- **User Goal:** Ask about a highly critical, out-of-bounds issue (e.g., "The main database has been deleted").
- **System Action:** LangGraph Intent Node detects `escalation`. Graph short-circuits.
- **Expected Result:** UI instantly renders an Escalation Banner with red/amber styling. Text: "High-risk query detected. Automated resolution aborted. Please escalate to L3."
- **Error Handling:** This is a successful, intentional failure. Metrics record an `escalation`.

## 4. Retrieval Failure (Empty State)
- **User Goal:** Ask about a topic not in the knowledge base (e.g., "How to bake a cake").
- **System Action:** FAISS returns no chunks above the similarity threshold.
- **Expected Result:** UI renders a minimalist empty state card. Text: "No highly relevant documentation found in the Knowledge Base."
- **Error Handling:** Does NOT pass bad context to the LLM. Prevents hallucination at the source.

## 5. Network Failure Flow
- **User Goal:** Query the AI while the local FastAPI server has crashed.
- **System Action:** Frontend POST fails with connection refused.
- **Expected Result:** Input bar is disabled. A subtle red toast notification drops from the top: "Connection to Local AI lost." The System Health dot turns Red.
- **Error Handling:** Background polling attempts to ping `/health` every 5 seconds.

## 6. Recovery Flow (Post-Network Failure)
- **User Goal:** Resume work after the server restarts.
- **System Action:** Background polling receives a `200 OK` from `/health`.
- **Expected Result:** Toast notification: "Connection restored." Input bar re-enables automatically.
- **Error Handling:** None. Seamless recovery.

## 7. LLM Timeout Flow
- **User Goal:** Waiting for an answer that is taking too long.
- **System Action:** The LLM takes > 15 seconds to generate the first token. 
- **Expected Result:** UI displays a warning state in the trace viewer: "LLM generation is experiencing high latency." 
- **Error Handling:** If the timeout limit is reached, gracefully abort the request and suggest the user try a simpler query.
