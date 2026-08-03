export type PanelType = "chat" | "explorer" | "evaluation" | "explainability" | "knowledge" | "documents" | "analytics" | "settings" | "admin";

export interface UIState {
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  commandPaletteOpen: boolean;
  selectedPanel: PanelType;
  mobileDrawerOpen: boolean;
}
