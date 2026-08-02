# OrbitDesk AI — Demo Script

**Estimated Time:** 5-7 Minutes

## 1. Introduction (1 min)
*   **Visual:** Show the clean chat interface.
*   **Action:** Introduce OrbitDesk AI as a specialized internal support agent designed for accuracy and verifiability. 
*   **Talking Points:** Point out the dark mode aesthetic, the clean Next.js architecture, and how it strictly isolates concerns.

## 2. Core Interaction & The Evidence Panel (2 mins)
*   **Action:** Type a standard support question: *"How do I provision a new VM instance?"*
*   **Visual:** Wait for the AI response. Point out the citations at the bottom of the message.
*   **Action:** Click a citation badge to open the right-side **Evidence Panel**.
*   **Talking Points:** OrbitDesk doesn't just hallucinate; it pulls exact passages from the vector DB. Show how the evidence panel displays the precise character count and passage, proving the response is grounded.

## 3. Evaluation Dashboard (2 mins)
*   **Action:** Open the **Evaluation Dashboard** using the workspace navigation.
*   **Visual:** Show the metric cards and progress bars.
*   **Talking Points:** This is what makes it production-ready. We expose pipeline health natively. Discuss metrics like "Citation Accuracy" and "Escalation Rate". Mention this uses real backend evaluation data dynamically fetched from the `/evaluation` endpoint.

## 4. Mobile & Responsiveness (1 min)
*   **Action:** Shrink the browser window to mobile dimensions.
*   **Visual:** Show the layout gracefully reflowing.
*   **Talking Points:** Fully responsive, zero cumulative layout shifts. The Evidence panel tucks away seamlessly.

## 5. Architecture Summary (1 min)
*   **Action:** Show the `ARCHITECTURE.md` diagram briefly.
*   **Talking Points:** Powered by a frozen, highly scalable architecture. FastAPI on the backend with LangGraph executing a robust state machine workflow, communicating via strictly structured JSON to a Zustand-managed React frontend.
