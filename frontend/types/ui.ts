export type PanelType = "chat" | "explorer" | "evaluation" | "explainability";

export interface UIState {
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  commandPaletteOpen: boolean;
  selectedPanel: PanelType;
  mobileDrawerOpen: boolean;
}
