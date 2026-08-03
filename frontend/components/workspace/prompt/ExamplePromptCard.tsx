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
      <span className="prompt-card__title">{prompt.title}</span>
      <div className="prompt-card__header">
        <ArrowUpRight aria-hidden="true" size={13} strokeWidth={2.5} />
      </div>
    </button>
  );
});
