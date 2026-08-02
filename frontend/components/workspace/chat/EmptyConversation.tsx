import { memo } from "react";
import { emptyConversationPrompts } from "../../../services/mock/conversation";

export const EmptyConversation = memo(function EmptyConversation() {
  return (
    <section className="empty-conversation" aria-labelledby="empty-conversation-title">
      <p className="empty-conversation__eyebrow">Enterprise Knowledge Base</p>
      <h2 id="empty-conversation-title">How can I help you today?</h2>
      <p>Ask a support question grounded in your organization&apos;s internal documentation and policies. Select a prompt below to get started.</p>
      <ul aria-label="Example support questions" className="empty-conversation__examples">
        {emptyConversationPrompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
    </section>
  );
});
