"use client";

import { memo, useCallback, useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { PromptToolbar } from "./PromptToolbar";
import { UploadProgress } from "./UploadProgress";
import { useKnowledgeStore } from "../../../store/knowledgeStore";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const canSubmit = value.trim().length > 0 && !disabled && !isLoading;

  const { uploadPhase, uploadProgress, uploadFilename, uploadError, uploadDocument } =
    useKnowledgeStore();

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

  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      // Reset value so the same file can be re-selected
      event.target.value = "";
      try {
        await uploadDocument(file);
      } catch {
        // Error state is managed by the store
      }
    },
    [uploadDocument]
  );

  const isUploading = uploadPhase !== "idle";

  return (
    <section aria-label="Ask OrbitDesk AI" className="prompt-input relative">
      <div className={`prompt-input__surface ${isFocused ? "prompt-input__surface--focused" : ""} shadow-md border border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface)] p-2 transition-all duration-200 hover:border-[var(--border-strong)]`}>
        <textarea
          className="w-full bg-transparent border-none outline-none resize-none px-3 pt-3 pb-2 text-[14px] text-[var(--text-primary)] placeholder-[var(--text-muted)] leading-relaxed"
          aria-describedby="prompt-input-helper prompt-input-counter"
          aria-label="Ask a question about OrbitDesk"
          disabled={disabled || isLoading}
          maxLength={maxLength}
          onBlur={() => setIsFocused(false)}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about OrbitDesk..."
          ref={textareaRef}
          rows={1}
          value={value}
        />

        {/* Hidden file input for PDF upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={handleFileChange}
          aria-hidden="true"
          tabIndex={-1}
        />

        {isUploading && (
          <div className="px-3 pb-2 mt-1">
            <UploadProgress
              phase={uploadPhase}
              progress={uploadProgress}
              filename={uploadFilename}
              errorMessage={uploadError}
            />
          </div>
        )}

        <PromptToolbar
          canSubmit={canSubmit}
          disabled={disabled}
          hasText={value.length > 0}
          isFocused={isFocused}
          isLoading={isLoading}
          isUploading={isUploading}
          maxLength={maxLength}
          onAttach={handleAttachClick}
          onClear={handleClear}
          onSubmit={submitPrompt}
          valueLength={value.length}
        />
      </div>
      
      {/* Keyboard Shortcuts Display */}
      <div className="flex items-center justify-between mt-3 px-2">
        <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] font-medium">
          <span className="flex items-center gap-1.5"><kbd className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd> to Send</span>
          <span className="flex items-center gap-1.5"><kbd className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 font-mono text-[10px]">Shift</kbd> + <kbd className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd> for New Line</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] font-medium">
          <span className="flex items-center gap-1.5"><kbd className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 font-mono text-[10px]">Ctrl</kbd> + <kbd className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 font-mono text-[10px]"> / </kbd> to Focus</span>
        </div>
      </div>
    </section>
  );
});
