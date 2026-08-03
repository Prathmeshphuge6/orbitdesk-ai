import { memo } from "react";
import type { ChatMessage as ChatMessageType } from "../../../types/chat";

import { CitationBadge } from "./CitationBadge";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { MessageToolbar } from "./MessageToolbar";

interface ChatMessageProps {
  message: ChatMessageType;
}

const roleLabels: Record<ChatMessageType["role"], string> = {
  user: "You",
  assistant: "OrbitDesk AI",
  system: "System notice",
};

export const ChatMessage = memo(function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";
  const isUser = message.role === "user";

  if (message.role === "system") {
    return (
      <aside className="chat-message chat-message--system" aria-label={roleLabels.system}>
        <p>{message.content}</p>
        <time dateTime={message.timestamp}>{message.timestamp}</time>
      </aside>
    );
  }

  return (
    <div className="chat-message-group">
      <article className={`chat-message chat-message--${message.role}`}>
        <header className="chat-message__header">
          {isAssistant && (
            <div className="chat-message__avatar chat-message__avatar--assistant">
              OD
            </div>
          )}
          {isUser && (
            <div className="chat-message__avatar chat-message__avatar--user">
              U
            </div>
          )}
          <span className="chat-message__name">{roleLabels[message.role]}</span>
          <time className="chat-message__time" dateTime={message.timestamp}>{message.timestamp}</time>
        </header>

        <div className="chat-message__body">
          {isAssistant ? (
            <MarkdownRenderer content={message.content} />
          ) : (
            <p>{message.content}</p>
          )}
        </div>

        {isAssistant && message.citations?.length ? (
          <div className="chat-message__citations" aria-label="Response sources">
            <span className="chat-message__citations-label">Sources</span>
            {message.citations.map((citation) => (
              <CitationBadge citation={citation} key={citation.id} />
            ))}
          </div>
        ) : null}

        {isAssistant && <MessageToolbar content={message.content} />}
      </article>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.citations?.length === nextProps.message.citations?.length
  );
});
