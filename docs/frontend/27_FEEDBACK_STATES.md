# Feedback States

The UI must constantly inform the user of the system's status without overwhelming them. 

## 1. Loading
- **Initial Page Load:** Display Skeleton components matching the final layout.
- **Action Load (e.g., clicking 'Clear Index'):** The button text changes to a spinner, and the button becomes disabled. The rest of the page remains interactive.

## 2. Streaming (AI Generation)
- **Visuals:** As tokens arrive from the FastAPI backend, they snap into the UI instantly. A highly subtle blinking cursor block (e.g., `_`) leads the text.
- **Trace Viewer:** The 'Generation' step in the timeline pulses slowly to indicate active processing.

## 3. Verification Failure & Retry
- **Trigger:** The LangGraph verification node catches a hallucinated citation.
- **User View:** The streaming halts. The text color of the generated block briefly dims. A badge appears: `Verification Failed. Retrying... (Attempt 1/1)`. 
- **Resolution:** The bad text is wiped, and the new, verified stream overwrites it. 

## 4. Human Escalation
- **Trigger:** The Intent Node detects a dangerous or out-of-scope query.
- **User View:** Generation is skipped entirely. A solid amber/red Alert Box renders instantly: "Action Aborted. This query touches production databases and requires human escalation."

## 5. API / LLM Error
- **Trigger:** 500 Internal Server Error or LLM timeout.
- **User View:** The chat bubble renders a Red Alert border. Text: "Backend processing failed. Please check the system health logs." A "Retry" ghost button appears below it.

## 6. Offline / Network Failure
- **User View:** A red Toast notification drops from the absolute top center of the screen: "Network Disconnected. Polling for reconnection..." 
- The Chat input field is completely disabled and grayed out until the `/health` endpoint returns a 200 OK.
