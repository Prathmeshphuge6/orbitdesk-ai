import { create } from "zustand";
import type { SystemState } from "../types/system";
import { Service } from "../services";

interface SystemStore extends SystemState {
  initialize: () => Promise<void>;
}

export const useSystemStore = create<SystemStore>((set) => ({
  backendHealth: "unknown",
  currentModel: "",
  embeddingModel: "",
  vectorDatabase: "",

  initialize: async () => {
    try {
      const status = await Service.getSystemStatus();
      set({ ...status });
    } catch (error) {
      set({ backendHealth: "down" });
    }
  },
}));
