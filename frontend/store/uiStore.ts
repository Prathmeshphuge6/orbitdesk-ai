import { create } from "zustand";
import type { UIState, PanelType } from "../types/ui";

interface UIStore extends UIState {
  toggleSidebar: () => void;
  toggleRightPanel: () => void;
  toggleCommandPalette: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setSelectedPanel: (panel: PanelType) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarCollapsed: false,
  rightPanelOpen: false,
  commandPaletteOpen: false,
  selectedPanel: "chat",
  mobileDrawerOpen: false,

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleRightPanel: () => set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  setMobileDrawerOpen: (open: boolean) => set({ mobileDrawerOpen: open }),
  setSelectedPanel: (panel: PanelType) => set({ selectedPanel: panel }),
}));
