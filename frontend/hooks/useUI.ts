import { useUIStore } from "../store";

export function useUI() {
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const rightPanelOpen = useUIStore((state) => state.rightPanelOpen);
  const commandPaletteOpen = useUIStore((state) => state.commandPaletteOpen);
  const selectedPanel = useUIStore((state) => state.selectedPanel);
  const mobileDrawerOpen = useUIStore((state) => state.mobileDrawerOpen);

  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const toggleRightPanel = useUIStore((state) => state.toggleRightPanel);
  const toggleCommandPalette = useUIStore((state) => state.toggleCommandPalette);
  const setMobileDrawerOpen = useUIStore((state) => state.setMobileDrawerOpen);
  const setSelectedPanel = useUIStore((state) => state.setSelectedPanel);

  return {
    sidebarCollapsed,
    rightPanelOpen,
    commandPaletteOpen,
    selectedPanel,
    mobileDrawerOpen,
    toggleSidebar,
    toggleRightPanel,
    toggleCommandPalette,
    setMobileDrawerOpen,
    setSelectedPanel,
  };
}
