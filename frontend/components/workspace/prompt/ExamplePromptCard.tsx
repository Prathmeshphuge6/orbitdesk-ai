"use client";

import { memo } from "react";
import { ArrowUpRight } from "lucide-react";

import type { PromptExample } from "../../../types/conversation";

interface ExamplePromptCardProps {
  prompt: PromptExample;
  onSelect: (value: string) => void;
}

export const ExamplePromptCard = memo(function ExamplePromptCard({ onSelect, prompt }: ExamplePromptCardProps) {
  return (
    <button className="prompt-card" onClick={() => onSelect(prompt.value)} type="button">
      <div className="prompt-card__header">
        <span className="prompt-card__category">{prompt.category}</span>
        <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2} />
      </div>
      <span className="prompt-card__title">{prompt.title}</span>
      <span className="prompt-card__description">{prompt.description}</span>
    </button>
  );
});
