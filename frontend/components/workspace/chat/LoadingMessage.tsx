import { memo } from "react";

export const LoadingMessage = memo(function LoadingMessage() {
  return (
    <section aria-busy="true" aria-label="Generating response" className="loading-message">
      <span className="loading-message__label">Generating response...</span>
      <div className="loading-message__skeleton-container">
        <div className="loading-message__line loading-message__line--long" />
        <div className="loading-message__line loading-message__line--long" />
        <div className="loading-message__line loading-message__line--medium" />
      </div>
    </section>
  );
});
