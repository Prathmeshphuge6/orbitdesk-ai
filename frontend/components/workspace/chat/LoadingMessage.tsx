import { memo } from "react";

export const LoadingMessage = memo(function LoadingMessage() {
  return (
    <div className="chat-message-group">
      <div className="loading-message" aria-label="Assistant is typing" role="status">
        <div className="loading-message__header">
          <span className="loading-message__dot" />
          <span className="loading-message__dot" />
          <span className="loading-message__dot" />
        </div>
        <div className="loading-message__skeleton-container">
          <div className="loading-message__line loading-message__line--long" />
          <div className="loading-message__line loading-message__line--medium" />
          <div className="loading-message__line loading-message__line--short" />
        </div>
      </div>
    </div>
  );
});
