"use client";

import { memo, useCallback, useState, useEffect } from "react";

import { MAX_PROMPT_LENGTH } from "../../../services/mock/prompts";
import { useConversation } from "../../../hooks/useConversation";
import { usePrompt } from "../../../hooks/usePrompt";

import { PromptExamples } from "./PromptExamples";
import { PromptInput } from "./PromptInput";
import { RecentPrompts } from "./RecentPrompts";

export const PromptExperience = memo(function PromptExperience() {
  const { initialize, promptExamples, recentPrompts } = useConversation();
  const { sendMessage, isLoading } = usePrompt();
  
  const [prompt, setPrompt] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handlePromptSelect = useCallback((value: string) => {
    setPrompt(value);
    setStatusMessage("Example prompt added to the composer.");
  }, []);

  const handleSubmit = useCallback(async (value: string) => {
    setStatusMessage(`Submitting prompt...`);
    await sendMessage(value);
    setPrompt("");
    setStatusMessage(`Message sent.`);
  }, [sendMessage]);

  return (
    <section className="prompt-experience">
      <div className="prompt-experience__inner">
        <PromptExamples onSelect={handlePromptSelect} prompts={promptExamples} />
        <PromptInput
          isLoading={isLoading}
          maxLength={MAX_PROMPT_LENGTH}
          onChange={setPrompt}
          onSubmit={handleSubmit}
          value={prompt}
        />
        <RecentPrompts onSelect={handlePromptSelect} prompts={recentPrompts} />
        <p aria-live="polite" className="prompt-experience__status" role="status">
          {statusMessage}
        </p>
      </div>
    </section>
  );
});
