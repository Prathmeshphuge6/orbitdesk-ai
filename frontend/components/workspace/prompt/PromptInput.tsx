"use client";

import { memo, useCallback, useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { PromptToolbar } from "./PromptToolbar";

interface PromptInputProps {
  disabled?: boolean;
  isLoading?: boolean;
  maxLength: number;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  value: string;
}

const MAX_TEXTAREA_HEIGHT = 168;

export const PromptInput = memo(function PromptInput({
  disabled = false,
  isLoading = false,
  maxLength,
  onChange,
  onSubmit,
  value,
}: PromptInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const canSubmit = value.trim().length > 0 && !disabled && !isLoading;

  const resizeTextarea = useCallback((textarea: HTMLTextAreaElement) => {
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
    textarea.style.overflowY = textarea.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      resizeTextarea(textareaRef.current);
    }
  }, [resizeTextarea, value]);

  // Handle global focus shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "/" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        textareaRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const submitPrompt = useCallback(() => {
    if (canSubmit) {
      onSubmit(value.trim());
    }
  }, [canSubmit, onSubmit, value]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value);
    resizeTextarea(event.target);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitPrompt();
    }
    if (event.key === "Escape") {
      textareaRef.current?.blur();
    }
  };

  const handleClear = useCallback(() => {
    onChange("");
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [onChange]);

  return (
    <section aria-label="Ask OrbitDesk AI" className="prompt-input">
      <div className={`prompt-input__surface ${isFocused ? "prompt-input__surface--focused" : ""}`}>
        <textarea
          aria-describedby="prompt-input-helper prompt-input-counter"
          aria-label="Ask a question about OrbitDesk"
          disabled={disabled || isLoading}
          maxLength={maxLength}
          onBlur={() => setIsFocused(false)}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about OrbitDesk…"
          ref={textareaRef}
          rows={1}
          value={value}
        />
        <PromptToolbar
          canSubmit={canSubmit}
          disabled={disabled}
          hasText={value.length > 0}
          isFocused={isFocused}
          isLoading={isLoading}
          maxLength={maxLength}
          onClear={handleClear}
          onSubmit={submitPrompt}
          valueLength={value.length}
        />
      </div>
    </section>
  );
});
