"use client";

import { memo } from "react";
import { Loader2, Paperclip, SendHorizontal, X, FileUp, Mic } from "lucide-react";

interface PromptToolbarProps {
  canSubmit: boolean;
  disabled: boolean;
  hasText: boolean;
  isFocused: boolean;
  isLoading: boolean;
  isUploading: boolean;
  maxLength: number;
  onAttach: () => void;
  onClear: () => void;
  onSubmit: () => void;
  valueLength: number;
}

export const PromptToolbar = memo(function PromptToolbar({
  canSubmit,
  disabled,
  hasText,
  isFocused,
  isLoading,
  isUploading,
  maxLength,
  onAttach,
  onClear,
  onSubmit,
  valueLength,
}: PromptToolbarProps) {
  const showCounter = isFocused || hasText;

  return (
    <div className="prompt-input__controls">
      <div className="flex items-center gap-1.5">
        <button
          aria-label="Attach file"
          disabled={disabled}
          title="Upload a document"
          type="button"
          className="header-action-btn h-8 w-8 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <Paperclip aria-hidden="true" size={15} strokeWidth={2} />
        </button>
        <button
          aria-label="Knowledge Upload"
          disabled={isUploading || disabled}
          onClick={onAttach}
          title={isUploading ? "Upload in progress..." : "Upload PDF to Knowledge Base"}
          type="button"
          className="header-action-btn h-8 w-8 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <FileUp aria-hidden="true" size={15} strokeWidth={2} />
        </button>
        <button
          aria-label="Voice input"
          disabled={disabled}
          title="Voice Input (Coming Soon)"
          type="button"
          className="header-action-btn h-8 w-8 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <Mic aria-hidden="true" size={15} strokeWidth={2} />
        </button>
      </div>
      <div className="prompt-input__controls-end">
        {showCounter ? (
          <span id="prompt-input-counter" className="text-[11px] text-[var(--text-muted)] font-medium mr-2">
            {valueLength} / {maxLength}
          </span>
        ) : null}

        {hasText ? (
          <button
            aria-label="Clear prompt"
            className="flex items-center justify-center w-6 h-6 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors mr-1"
            disabled={disabled}
            onClick={onClear}
            type="button"
          >
            <X aria-hidden="true" size={14} strokeWidth={2.5} />
          </button>
        ) : null}

        <button
          aria-label={isLoading ? "Sending prompt..." : "Send prompt"}
          className="prompt-input__send flex items-center justify-center gap-1.5 h-8 px-3 rounded-md bg-[var(--accent)] text-white font-semibold text-[13px] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          disabled={!canSubmit || isLoading}
          onClick={onSubmit}
          type="button"
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" className="animate-spin" size={14} strokeWidth={2.5} />
          ) : (
            <>
              <span className="hidden sm:inline">Send</span>
              <SendHorizontal aria-hidden="true" size={14} strokeWidth={2.5} />
            </>
          )}
        </button>
      </div>
    </div>
  );
});
