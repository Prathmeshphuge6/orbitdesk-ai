import { memo } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorMessageProps {
  message: string;
}

export const ErrorMessage = memo(function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <section className="error-message" role="alert">
      <AlertTriangle aria-hidden="true" size={18} strokeWidth={2} />
      <div className="error-message__content">
        <div>
          <p className="error-message__title">Response unavailable</p>
          <p>{message}</p>
        </div>
        <button disabled type="button">
          <RotateCcw aria-hidden="true" size={14} />
          Retry Connection
        </button>
      </div>
    </section>
  );
});
