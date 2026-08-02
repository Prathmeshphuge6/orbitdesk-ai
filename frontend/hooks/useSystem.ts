import { useSystemStore } from "../store";

export function useSystem() {
  const backendHealth = useSystemStore((state) => state.backendHealth);
  const currentModel = useSystemStore((state) => state.currentModel);
  const embeddingModel = useSystemStore((state) => state.embeddingModel);
  const vectorDatabase = useSystemStore((state) => state.vectorDatabase);

  const initialize = useSystemStore((state) => state.initialize);

  return {
    backendHealth,
    currentModel,
    embeddingModel,
    vectorDatabase,
    initialize,
  };
}
