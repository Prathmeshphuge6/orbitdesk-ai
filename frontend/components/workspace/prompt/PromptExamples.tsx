"use client";

import { memo } from "react";
import type { PromptExample } from "../../../types/conversation";

import { ExamplePromptCard } from "./ExamplePromptCard";

interface PromptExamplesProps {
  prompts: PromptExample[];
  onSelect: (value: string) => void;
}

export const PromptExamples = memo(function PromptExamples({ onSelect, prompts }: PromptExamplesProps) {
  return (
    <section aria-labelledby="prompt-examples-title" className="prompt-examples">
      <div className="prompt-examples__heading">
        <p id="prompt-examples-title">Suggested prompts</p>
        <span>Grounded in OrbitDesk documentation</span>
      </div>
      <div className="prompt-examples__list">
        {prompts.map((prompt) => (
          <ExamplePromptCard key={prompt.id} onSelect={onSelect} prompt={prompt} />
        ))}
      </div>
    </section>
  );
});
