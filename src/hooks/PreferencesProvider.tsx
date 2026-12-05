import { type ReactNode, useEffect, useMemo, useState } from "react";
import { PreferencesContext, type TextSize } from "./preferencesContext";

const STORAGE_KEY = "latent-lab-preferences";

function readPreferences(): { textSize: TextSize; sidebarCollapsed: boolean } {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Partial<{ textSize: TextSize; sidebarCollapsed: boolean }>;
    return {
      textSize:
        stored.textSize === "compact" || stored.textSize === "large"
          ? stored.textSize
          : "default",
      sidebarCollapsed: Boolean(stored.sidebarCollapsed),
    };
  } catch {
    return { textSize: "default", sidebarCollapsed: false };
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readPreferences);
  const [textSize, setTextSize] = useState<TextSize>(initial.textSize);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    initial.sidebarCollapsed,
  );

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ textSize, sidebarCollapsed }),
      );
    } catch {
      // Preferences still work for the current session when storage is unavailable.
    }
  }, [textSize, sidebarCollapsed]);

  const value = useMemo(
    () => ({ textSize, setTextSize, sidebarCollapsed, setSidebarCollapsed }),
    [textSize, sidebarCollapsed],
  );
  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
