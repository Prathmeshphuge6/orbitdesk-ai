"use client";

import { memo } from "react";
import type { PromptExample } from "../../../types/conversation";
import { ExamplePromptCard } from "./ExamplePromptCard";
import { Sparkles } from "lucide-react";

interface PromptExamplesProps {
  prompts: PromptExample[];
  onSelect: (value: string) => void;
}

export const PromptExamples = memo(function PromptExamples({ onSelect, prompts }: PromptExamplesProps) {
  if (!prompts?.length) return null;

  return (
    <section aria-labelledby="prompt-examples-title" className="prompt-examples">
      <div className="prompt-examples__heading">
        <p id="prompt-examples-title" className="flex items-center gap-1.5">
          <Sparkles size={12} className="text-[var(--accent)]" />
          Suggestions
        </p>
      </div>
      <div className="prompt-examples__list">
        {prompts.map((prompt) => (
          <ExamplePromptCard key={prompt.id} onSelect={onSelect} prompt={prompt} />
        ))}
      </div>
    </section>
  );
});
