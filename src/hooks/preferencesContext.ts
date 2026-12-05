import { createContext, useContext } from "react";

export type TextSize = "compact" | "default" | "large";

export interface PreferencesValue {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const PreferencesContext = createContext<PreferencesValue | null>(null);

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context)
    throw new Error("usePreferences must be used inside PreferencesProvider.");
  return context;
}
