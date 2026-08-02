"use client";

import { memo } from "react";
import { History } from "lucide-react";

import type { RecentPrompt } from "../../../types/conversation";

interface RecentPromptsProps {
  prompts: RecentPrompt[];
  onSelect: (value: string) => void;
}

export const RecentPrompts = memo(function RecentPrompts({ onSelect, prompts }: RecentPromptsProps) {
  const displayPrompts = prompts.slice(0, 5);

  return (
    <details className="recent-prompts">
      <summary>
        <span>
          <History aria-hidden="true" size={15} strokeWidth={1.8} />
          Recent topics
        </span>
        <span>{displayPrompts.length}</span>
      </summary>
      <ul>
        {displayPrompts.map((prompt) => (
          <li key={prompt.id}>
            <button onClick={() => onSelect(prompt.value)} type="button">
              <span>{prompt.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
});
