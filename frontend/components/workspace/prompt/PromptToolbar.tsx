"use client";

import { memo } from "react";
import { Loader2, Paperclip, SendHorizontal, Trash2 } from "lucide-react";

interface PromptToolbarProps {
  canSubmit: boolean;
  disabled: boolean;
  hasText: boolean;
  isFocused: boolean;
  isLoading: boolean;
  maxLength: number;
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
  maxLength,
  onClear,
  onSubmit,
  valueLength,
}: PromptToolbarProps) {
  const showCounter = isFocused || hasText;

  return (
    <div className="prompt-input__controls">
      <div className="prompt-input__controls-start">
        <button aria-label="Attach file (not available)" disabled title="Attachment support is not connected" type="button">
          <Paperclip aria-hidden="true" size={17} strokeWidth={1.8} />
        </button>
      </div>
      <div className="prompt-input__controls-end">
        {showCounter ? (
          <span id="prompt-input-counter">
            {valueLength} / {maxLength}
          </span>
        ) : null}
        
        {hasText ? (
          <button
            aria-label="Clear prompt"
            className="prompt-input__clear"
            disabled={disabled}
            onClick={onClear}
            type="button"
          >
            <Trash2 aria-hidden="true" size={16} strokeWidth={1.8} />
          </button>
        ) : null}
        
        <button
          aria-label={isLoading ? "Sending prompt..." : "Send prompt"}
          className="prompt-input__send"
          disabled={!canSubmit || isLoading}
          onClick={onSubmit}
          type="button"
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" className="animate-spin" size={16} strokeWidth={1.9} />
          ) : (
            <SendHorizontal aria-hidden="true" size={16} strokeWidth={1.9} />
          )}
        </button>
      </div>
    </div>
  );
});
