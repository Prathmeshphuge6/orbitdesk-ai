import { create } from "zustand";
import type { SettingsState, ThemePreference } from "../types/settings";

interface SettingsStore extends SettingsState {
  setSelectedLLM: (llm: string) => void;
  setTemperature: (temp: number) => void;
  setTopK: (topK: number) => void;
  setThemePreference: (theme: ThemePreference) => void;
  toggleDeveloperMode: () => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  selectedLLM: "Gemma-4-31B-IT",
  temperature: 0.7,
  topK: 40,
  themePreference: "system",
  developerMode: false,

  setSelectedLLM: (llm: string) => set({ selectedLLM: llm }),
  setTemperature: (temp: number) => set({ temperature: temp }),
  setTopK: (topK: number) => set({ topK: topK }),
  setThemePreference: (theme: ThemePreference) => set({ themePreference: theme }),
  toggleDeveloperMode: () => set((state) => ({ developerMode: !state.developerMode })),
}));
