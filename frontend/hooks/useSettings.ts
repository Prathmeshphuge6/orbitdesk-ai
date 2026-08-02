import { useSettingsStore } from "../store";

export function useSettings() {
  const selectedLLM = useSettingsStore((state) => state.selectedLLM);
  const temperature = useSettingsStore((state) => state.temperature);
  const topK = useSettingsStore((state) => state.topK);
  const themePreference = useSettingsStore((state) => state.themePreference);
  const developerMode = useSettingsStore((state) => state.developerMode);

  const setSelectedLLM = useSettingsStore((state) => state.setSelectedLLM);
  const setTemperature = useSettingsStore((state) => state.setTemperature);
  const setTopK = useSettingsStore((state) => state.setTopK);
  const setThemePreference = useSettingsStore((state) => state.setThemePreference);
  const toggleDeveloperMode = useSettingsStore((state) => state.toggleDeveloperMode);

  return {
    selectedLLM,
    temperature,
    topK,
    themePreference,
    developerMode,
    setSelectedLLM,
    setTemperature,
    setTopK,
    setThemePreference,
    toggleDeveloperMode,
  };
}
