export type ThemePreference = "light" | "dark" | "system";

export interface SettingsState {
  selectedLLM: string;
  temperature: number;
  topK: number;
  themePreference: ThemePreference;
  developerMode: boolean;
}
