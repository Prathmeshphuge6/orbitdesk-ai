"use client";

import { memo, useEffect } from "react";
import { useChat } from "../../../hooks/useChat";

import { ChatMessage } from "./ChatMessage";
import { EmptyConversation } from "./EmptyConversation";
import { ErrorMessage } from "./ErrorMessage";
import { LoadingMessage } from "./LoadingMessage";

export const ChatContainer = memo(function ChatContainer() {
  const { messages, error, isLoading, initialize } = useChat();
  const hasMessages = messages.length > 0;

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <main className="chat-container" aria-label="OrbitDesk AI conversation">
      <div className="chat-container__scroll-area">
        <div className="chat-container__content">
          {hasMessages ? (
            messages.map((message) => <ChatMessage key={message.id} message={message} />)
          ) : (
            <EmptyConversation />
          )}
          {isLoading ? <LoadingMessage /> : null}
          {error ? <ErrorMessage message={error} /> : null}
        </div>
      </div>
    </main>
  );
});
